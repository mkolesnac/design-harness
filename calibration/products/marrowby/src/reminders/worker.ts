import { DateTime } from 'luxon';
import { pathToFileURL } from 'node:url';
import { sql } from '../db.js';
import { env, ZONE } from '../config.js';
import { PRICES } from '../billing/invoice.js';
import { sendEmail, sendSms } from '../notify.js';
import { countSegments, normaliseForGsm, renderTemplate } from './sms.js';
import { appointmentSendTime, isAllowed, nextAllowed, vaccinationSendTimes, windowFor } from './schedule.js';

// Reminder worker. Run exactly one (it takes an advisory lock and exits if it can't).
// Every minute, for each practice with reminders switched on: plan, then send what's due.
// docs/reminders.md describes all of this to practices.

const TICK_MS = 60_000;
const VACCINATION_PLAN_EVERY_MS = 60 * 60_000;
const WORKER_LOCK_KEY = 727_001;
const BATCH = 100;
/** Free message parts during the trial, in total. README.md quotes this. */
export const TRIAL_FREE_SEGMENTS = 200;

type Kind = 'appointment' | 'vaccination_due' | 'vaccination_overdue';
type Channel = 'sms' | 'email';

// docs/reminders.md quotes the text versions word for word.
export const DEFAULT_TEMPLATES: Record<Kind, Record<Channel, string> & { subject: string }> = {
  appointment: {
    sms: '{animal} has an appointment at {practice} on {date} at {time}. To cancel: {link} or {phone}. Replies are not read.',
    email:
      'Dear {owner},\n\nThis is a reminder that {animal} has an appointment at {practice} on {date} at {time}.\n\n' +
      'If you need to cancel, please use {link} or call us on {phone}.\n\n{practice}',
    subject: "Reminder: {animal}'s appointment on {date}",
  },
  vaccination_due: {
    sms: '{animal} is due a {vaccine} vaccination on {date}. Book at {link} or call {practice} on {phone}. Replies are not read.',
    email:
      'Dear {owner},\n\n{animal} is due a {vaccine} vaccination on {date}.\n\n' +
      'You can book at {link} or by calling us on {phone}.\n\n{practice}',
    subject: '{animal} is due a {vaccine} vaccination',
  },
  vaccination_overdue: {
    sms: "{animal}'s {vaccine} vaccination was due on {date}. Book at {link} or call {practice} on {phone}. Replies are not read.",
    email:
      "Dear {owner},\n\n{animal}'s {vaccine} vaccination was due on {date}, and we haven't seen {animal} since.\n\n" +
      'You can book at {link} or by calling us on {phone}. If {animal} has been vaccinated elsewhere, please let us know.\n\n{practice}',
    subject: "{animal}'s {vaccine} vaccination is overdue",
  },
};

interface Practice {
  id: string;
  code: string;
  name: string;
  phone: string;
  status: 'trial' | 'active';
  smsEnabled: boolean;
  smsSenderId: string | null;
  smsMonthlyCapPence: number;
  appointmentReminderHours: number | null;
  vaccinationRemindersEnabled: boolean;
  sendOnSundays: boolean;
}

interface DueReminder {
  id: string;
  kind: Kind;
  appointmentStartsAt: Date | null;
  appointmentStatus: string | null;
  startsAt: Date | null;
  product: string | null;
  dueOn: string | null;
  laterDoses: number;
  upcoming: number;
  animalName: string;
  deceasedOn: string | null;
  clientName: string;
  mobile: string | null;
  email: string | null;
  smsReminders: boolean;
  emailReminders: boolean;
  clientArchived: boolean;
}

// --- Planning ---------------------------------------------------------------------------

async function planAppointmentReminders(p: Practice, now: Date) {
  if (!p.appointmentReminderHours) return;

  // Moved appointments: drop the old plan, it's re-made below.
  await sql`
    delete from reminders r using appointments a
    where r.appointment_id = a.id and r.practice_id = ${p.id} and r.status = 'pending'
      and r.appointment_starts_at <> a.starts_at`;

  const rows = await sql<{ id: string; startsAt: Date }[]>`
    select a.id, a.starts_at from appointments a
    where a.practice_id = ${p.id} and a.status = 'booked'
      and a.starts_at > ${now} and a.starts_at < ${now}::timestamptz + interval '4 days'
      and not exists (select 1 from reminders r where r.appointment_id = a.id and r.kind = 'appointment')`;

  for (const a of rows) {
    const sendAt = appointmentSendTime(a.startsAt, p.appointmentReminderHours, windowFor(p), now);
    await sql`
      insert into reminders ${sql({
        practiceId: p.id,
        kind: 'appointment',
        appointmentId: a.id,
        appointmentStartsAt: a.startsAt,
        sendAt: sendAt ?? now,
        status: sendAt ? 'pending' : 'skipped',
        skipReason: sendAt ? null : 'booked too close to the appointment',
      })}
      on conflict do nothing`;
  }
}

async function planVaccinationReminders(p: Practice, now: Date) {
  if (!p.vaccinationRemindersEnabled) return;
  const w = windowFor(p);
  const today = DateTime.fromJSDate(now).setZone(ZONE).toISODate()!;
  const soonest = nextAllowed(DateTime.fromJSDate(now), w).toJSDate();
  const notBeforeNow = (d: Date) => (d < now ? soonest : d);

  // The latest dose of each vaccine only, due between a week ago and 5 weeks ahead.
  const rows = await sql<{ id: string; dueOn: string }[]>`
    select v.id, v.due_on::text from vaccinations v join animals a on a.id = v.animal_id
    where v.practice_id = ${p.id} and a.deceased_on is null
      and v.due_on between ${today}::date - 7 and ${today}::date + 35
      and not exists (
        select 1 from vaccinations later
        where later.animal_id = v.animal_id and later.product = v.product and later.given_on > v.given_on)`;

  for (const v of rows) {
    const times = vaccinationSendTimes(v.dueOn, w);
    if (v.dueOn >= today) {
      await sql`
        insert into reminders ${sql({ practiceId: p.id, kind: 'vaccination_due', vaccinationId: v.id, sendAt: notBeforeNow(times.due) })}
        on conflict do nothing`;
    }
    await sql`
      insert into reminders ${sql({ practiceId: p.id, kind: 'vaccination_overdue', vaccinationId: v.id, sendAt: notBeforeNow(times.followUp) })}
      on conflict do nothing`;
  }
}

// --- Sending ----------------------------------------------------------------------------

/** Why this reminder should no longer go, or null if it should. */
function reasonNotToSend(r: DueReminder, now: Date): string | null {
  if (r.deceasedOn) return 'animal deceased';
  if (r.clientArchived) return 'owner archived';
  if (r.kind === 'appointment') {
    if (r.appointmentStatus !== 'booked') return 'appointment no longer booked';
    if (!r.startsAt || r.startsAt <= now) return 'appointment already started';
  } else {
    if (r.laterDoses > 0) return 'a newer dose has been recorded';
    if (r.kind === 'vaccination_overdue' && r.upcoming > 0) return 'animal has an upcoming appointment';
  }
  return null;
}

async function withinTextAllowance(p: Practice, segments: number): Promise<boolean> {
  if (p.status === 'trial') {
    const [{ used }] = await sql<{ used: number }[]>`
      select coalesce(sum(segments), 0)::int as used from sms_log
      where practice_id = ${p.id} and reminder_id is not null`;
    return used + segments <= TRIAL_FREE_SEGMENTS;
  }
  const monthStart = DateTime.now().setZone(ZONE).startOf('month').toJSDate();
  const [{ spent }] = await sql<{ spent: number }[]>`
    select coalesce(sum(cost_pence), 0)::int as spent from sms_log
    where practice_id = ${p.id} and billable and sent_at >= ${monthStart}`;
  return spent + segments * PRICES.smsSegmentPence <= p.smsMonthlyCapPence;
}

const mark = (id: string, fields: Record<string, unknown>) => sql`update reminders set ${sql(fields)} where id = ${id}`;

async function sendOne(p: Practice, r: DueReminder, templates: Map<string, string>, now: Date) {
  const skip = reasonNotToSend(r, now);
  if (skip) return mark(r.id, { status: 'skipped', skipReason: skip });

  const when = r.kind === 'appointment' ? r.startsAt! : DateTime.fromISO(r.dueOn!, { zone: ZONE }).toJSDate();
  const vars = {
    animal: r.animalName,
    owner: r.clientName,
    practice: p.name,
    phone: p.phone,
    date: DateTime.fromJSDate(when).setZone(ZONE).toFormat('ccc d LLL'),
    time: DateTime.fromJSDate(when).setZone(ZONE).toFormat('HH:mm'),
    vaccine: r.product ?? '',
    link: `${env().BASE_URL}/p/${p.code}`,
  };
  const template = (channel: Channel) => templates.get(`${r.kind}:${channel}`) ?? DEFAULT_TEMPLATES[r.kind][channel];

  const canEmail = !!r.email && r.emailReminders;
  if (p.smsEnabled && r.mobile && r.smsReminders) {
    const text = normaliseForGsm(renderTemplate(template('sms'), vars));
    if (await withinTextAllowance(p, countSegments(text).segments)) {
      await sendSms({ practiceId: p.id, to: r.mobile, from: p.smsSenderId ?? 'Marrowby', body: text, billable: p.status === 'active', reminderId: r.id });
      return mark(r.id, { status: 'sent', channel: 'sms', sentAt: new Date() });
    }
    if (!canEmail) return mark(r.id, { status: 'over_limit' });
  }
  if (canEmail) {
    await sendEmail(r.email!, renderTemplate(DEFAULT_TEMPLATES[r.kind].subject, vars), renderTemplate(template('email'), vars));
    return mark(r.id, { status: 'sent', channel: 'email', sentAt: new Date() });
  }
  return mark(r.id, { status: 'skipped', skipReason: 'no way to contact' });
}

async function sendDue(p: Practice, now: Date) {
  if (!isAllowed(DateTime.fromJSDate(now), windowFor(p))) return;

  const due = await sql<DueReminder[]>`
    select r.id, r.kind, r.appointment_starts_at,
           ap.status as appointment_status, ap.starts_at,
           v.product, v.due_on::text,
           (select count(*) from vaccinations later
             where later.animal_id = v.animal_id and later.product = v.product and later.given_on > v.given_on)::int as later_doses,
           (select count(*) from appointments up
             where up.animal_id = an.id and up.status = 'booked' and up.starts_at > now())::int as upcoming,
           an.name as animal_name, an.deceased_on::text,
           c.name as client_name, c.mobile, c.email, c.sms_reminders, c.email_reminders,
           c.archived_at is not null as client_archived
    from reminders r
    left join appointments ap on ap.id = r.appointment_id
    left join vaccinations v on v.id = r.vaccination_id
    join animals an on an.id = coalesce(ap.animal_id, v.animal_id)
    join clients c on c.id = an.client_id
    where r.practice_id = ${p.id} and r.status = 'pending' and r.send_at <= ${now}
    order by r.send_at
    limit ${BATCH}`;
  if (due.length === 0) return;

  const rows = await sql<{ kind: Kind; channel: Channel; body: string }[]>`
    select kind, channel, body from message_templates where practice_id = ${p.id}`;
  const templates = new Map(rows.map((t) => [`${t.kind}:${t.channel}`, t.body]));

  for (const r of due) {
    try {
      await sendOne(p, r, templates, now);
    } catch (err) {
      // Not retried: usually a wrong number or address. The Reminders page shows it.
      await mark(r.id, { status: 'failed', error: String(err).slice(0, 500) });
    }
  }
}

// --- Loop -------------------------------------------------------------------------------

let lastVaccinationPlan = 0;

export async function tick(now = new Date()) {
  const practices = await sql<Practice[]>`
    select id, code, name, phone, status, sms_enabled, sms_sender_id, sms_monthly_cap_pence,
           appointment_reminder_hours, vaccination_reminders_enabled, send_on_sundays
    from practices
    where status in ('trial', 'active') and reminders_enabled`;
  const planVaccinations = now.getTime() - lastVaccinationPlan >= VACCINATION_PLAN_EVERY_MS;

  for (const p of practices) {
    try {
      await planAppointmentReminders(p, now);
      if (planVaccinations) await planVaccinationReminders(p, now);
      await sendDue(p, now);
    } catch (err) {
      console.error(`practice ${p.id}: reminder tick failed`, err);
    }
  }
  if (planVaccinations) lastVaccinationPlan = now.getTime();
}

async function main() {
  const lock = await sql.reserve();
  const [{ locked }] = await lock<{ locked: boolean }[]>`select pg_try_advisory_lock(${WORKER_LOCK_KEY}) as locked`;
  if (!locked) {
    console.error('Another reminder worker is already running. Exiting.');
    process.exit(1);
  }

  let stopping = false;
  const stop = () => {
    stopping = true;
  };
  process.on('SIGTERM', stop);
  process.on('SIGINT', stop);

  console.log('reminder worker started');
  while (!stopping) {
    const started = Date.now();
    await tick().catch((err) => console.error('tick failed', err));
    const wait = Math.max(0, TICK_MS - (Date.now() - started));
    for (let waited = 0; waited < wait && !stopping; waited += 1000) await new Promise((r) => setTimeout(r, 1000));
  }

  lock.release();
  await sql.end({ timeout: 5 });
  console.log('reminder worker stopped');
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  await main();
}
