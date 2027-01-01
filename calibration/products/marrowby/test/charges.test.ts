import { describe, expect, it } from 'vitest';
import { buildInvoice, PRICES } from '../src/billing/invoice.js';
import { countSegments, isValidSenderId, normaliseForGsm, normaliseUkMobile, renderTemplate } from '../src/reminders/sms.js';
import { appointmentSendTime, vaccinationSendTimes, windowFor } from '../src/reminders/schedule.js';

// What practices pay for, and when texts go. README.md and docs/reminders.md quote these.

describe('countSegments', () => {
  it('fits 160 plain characters in one part and splits at 153 after that', () => {
    expect(countSegments('a'.repeat(160)).segments).toBe(1);
    expect(countSegments('a'.repeat(161)).segments).toBe(2);
    expect(countSegments('a'.repeat(306)).segments).toBe(2);
    expect(countSegments('a'.repeat(307)).segments).toBe(3);
  });

  it('counts extension characters twice', () => {
    expect(countSegments('€' + 'a'.repeat(158))).toMatchObject({ encoding: 'GSM-7', length: 160, segments: 1 });
    expect(countSegments('€' + 'a'.repeat(159)).segments).toBe(2);
  });

  it('drops to 70 characters a part when there is an emoji', () => {
    expect(countSegments('Biscuit 🐶')).toMatchObject({ encoding: 'UCS-2', segments: 1 });
    expect(countSegments('a'.repeat(69) + '🐶').segments).toBe(2); // the emoji is two UTF-16 units
    expect(countSegments('a'.repeat(132) + '🐶').segments).toBe(2);
    expect(countSegments('a'.repeat(133) + '🐶').segments).toBe(3);
  });

  it('keeps text pasted from Word on the plain rate once normalised', () => {
    const pasted = 'Biscuit’s booster – due “soon”…';
    expect(countSegments(pasted).encoding).toBe('UCS-2');
    expect(normaliseForGsm(pasted)).toBe('Biscuit\'s booster - due "soon"...');
    expect(countSegments(normaliseForGsm(pasted)).encoding).toBe('GSM-7');
  });

  it('keeps the standard appointment text to one part with ordinary details', () => {
    const text = renderTemplate(
      '{animal} has an appointment at {practice} on {date} at {time}. To cancel: {link} or {phone}. Replies are not read.',
      { animal: 'Biscuit', practice: 'Example Vets', date: 'Tue 3 Mar', time: '09:30', link: 'https://app.marrowby.co.uk/p/example-vets', phone: '01632 960123' },
    );
    expect(countSegments(text).segments).toBe(1);
  });
});

describe('normaliseUkMobile', () => {
  it.each([
    ['07700 900123', '+447700900123'],
    ['+44 7700 900123', '+447700900123'],
    ['+44 (0)7700 900123', '+447700900123'],
    ['0044 7700-900-123', '+447700900123'],
  ])('%s', (input, expected) => expect(normaliseUkMobile(input)).toBe(expected));

  it('rejects landlines and foreign numbers', () => {
    expect(normaliseUkMobile('01632 960123')).toBeNull();
    expect(normaliseUkMobile('+33 6 12 34 56 78')).toBeNull();
  });
});

describe('isValidSenderId', () => {
  it('allows up to 11 letters, numbers and spaces with at least one letter', () => {
    expect(isValidSenderId('ExampleVets')).toBe(true);
    expect(isValidSenderId('Example Vets')).toBe(false); // 12
    expect(isValidSenderId('12345')).toBe(false);
    expect(isValidSenderId("Sam's Vets")).toBe(false);
  });
});

describe('buildInvoice', () => {
  const month = { month: '2026-11', daysInMonth: 30, paidDays: 30, clinicians: 2, billableSmsSegments: 0 };

  it('charges £55 + VAT for a practice with up to 2 clinicians', () => {
    const inv = buildInvoice(month);
    expect(inv).toMatchObject({ netPence: 5500, vatPence: 1100, totalPence: 6600 });
  });

  it('adds £20 per extra clinician and 5p per message part', () => {
    const inv = buildInvoice({ ...month, clinicians: 4, billableSmsSegments: 100 });
    expect(inv.lines.map((l) => l.totalPence)).toEqual([5500, 4000, 500]);
    expect(inv.netPence).toBe(10_000);
    expect(inv.vatPence).toBe(2000);
  });

  it('never charges for more than 6 clinicians', () => {
    expect(buildInvoice({ ...month, clinicians: 9 }).netPence).toBe(PRICES.basePence + 4 * PRICES.extraClinicianPence);
    expect(buildInvoice({ ...month, clinicians: 6 }).netPence).toBe(13_500);
  });

  it('charges the first month pro rata from the end of the trial', () => {
    const inv = buildInvoice({ ...month, paidDays: 15, clinicians: 3 });
    expect(inv.lines.map((l) => l.totalPence)).toEqual([2750, 1000]);
    expect(inv.lines[0]!.description).toContain('15 of 30 days');
  });

  it('charges nothing for a month spent in the trial', () => {
    expect(buildInvoice({ ...month, paidDays: 0, clinicians: 5 }).totalPence).toBe(0);
  });
});

describe('reminder timing', () => {
  const noSundays = windowFor({ sendOnSundays: false });
  const now = new Date('2026-02-01T12:00:00Z');

  it('sends a day ahead, moved to 9am if that is early morning', () => {
    // Tuesday 3 March 2026, 08:30: 24 hours before is Monday 08:30, so it waits until 09:00.
    const at = appointmentSendTime(new Date('2026-03-03T08:30:00Z'), 24, noSundays, now);
    expect(at?.toISOString()).toBe('2026-03-02T09:00:00.000Z');
  });

  it('falls back to 6pm on the previous sending day when 9am would be too late', () => {
    // The example in docs/reminders.md: Monday 10am, 24 hours, Sundays off, so Saturday 6pm.
    const at = appointmentSendTime(new Date('2026-03-02T10:00:00Z'), 24, noSundays, now);
    expect(at?.toISOString()).toBe('2026-02-28T18:00:00.000Z');
  });

  it('sends on Sunday when the practice allows it', () => {
    const at = appointmentSendTime(new Date('2026-03-02T10:00:00Z'), 24, windowFor({ sendOnSundays: true }), now);
    expect(at?.toISOString()).toBe('2026-03-01T10:00:00.000Z');
  });

  it('sends at the next sending time for late bookings, if there are 3 hours left', () => {
    const bookedAt = new Date('2026-03-02T09:30:00Z'); // Monday 09:30
    expect(appointmentSendTime(new Date('2026-03-02T15:00:00Z'), 24, noSundays, bookedAt)?.toISOString()).toBe('2026-03-02T09:30:00.000Z');
    expect(appointmentSendTime(new Date('2026-03-02T11:00:00Z'), 24, noSundays, bookedAt)).toBeNull();
  });

  it('sends vaccination reminders 4 weeks before and 1 week after, at 10am', () => {
    const t = vaccinationSendTimes('2026-05-20', noSundays); // a Wednesday, in BST
    expect(t.due.toISOString()).toBe('2026-04-22T09:00:00.000Z');
    expect(t.followUp.toISOString()).toBe('2026-05-27T09:00:00.000Z');
  });
});
