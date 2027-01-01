import { DateTime } from 'luxon';
import { ZONE } from '../config.js';

// When reminders go. docs/reminders.md describes these rules to practices; keep it in step.

export interface SendingWindow {
  startHour: number; // inclusive
  endHour: number; // exclusive
  sundays: boolean;
}

export const windowFor = (p: { sendOnSundays: boolean }): SendingWindow => ({
  startHour: 9,
  endHour: 19,
  sundays: p.sendOnSundays,
});

/** An appointment reminder moved to the morning must still leave this long before the appointment. */
export const MIN_HOURS_BEFORE_APPOINTMENT = 3;
/** Otherwise it goes at this hour on the previous sending day. */
export const FALLBACK_HOUR = 18;

export const VACCINATION_DAYS_BEFORE = 28;
export const VACCINATION_FOLLOW_UP_DAYS_AFTER = 7;
export const VACCINATION_SEND_HOUR = 10;

const isSendingDay = (t: DateTime, w: SendingWindow) => w.sundays || t.setZone(ZONE).weekday !== 7;

export function isAllowed(t: DateTime, w: SendingWindow): boolean {
  const l = t.setZone(ZONE);
  return isSendingDay(l, w) && l.hour >= w.startHour && l.hour < w.endHour;
}

/** t itself if it's inside sending hours, otherwise the start of the next sending window. */
export function nextAllowed(t: DateTime, w: SendingWindow): DateTime {
  const l = t.setZone(ZONE);
  if (isAllowed(l, w)) return l;
  let day = l.startOf('day');
  if (l.hour >= w.startHour) day = day.plus({ days: 1 });
  for (let i = 0; i < 8; i++) {
    const candidate = day.set({ hour: w.startHour });
    if (isAllowed(candidate, w)) return candidate;
    day = day.plus({ days: 1 });
  }
  throw new Error('no sending window in the next week');
}

/** The latest FALLBACK_HOUR on a sending day that is not after t. */
function fallbackBefore(t: DateTime, w: SendingWindow): DateTime {
  let candidate = t.setZone(ZONE).startOf('day').set({ hour: FALLBACK_HOUR });
  for (let i = 0; i < 8; i++) {
    if (candidate <= t && isAllowed(candidate, w)) return candidate;
    candidate = candidate.minus({ days: 1 });
  }
  throw new Error('no sending window in the previous week');
}

/**
 * When to send the reminder for an appointment, or null if none should be sent.
 * `now` matters for appointments booked after their reminder time has passed.
 */
export function appointmentSendTime(startsAt: Date, leadHours: number, w: SendingWindow, now: Date): Date | null {
  const start = DateTime.fromJSDate(startsAt);
  const nowDt = DateTime.fromJSDate(now);
  const enoughNotice = (t: DateTime) => start.diff(t, 'hours').hours >= MIN_HOURS_BEFORE_APPOINTMENT;

  const target = start.minus({ hours: leadHours });
  let send = nextAllowed(target, w);
  if (!enoughNotice(send)) send = fallbackBefore(target, w);

  if (send < nowDt) {
    const soonest = nextAllowed(nowDt, w);
    return enoughNotice(soonest) ? soonest.toJSDate() : null;
  }
  return send.toJSDate();
}

/** The two vaccination reminder times for a due date (YYYY-MM-DD). */
export function vaccinationSendTimes(dueOn: string, w: SendingWindow): { due: Date; followUp: Date } {
  const due = DateTime.fromISO(dueOn, { zone: ZONE }).set({ hour: VACCINATION_SEND_HOUR });
  return {
    due: nextAllowed(due.minus({ days: VACCINATION_DAYS_BEFORE }), w).toJSDate(),
    followUp: nextAllowed(due.plus({ days: VACCINATION_FOLLOW_UP_DAYS_AFTER }), w).toJSDate(),
  };
}
