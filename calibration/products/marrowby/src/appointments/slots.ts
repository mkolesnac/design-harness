import { DateTime, Interval } from 'luxon';
import { ZONE } from '../config.js';
import type { Sql } from '../db.js';

export interface WorkingHours {
  weekday: number; // 1 = Monday … 7 = Sunday
  starts: string; // 'HH:mm', practice local time
  ends: string;
}

export interface Busy {
  startsAt: Date;
  endsAt: Date;
}

export interface SlotQuery {
  date: string; // 'YYYY-MM-DD', practice local time
  durationMinutes: number;
  stepMinutes: number;
  hours: WorkingHours[];
  busy: Busy[];
  notBefore?: Date;
}

const atLocalTime = (day: DateTime, hhmm: string) => {
  const [hour, minute] = hhmm.split(':').map(Number);
  return day.set({ hour, minute, second: 0, millisecond: 0 });
};

const toInterval = (b: Busy) => Interval.fromDateTimes(DateTime.fromJSDate(b.startsAt), DateTime.fromJSDate(b.endsAt));

/**
 * Start times on `date` where an appointment of `durationMinutes` fits entirely inside one
 * working period and overlaps nothing in `busy`. Appointments that only touch are fine.
 */
export function freeSlots(q: SlotQuery): Date[] {
  const day = DateTime.fromISO(q.date, { zone: ZONE });
  if (!day.isValid) throw new Error(`not a date: ${q.date}`);
  const busy = q.busy.map(toInterval);
  const out: Date[] = [];

  for (const period of q.hours.filter((h) => h.weekday === day.weekday)) {
    const close = atLocalTime(day, period.ends);
    for (let t = atLocalTime(day, period.starts); t.plus({ minutes: q.durationMinutes }) <= close; t = t.plus({ minutes: q.stepMinutes })) {
      if (q.notBefore && t.toJSDate() < q.notBefore) continue;
      const slot = Interval.fromDateTimes(t, t.plus({ minutes: q.durationMinutes }));
      if (busy.some((b) => b.overlaps(slot))) continue;
      out.push(t.toJSDate());
    }
  }
  return out.sort((a, b) => a.getTime() - b.getTime());
}

export function overlapsAny(startsAt: Date, endsAt: Date, busy: Busy[]): boolean {
  const slot = toInterval({ startsAt, endsAt });
  return busy.some((b) => toInterval(b).overlaps(slot));
}

export function onlineBookingWindow(now: Date, p: { onlineMinNoticeHours: number; onlineMaxDaysAhead: number }) {
  const n = DateTime.fromJSDate(now).setZone(ZONE);
  return {
    notBefore: n.plus({ hours: p.onlineMinNoticeHours }).toJSDate(),
    firstDate: n.toISODate()!,
    lastDate: n.plus({ days: p.onlineMaxDaysAhead }).toISODate()!,
  };
}

/** Working hours and busy time for one clinician on one local date. */
export async function loadClinicianDay(sql: Sql, practiceId: string, clinicianId: string, date: string) {
  const day = DateTime.fromISO(date, { zone: ZONE }).startOf('day');
  const from = day.toJSDate();
  const to = day.plus({ days: 1 }).toJSDate();

  const hours = await sql<WorkingHours[]>`
    select weekday, to_char(starts, 'HH24:MI') as starts, to_char(ends, 'HH24:MI') as ends
    from clinician_hours
    where practice_id = ${practiceId} and staff_id = ${clinicianId}`;

  const busy = await sql<Busy[]>`
    select starts_at, ends_at from appointments
    where practice_id = ${practiceId} and clinician_id = ${clinicianId}
      and status <> 'cancelled' and starts_at < ${to} and ends_at > ${from}
    union all
    select starts_at, ends_at from diary_blocks
    where practice_id = ${practiceId} and staff_id = ${clinicianId}
      and starts_at < ${to} and ends_at > ${from}`;

  return { hours, busy };
}
