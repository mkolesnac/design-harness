import { describe, expect, it } from 'vitest';
import { freeSlots, onlineBookingWindow, overlapsAny } from '../src/appointments/slots.js';

const monday = [
  { weekday: 1, starts: '09:00', ends: '12:00' },
  { weekday: 1, starts: '14:00', ends: '17:00' },
];
const iso = (ds: Date[]) => ds.map((d) => d.toISOString());

describe('freeSlots', () => {
  // 30 March 2026 is the Monday after the clocks go forward: 09:00 London is 08:00 UTC.
  it('works in local time across the change to BST', () => {
    const slots = freeSlots({ date: '2026-03-30', durationMinutes: 20, stepMinutes: 10, hours: monday, busy: [] });
    expect(slots[0]!.toISOString()).toBe('2026-03-30T08:00:00.000Z');
  });

  it('uses GMT before the change', () => {
    const slots = freeSlots({ date: '2026-03-27', durationMinutes: 20, stepMinutes: 10, hours: [{ weekday: 5, starts: '09:00', ends: '10:00' }], busy: [] });
    expect(slots[0]!.toISOString()).toBe('2026-03-27T09:00:00.000Z');
  });

  it('keeps appointments inside one working period and skips the gap between', () => {
    const slots = iso(freeSlots({ date: '2026-03-30', durationMinutes: 20, stepMinutes: 10, hours: monday, busy: [] }));
    expect(slots).toContain('2026-03-30T10:40:00.000Z'); // 11:40–12:00 local
    expect(slots).not.toContain('2026-03-30T10:50:00.000Z'); // would run past 12:00
    expect(slots).not.toContain('2026-03-30T12:00:00.000Z'); // 13:00 local, lunch
    expect(slots).toContain('2026-03-30T13:00:00.000Z'); // 14:00 local
    expect(slots).toHaveLength(34);
  });

  it('leaves out anything overlapping a busy period, but allows touching it', () => {
    const busy = [{ startsAt: new Date('2026-03-30T08:20:00Z'), endsAt: new Date('2026-03-30T08:40:00Z') }];
    const slots = iso(freeSlots({ date: '2026-03-30', durationMinutes: 20, stepMinutes: 10, hours: monday, busy }));
    expect(slots).toContain('2026-03-30T08:00:00.000Z'); // ends exactly as busy starts
    expect(slots).not.toContain('2026-03-30T08:10:00.000Z');
    expect(slots).not.toContain('2026-03-30T08:20:00.000Z');
    expect(slots).not.toContain('2026-03-30T08:30:00.000Z');
    expect(slots).toContain('2026-03-30T08:40:00.000Z'); // starts exactly as busy ends
    expect(slots).toHaveLength(31);
  });

  it('respects the shortest notice', () => {
    const slots = freeSlots({
      date: '2026-03-30',
      durationMinutes: 20,
      stepMinutes: 10,
      hours: monday,
      busy: [],
      notBefore: new Date('2026-03-30T10:05:00Z'), // 11:05 local
    });
    expect(slots[0]!.toISOString()).toBe('2026-03-30T10:10:00.000Z');
  });

  it('returns nothing on a day with no working hours', () => {
    expect(freeSlots({ date: '2026-03-29', durationMinutes: 10, stepMinutes: 10, hours: monday, busy: [] })).toEqual([]);
  });
});

describe('overlapsAny', () => {
  it('treats touching appointments as not overlapping', () => {
    const busy = [{ startsAt: new Date('2026-03-30T09:00:00Z'), endsAt: new Date('2026-03-30T09:15:00Z') }];
    expect(overlapsAny(new Date('2026-03-30T09:15:00Z'), new Date('2026-03-30T09:30:00Z'), busy)).toBe(false);
    expect(overlapsAny(new Date('2026-03-30T09:10:00Z'), new Date('2026-03-30T09:20:00Z'), busy)).toBe(true);
  });
});

describe('onlineBookingWindow', () => {
  it('uses the practice notice and days-ahead settings in local time', () => {
    const w = onlineBookingWindow(new Date('2026-06-01T23:30:00Z'), { onlineMinNoticeHours: 2, onlineMaxDaysAhead: 60 });
    expect(w.firstDate).toBe('2026-06-02'); // 00:30 BST
    expect(w.lastDate).toBe('2026-08-01');
    expect(w.notBefore.toISOString()).toBe('2026-06-02T01:30:00.000Z');
  });
});
