import type { FastifyInstance } from 'fastify';
import { DateTime } from 'luxon';
import { z } from 'zod';
import { sql } from '../db.js';
import { ZONE } from '../config.js';
import { errorList, html, localTime, page, staffNav, todayLocal } from '../html.js';
import { freeSlots, loadClinicianDay, overlapsAny } from './slots.js';

const Id = z.string().regex(/^\d+$/);
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

const NewAppointment = z.object({
  animalId: Id,
  typeId: Id,
  clinicianId: Id,
  date: IsoDate,
  time: z.string().regex(/^\d{2}:\d{2}$/),
  notesForStaff: z.string().trim().max(2000).optional(),
  confirmOverlap: z.literal('on').optional(),
});

// Which status each change may come from. Anything else is refused.
const ALLOWED_FROM: Record<string, string[]> = {
  arrived: ['booked'],
  done: ['booked', 'arrived'],
  no_show: ['booked'],
  cancelled: ['booked'],
};

const STATUS_LABELS: Record<string, string> = {
  booked: 'Booked',
  arrived: 'Arrived',
  done: 'Seen',
  no_show: 'Did not attend',
  cancelled: 'Cancelled',
};

interface DiaryRow {
  id: string;
  clinicianId: string;
  startsAt: Date;
  endsAt: Date;
  status: string;
  bookedBy: 'staff' | 'owner';
  typeName: string;
  animalId: string;
  animalName: string;
  species: string;
  clientName: string;
  notesForStaff: string | null;
}

export async function appointmentRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { date?: string } }>('/diary', async (req, reply) => {
    const staff = req.staff!;
    const date = IsoDate.safeParse(req.query.date).success ? req.query.date! : todayLocal();
    const day = DateTime.fromISO(date, { zone: ZONE }).startOf('day');

    const clinicians = await sql<{ id: string; name: string }[]>`
      select id, name from staff
      where practice_id = ${staff.practiceId} and holds_appointments and disabled_at is null
      order by name`;

    const rows = await sql<DiaryRow[]>`
      select a.id, a.clinician_id, a.starts_at, a.ends_at, a.status, a.booked_by, a.notes_for_staff,
             t.name as type_name, an.id as animal_id, an.name as animal_name, an.species, c.name as client_name
      from appointments a
      join appointment_types t on t.id = a.type_id
      join animals an on an.id = a.animal_id
      join clients c on c.id = an.client_id
      where a.practice_id = ${staff.practiceId}
        and a.starts_at >= ${day.toJSDate()} and a.starts_at < ${day.plus({ days: 1 }).toJSDate()}
        and a.status <> 'cancelled'
      order by a.starts_at`;

    const statusButtons = (a: DiaryRow) =>
      Object.entries(ALLOWED_FROM)
        .filter(([, from]) => from.includes(a.status))
        .map(([to]) => html`
          <form method="post" action="/appointments/${a.id}/status">
            <input type="hidden" name="status" value="${to}">
            <input type="hidden" name="date" value="${date}">
            <button>${STATUS_LABELS[to]}</button>
          </form>`);

    const column = (c: { id: string; name: string }) => {
      const mine = rows.filter((r) => r.clinicianId === c.id);
      return html`
        <section>
          <h2>${c.name}</h2>
          ${mine.length === 0
            ? html`<p>No appointments.</p>`
            : html`<table>
                <thead><tr><th>Time</th><th>Animal</th><th>Owner</th><th>Type</th><th>Status</th><th></th></tr></thead>
                <tbody>${mine.map((a) => html`
                  <tr>
                    <td>${localTime(a.startsAt)}–${localTime(a.endsAt)}</td>
                    <td><a href="/animals/${a.animalId}">${a.animalName}</a> (${a.species})</td>
                    <td>${a.clientName}</td>
                    <td>${a.typeName}${a.bookedBy === 'owner' ? html`<br><em>Booked online</em>` : ''}
                        ${a.notesForStaff ? html`<br>${a.notesForStaff}` : ''}</td>
                    <td>${STATUS_LABELS[a.status]}</td>
                    <td>${statusButtons(a)}</td>
                  </tr>`)}
                </tbody>
              </table>`}
        </section>`;
    };

    return reply.type('text/html').send(
      page(`Diary: ${day.toFormat('cccc d LLLL yyyy')}`, html`
        <p>
          <a href="/diary?date=${day.minus({ days: 1 }).toISODate()}">Previous day</a> |
          <a href="/diary">Today</a> |
          <a href="/diary?date=${day.plus({ days: 1 }).toISODate()}">Next day</a>
        </p>
        <form method="get" action="/diary">
          <label>Go to date <input type="date" name="date" value="${date}"></label> <button>Go</button>
        </form>
        <p><a href="/clients">Book an appointment</a> (find the animal first) | <a href="/diary/blocks/new?date=${date}">Block time</a></p>
        ${clinicians.length === 0
          ? html`<p>Nobody has a diary column yet. Tick <strong>Sees appointments</strong> for someone in <a href="/settings/staff">Settings → Staff</a>.</p>`
          : clinicians.map(column)}`,
        { nav: staffNav(staff) }),
    );
  });

  app.get<{ Querystring: { animalId?: string; date?: string; clinicianId?: string; typeId?: string } }>(
    '/appointments/new',
    async (req, reply) => reply.type('text/html').send(await newAppointmentPage(req.staff!.practiceId, req.query, [])),
  );

  app.post('/appointments', async (req, reply) => {
    const staff = req.staff!;
    const body = (req.body ?? {}) as Record<string, string>;
    const form = NewAppointment.safeParse(body);
    if (!form.success) {
      return reply.code(400).type('text/html').send(await newAppointmentPage(staff.practiceId, body, ['Choose an animal, type, clinician, date and time.']));
    }
    const f = form.data;

    const [animal] = await sql<{ id: string; deceasedOn: string | null }[]>`
      select id, deceased_on::text from animals where id = ${f.animalId} and practice_id = ${staff.practiceId}`;
    const [type] = await sql<{ durationMinutes: number }[]>`
      select duration_minutes from appointment_types
      where id = ${f.typeId} and practice_id = ${staff.practiceId} and archived_at is null`;
    const [clinician] = await sql<{ id: string }[]>`
      select id from staff
      where id = ${f.clinicianId} and practice_id = ${staff.practiceId} and holds_appointments and disabled_at is null`;
    if (!animal || !type || !clinician) return reply.code(404).send('Not found');
    if (animal.deceasedOn) {
      return reply.code(400).type('text/html').send(await newAppointmentPage(staff.practiceId, body, ['This animal is marked as deceased.']));
    }

    const start = DateTime.fromISO(`${f.date}T${f.time}`, { zone: ZONE });
    if (!start.isValid) {
      return reply.code(400).type('text/html').send(await newAppointmentPage(staff.practiceId, body, ["That date and time don't exist."]));
    }
    const startsAt = start.toJSDate();
    const endsAt = start.plus({ minutes: type.durationMinutes }).toJSDate();

    // Staff may double-book deliberately; they just have to say so.
    const { busy } = await loadClinicianDay(sql, staff.practiceId, clinician.id, f.date);
    if (overlapsAny(startsAt, endsAt, busy) && f.confirmOverlap !== 'on') {
      return reply.code(409).type('text/html').send(
        await newAppointmentPage(staff.practiceId, body, [
          'This overlaps another appointment or blocked time. Tick "Book anyway" to double-book, or choose another time.',
        ], true),
      );
    }

    await sql`
      insert into appointments ${sql({
        practiceId: staff.practiceId,
        animalId: animal.id,
        clinicianId: clinician.id,
        typeId: f.typeId,
        startsAt,
        endsAt,
        bookedBy: 'staff',
        notesForStaff: f.notesForStaff || null,
      })}`;
    return reply.redirect(`/diary?date=${f.date}`);
  });

  app.post<{ Params: { id: string } }>('/appointments/:id/status', async (req, reply) => {
    const staff = req.staff!;
    const body = z.object({ status: z.enum(['arrived', 'done', 'no_show', 'cancelled']), date: IsoDate.optional() }).safeParse(req.body);
    if (!body.success || !Id.safeParse(req.params.id).success) return reply.code(400).send('Bad request');
    const { status, date } = body.data;

    await sql.begin(async (tx) => {
      const [updated] = await tx`
        update appointments set status = ${status}, cancelled_at = ${status === 'cancelled' ? tx`now()` : null}
        where id = ${req.params.id} and practice_id = ${staff.practiceId} and status in ${tx(ALLOWED_FROM[status]!)}
        returning id`;
      if (updated) {
        await tx`
          update reminders set status = 'skipped', skip_reason = ${`appointment ${STATUS_LABELS[status]!.toLowerCase()}`}
          where appointment_id = ${req.params.id} and practice_id = ${staff.practiceId} and status = 'pending'`;
      }
    });
    return reply.redirect(`/diary${date ? `?date=${date}` : ''}`);
  });
}

async function newAppointmentPage(practiceId: string, v: Record<string, string | undefined>, errors: string[], showOverlap = false) {
  const date = v.date && IsoDate.safeParse(v.date).success ? v.date : todayLocal();
  const [animal] = v.animalId && Id.safeParse(v.animalId).success
    ? await sql<{ id: string; name: string; clientName: string }[]>`
        select a.id, a.name, c.name as client_name from animals a join clients c on c.id = a.client_id
        where a.id = ${v.animalId} and a.practice_id = ${practiceId}`
    : [];
  const types = await sql<{ id: string; name: string; durationMinutes: number }[]>`
    select id, name, duration_minutes from appointment_types
    where practice_id = ${practiceId} and archived_at is null order by name`;
  const clinicians = await sql<{ id: string; name: string }[]>`
    select id, name from staff where practice_id = ${practiceId} and holds_appointments and disabled_at is null order by name`;
  const [{ slotStepMinutes }] = await sql<{ slotStepMinutes: number }[]>`select slot_step_minutes from practices where id = ${practiceId}`;

  // If clinician and type are chosen, list free times as a hint. Staff can still type any time.
  let hint = html``;
  const type = types.find((t) => t.id === v.typeId);
  if (type && v.clinicianId && clinicians.some((c) => c.id === v.clinicianId)) {
    const day = await loadClinicianDay(sql, practiceId, v.clinicianId, date);
    const free = freeSlots({ date, durationMinutes: type.durationMinutes, stepMinutes: slotStepMinutes, ...day });
    hint = html`<p>Free on this day: ${free.length ? free.map(localTime).join(', ') : 'nothing within working hours'}</p>`;
  }

  if (!animal) {
    return page('New appointment', html`<p>Find the animal in <a href="/clients">Clients</a> first, then choose "Book appointment" on its record.</p>`);
  }

  return page(`New appointment for ${animal.name}`, html`
    <p>Owner: ${animal.clientName}</p>
    ${errorList(errors)}
    <form method="get" action="/appointments/new">
      <input type="hidden" name="animalId" value="${animal.id}">
      <p><label>Type<br><select name="typeId" required>
        <option value="">Choose…</option>
        ${types.map((t) => html`<option value="${t.id}" ${t.id === v.typeId ? 'selected' : ''}>${t.name} (${t.durationMinutes} min)</option>`)}
      </select></label></p>
      <p><label>With<br><select name="clinicianId" required>
        <option value="">Choose…</option>
        ${clinicians.map((c) => html`<option value="${c.id}" ${c.id === v.clinicianId ? 'selected' : ''}>${c.name}</option>`)}
      </select></label></p>
      <p><label>Date<br><input type="date" name="date" value="${date}" required></label></p>
      <p><button>Show free times</button></p>
    </form>
    ${hint}
    <form method="post" action="/appointments">
      <input type="hidden" name="animalId" value="${animal.id}">
      <input type="hidden" name="typeId" value="${v.typeId ?? ''}">
      <input type="hidden" name="clinicianId" value="${v.clinicianId ?? ''}">
      <input type="hidden" name="date" value="${date}">
      <p><label>Time<br><input type="time" name="time" step="300" value="${v.time ?? ''}" required></label></p>
      <p><label>Notes for staff (owners don't see these)<br><textarea name="notesForStaff" rows="3">${v.notesForStaff ?? ''}</textarea></label></p>
      ${showOverlap ? html`<p><label><input type="checkbox" name="confirmOverlap"> Book anyway</label></p>` : ''}
      <p><button>Book</button></p>
    </form>`);
}
