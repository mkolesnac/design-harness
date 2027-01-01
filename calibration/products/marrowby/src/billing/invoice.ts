import { DateTime } from 'luxon';
import { limits, ZONE } from '../config.js';
import type { Sql } from '../db.js';

// Prices in pence, before VAT. README.md quotes these, so change them together.
export const PRICES = {
  basePence: 5500, // includes up to `includedClinicians`
  includedClinicians: 2,
  extraClinicianPence: 2000,
  smsSegmentPence: 5,
  vatRate: 0.2,
} as const;

export interface MonthUsage {
  month: string; // 'YYYY-MM'
  daysInMonth: number;
  paidDays: number; // days after the trial ended; 0 for a month spent entirely in trial
  clinicians: number; // active on the last day of the month
  billableSmsSegments: number;
}

export interface InvoiceLine {
  description: string;
  quantity: number;
  unitPence: number;
  totalPence: number;
}

export interface Invoice {
  month: string;
  lines: InvoiceLine[];
  netPence: number;
  vatPence: number;
  totalPence: number;
}

const line = (description: string, quantity: number, unitPence: number): InvoiceLine => ({
  description,
  quantity,
  unitPence,
  totalPence: quantity * unitPence,
});

/** Invoices are in arrears: this is for the month just ended, raised on the 1st. */
export function buildInvoice(u: MonthUsage): Invoice {
  const lines: InvoiceLine[] = [];
  const paidDays = Math.min(Math.max(u.paidDays, 0), u.daysInMonth);
  const share = paidDays / u.daysInMonth;
  const partMonth = paidDays < u.daysInMonth ? ` (${paidDays} of ${u.daysInMonth} days)` : '';

  if (paidDays > 0) {
    lines.push(line(`Marrowby, up to ${PRICES.includedClinicians} clinicians${partMonth}`, 1, Math.round(PRICES.basePence * share)));
    const clinicians = Math.min(u.clinicians, limits.maxClinicians);
    const extra = Math.max(0, clinicians - PRICES.includedClinicians);
    if (extra > 0) {
      lines.push(line(`Additional clinicians${partMonth}`, extra, Math.round(PRICES.extraClinicianPence * share)));
    }
  }
  if (u.billableSmsSegments > 0) {
    lines.push(line('Text messages (message parts)', u.billableSmsSegments, PRICES.smsSegmentPence));
  }

  const netPence = lines.reduce((sum, l) => sum + l.totalPence, 0);
  const vatPence = Math.round(netPence * PRICES.vatRate);
  return { month: u.month, lines, netPence, vatPence, totalPence: netPence + vatPence };
}

/** Run on the 1st, so the current clinician count is the count at the end of the month. */
export async function usageForMonth(sql: Sql, practiceId: string, month: string): Promise<MonthUsage> {
  const start = DateTime.fromISO(`${month}-01`, { zone: ZONE });
  const end = start.plus({ months: 1 });

  const [practice] = await sql<{ trialEndsOn: string }[]>`
    select trial_ends_on::text as trial_ends_on from practices where id = ${practiceId}`;
  if (!practice) throw new Error(`no practice ${practiceId}`);
  const trialEnd = DateTime.fromISO(practice.trialEndsOn, { zone: ZONE });
  const paidFrom = trialEnd > start ? trialEnd : start;
  const paidDays = Math.max(0, Math.round(end.diff(paidFrom, 'days').days));

  const [{ clinicians }] = await sql<{ clinicians: number }[]>`
    select count(*)::int as clinicians from staff
    where practice_id = ${practiceId} and holds_appointments and disabled_at is null`;

  const [{ segments }] = await sql<{ segments: number }[]>`
    select coalesce(sum(segments), 0)::int as segments from sms_log
    where practice_id = ${practiceId} and billable
      and sent_at >= ${start.toJSDate()} and sent_at < ${end.toJSDate()}`;

  return { month, daysInMonth: start.daysInMonth!, paidDays, clinicians, billableSmsSegments: segments };
}
