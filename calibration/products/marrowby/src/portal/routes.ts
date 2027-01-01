import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { createReadStream } from 'node:fs';
import path from 'node:path';
import { DateTime } from 'luxon';
import { z } from 'zod';
import { sql } from '../db.js';
import { env, limits, ZONE } from '../config.js';
import { formatIsoDate, html, localDate, localTime, page, type Html } from '../html.js';
import { sendEmail } from '../notify.js';
import { consumeLink, portalBase, requestLink, requireOwner, signOut, type PortalPractice } from '../auth/owner-links.js';
import { ownerAnimals, ownerFile, ownerRecord } from '../records/visibility.js';
import { freeSlots, loadClinicianDay, onlineBookingWindow } from '../appointments/slots.js';

// Owner pages, under /p/:code. Written for a phone screen and a person who may never
// have used the page before: one thing per page, plain words, no jargon.

const Id = z.string().regex(/^\d+$/);
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);

function ownerPage(req: FastifyRequest, title: string, body: Html): string {
  const p = req.practice!;
  const base = portalBase(p);
  const nav = req.owner
    ? html`<header><p><strong>${p.name}</strong></p>
        <nav><a href="${base}/animals">Your animals</a> |
          ${p.onlineBookingEnabled ? html`<a href="${base}/book">Book</a> |` : ''}
          <a href="${base}/reminders">Reminders</a></nav>
        <form method="post" action="${base}/sign-out"><button>Sign out</button></form></header><hr>`
    : html`<header><p><strong>${p.name}</strong></p></header><hr>`;
  return page(title, html`${body}<hr><p>Questions about your animal? Call ${p.name} on ${p.phone}.</p>`, { nav });
}

const send = (reply: FastifyReply, body: string, code = 200) => reply.code(code).type('text/html').send(body);

export async function portalRoutes(app: FastifyInstance) {
  app.addHook('preHandler', async (req, reply) => {
    const { code } = req.params as { code: string };
    const [practice] = await sql<PortalPractice[]>`
      select id, code, name, phone, status, sms_enabled, sms_sender_id, online_booking_enabled,
             online_min_notice_hours, online_max_days_ahead, owner_cancel_cutoff_hours, slot_step_minutes
      from practices where code = ${code} and status in ('trial', 'active', 'read_only')`;
    if (!practice) {
      return send(reply, page('Page not found', html`<p>There's no practice at this address. Please check the link your practice gave you.</p>`), 404);
    }
    if (practice.status === 'read_only') {
      return send(reply, page(practice.name, html`<p>These pages aren't available at the moment. Please contact ${practice.name} on ${practice.phone}.</p>`), 503);
    }
    req.practice = practice;
  });

  // --- Signing in -----------------------------------------------------------------------

  app.get('/', async (req, reply) => {
    return send(reply, ownerPage(req, 'Sign in', html`
      <p>See your animals' vaccinations, weights and appointments${req.practice!.onlineBookingEnabled ? ', and book appointments' : ''}.</p>
      <form method="post" action="${portalBase(req.practice!)}/link">
        <p><label>Your mobile number or email address<br>
          <input name="contact" autocomplete="tel email" required></label></p>
        <p>Use the number or email address ${req.practice!.name} has for you.</p>
        <p><button>Send me a sign-in link</button></p>
      </form>
      <p>There's no password. We send you a link instead.</p>`));
  });

  app.post('/link', async (req, reply) => {
    const contact = z.object({ contact: z.string().trim().min(3).max(200) }).safeParse(req.body);
    if (contact.success) await requestLink(req.practice!, contact.data.contact);
    // The same answer whether or not we found anyone.
    return send(reply, ownerPage(req, 'Check your phone or email', html`
      <p>If that matches the details ${req.practice!.name} has for you, we've sent you a link.</p>
      <p>It works once, within ${limits.ownerLinkMinutes} minutes.</p>
      <p>Nothing arrived? The practice may have a different number or email address for you.
         Please call them on ${req.practice!.phone}.</p>`));
  });

  // GET only shows a button. See the comment at the top of auth/owner-links.ts.
  app.get<{ Params: { token: string } }>('/l/:token', async (req, reply) => {
    return send(reply, ownerPage(req, 'Sign in', html`
      <form method="post" action="${portalBase(req.practice!)}/l/${req.params.token}">
        <p><button>Sign in to ${req.practice!.name}</button></p>
      </form>`));
  });

  app.post<{ Params: { token: string } }>('/l/:token', async (req, reply) => {
    if (await consumeLink(req.practice!, req.params.token, reply)) {
      return reply.redirect(`${portalBase(req.practice!)}/animals`);
    }
    return send(reply, ownerPage(req, 'This link has expired', html`
      <p>Sign-in links work once, within ${limits.ownerLinkMinutes} minutes.</p>
      <p><a href="${portalBase(req.practice!)}/">Get a new link</a></p>`), 410);
  });

  // --- Signed in ------------------------------------------------------------------------

  await app.register(async (signedIn) => {
    signedIn.addHook('preHandler', requireOwner);

    signedIn.post('/sign-out', async (req, reply) => {
      await signOut(req, reply);
      return reply.redirect(`${portalBase(req.practice!)}/`);
    });

    signedIn.get('/animals', async (req, reply) => {
      const p = req.practice!;
      const animals = await ownerAnimals(sql, p.id, req.owner!.clientId);
      return send(reply, ownerPage(req, 'Your animals', animals.length
        ? html`<ul>${animals.map((a) => html`<li><a href="${portalBase(p)}/animals/${a.id}">${a.name}</a> (${a.species})</li>`)}</ul>`
        : html`<p>We can't find any animals for you. Please call ${p.name} on ${p.phone}.</p>`));
    });

    signedIn.get<{ Params: { id: string } }>('/animals/:id', async (req, reply) => {
      const p = req.practice!;
      if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
      const r = await ownerRecord(sql, p.id, req.owner!.clientId, req.params.id);
      if (!r) return send(reply, ownerPage(req, 'Not found', html`<p>We can't find that animal.</p>`), 404);

      const now = new Date();
      const upcoming = r.appointments.filter((a) => a.startsAt > now).reverse();
      const past = r.appointments.filter((a) => a.startsAt <= now);
      const cutoffHours = p.ownerCancelCutoffHours;
      const canCancel = (a: { startsAt: Date }) => a.startsAt.getTime() - now.getTime() >= cutoffHours * 3_600_000;

      return send(reply, ownerPage(req, r.animal.name, html`
        <p>${r.animal.species}${r.animal.breed ? `, ${r.animal.breed}` : ''}.
           ${r.animal.sex === 'unknown' ? '' : r.animal.sex === 'female' ? 'Female' : 'Male'}${r.animal.neutered ? ', neutered' : ''}.
           ${r.animal.dateOfBirth ? `Born ${formatIsoDate(r.animal.dateOfBirth)}.` : ''}
           ${r.animal.microchip ? `Microchip ${r.animal.microchip}.` : ''}</p>

        <h2>Upcoming appointments</h2>
        ${upcoming.length === 0 ? html`<p>None.</p>` : html`<ul>${upcoming.map((a) => html`
          <li>${localDate(a.startsAt, 'cccc d LLLL')} at ${localTime(a.startsAt)}: ${a.typeName} with ${a.clinicianName}
            ${canCancel(a)
              ? html`<form method="post" action="${portalBase(p)}/appointments/${a.id}/cancel"><button>Cancel this appointment</button></form>`
              : html`<br>To cancel now, please call ${p.phone}.`}
          </li>`)}</ul>`}
        ${p.onlineBookingEnabled ? html`<p><a href="${portalBase(p)}/book?animal=${r.animal.id}">Book an appointment for ${r.animal.name}</a></p>` : ''}

        <h2>Vaccinations</h2>
        ${r.vaccinations.length === 0 ? html`<p>None recorded.</p>` : html`<ul>${r.vaccinations.map((v) => html`
          <li>${v.product}: given ${formatIsoDate(v.givenOn)}${v.dueOn ? `, next due ${formatIsoDate(v.dueOn)}` : ''}</li>`)}</ul>`}

        <h2>Weight</h2>
        ${r.weights.length === 0 ? html`<p>None recorded.</p>` : html`<ul>${r.weights.map((w) => html`<li>${formatIsoDate(w.recordedOn)}: ${w.kg} kg</li>`)}</ul>`}

        ${r.notes.length ? html`<h2>Notes from the practice</h2>${r.notes.map((n) => html`
          <article><p><strong>${localDate(n.createdAt)}</strong>, ${n.authorName}</p><p>${n.body}</p></article>`)}` : ''}

        ${r.files.length ? html`<h2>Files</h2><ul>${r.files.map((f) => html`
          <li><a href="${portalBase(p)}/files/${f.id}">${f.filename}</a> (${localDate(f.createdAt)})</li>`)}</ul>` : ''}

        <h2>Past appointments</h2>
        ${past.length === 0 ? html`<p>None in the last ${limits.ownerHistoryYears} years.</p>` : html`<ul>${past.map((a) => html`
          <li>${localDate(a.startsAt)}: ${a.typeName} with ${a.clinicianName}${a.status === 'no_show' ? ' (missed)' : ''}</li>`)}</ul>`}`));
    });

    signedIn.get<{ Params: { id: string } }>('/files/:id', async (req, reply) => {
      if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
      const f = await ownerFile(sql, req.practice!.id, req.owner!.clientId, req.params.id);
      if (!f) return reply.code(404).send('Not found');
      return reply
        .type(f.contentType)
        .header('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(f.filename)}`)
        .send(createReadStream(path.join(env().UPLOAD_DIR, f.storageKey)));
    });

    // --- Booking ------------------------------------------------------------------------

    signedIn.get<{ Querystring: { animal?: string; type?: string; date?: string } }>('/book', async (req, reply) => {
      const p = req.practice!;
      if (!p.onlineBookingEnabled) return send(reply, ownerPage(req, 'Booking', html`<p>To book, please call ${p.phone}.</p>`));
      const base = portalBase(p);
      const animals = await ownerAnimals(sql, p.id, req.owner!.clientId);
      const types = await sql<{ id: string; name: string; durationMinutes: number }[]>`
        select id, name, duration_minutes from appointment_types
        where practice_id = ${p.id} and bookable_online and archived_at is null order by name`;
      const win = onlineBookingWindow(new Date(), p);
      const q = req.query;
      const date = q.date && IsoDate.safeParse(q.date).success && q.date >= win.firstDate && q.date <= win.lastDate ? q.date : undefined;

      const choose = html`
        <form method="get" action="${base}/book">
          <p><label>Which animal?<br><select name="animal" required>
            ${animals.map((a) => html`<option value="${a.id}" ${a.id === q.animal ? 'selected' : ''}>${a.name}</option>`)}
          </select></label></p>
          <p><label>What for?<br><select name="type" required>
            ${types.map((t) => html`<option value="${t.id}" ${t.id === q.type ? 'selected' : ''}>${t.name}</option>`)}
          </select></label></p>
          <p><label>Which day?<br><input type="date" name="date" min="${win.firstDate}" max="${win.lastDate}" value="${date ?? ''}" required></label></p>
          <p><button>Show times</button></p>
        </form>`;

      const type = types.find((t) => t.id === q.type);
      if (!date || !type || !animals.some((a) => a.id === q.animal)) {
        return send(reply, ownerPage(req, 'Book an appointment', html`
          ${types.length === 0 ? html`<p>There's nothing to book online at the moment. Please call ${p.phone}.</p>` : choose}
          <p>Not the right type of appointment, or is your animal unwell? Please call ${p.phone}.</p>`));
      }

      const clinicians = await sql<{ id: string; name: string }[]>`
        select id, name from staff
        where practice_id = ${p.id} and holds_appointments and takes_online_bookings and disabled_at is null
        order by name`;
      const options: { clinician: { id: string; name: string }; at: Date }[] = [];
      for (const c of clinicians) {
        const day = await loadClinicianDay(sql, p.id, c.id, date);
        for (const at of freeSlots({ date, durationMinutes: type.durationMinutes, stepMinutes: p.slotStepMinutes, notBefore: win.notBefore, ...day })) {
          options.push({ clinician: c, at });
        }
      }
      options.sort((a, b) => a.at.getTime() - b.at.getTime());

      return send(reply, ownerPage(req, 'Book an appointment', html`
        ${choose}
        <h2>${DateTime.fromISO(date, { zone: ZONE }).toFormat('cccc d LLLL')}</h2>
        ${options.length === 0
          ? html`<p>There are no free times on this day. Please try another day.</p>`
          : html`<form method="post" action="${base}/book">
              <input type="hidden" name="animal" value="${q.animal}">
              <input type="hidden" name="type" value="${type.id}">
              <fieldset><legend>Choose a time</legend>
                ${options.map((o) => html`<p><label><input type="radio" name="slot" value="${o.clinician.id}|${o.at.toISOString()}" required>
                  ${localTime(o.at)} with ${o.clinician.name}</label></p>`)}
              </fieldset>
              <p><button>Book this time</button></p>
            </form>`}`));
    });

    signedIn.post('/book', async (req, reply) => {
      const p = req.practice!;
      const base = portalBase(p);
      const form = z
        .object({ animal: Id, type: Id, slot: z.string().regex(/^\d+\|[\d\-T:.Z]+$/) })
        .safeParse(req.body);
      if (!p.onlineBookingEnabled || !form.success) return reply.redirect(`${base}/book`);
      const [clinicianId, iso] = form.data.slot.split('|') as [string, string];
      const startsAt = new Date(iso);
      const date = DateTime.fromJSDate(startsAt).setZone(ZONE).toISODate()!;
      const win = onlineBookingWindow(new Date(), p);

      const animals = await ownerAnimals(sql, p.id, req.owner!.clientId);
      const animal = animals.find((a) => a.id === form.data.animal);
      const [type] = await sql<{ id: string; name: string; durationMinutes: number }[]>`
        select id, name, duration_minutes from appointment_types
        where id = ${form.data.type} and practice_id = ${p.id} and bookable_online and archived_at is null`;
      const [clinician] = await sql<{ id: string; name: string }[]>`
        select id, name from staff
        where id = ${clinicianId} and practice_id = ${p.id} and holds_appointments and takes_online_bookings and disabled_at is null`;
      if (!animal || !type || !clinician || isNaN(startsAt.getTime()) || date > win.lastDate) {
        return reply.redirect(`${base}/book`);
      }

      const sorry = (message: string) =>
        send(reply, ownerPage(req, 'Sorry', html`<p>${message}</p><p><a href="${base}/book?animal=${animal.id}&type=${type.id}&date=${date}">Choose another time</a></p>`), 409);

      // One booking at a time per clinician, so two owners can't take the same slot.
      const result = await sql.begin(async (tx) => {
        await tx`select pg_advisory_xact_lock(${Number(clinician.id)})`;

        const [{ upcoming }] = await tx<{ upcoming: number }[]>`
          select count(*)::int as upcoming from appointments
          where practice_id = ${p.id} and animal_id = ${animal.id} and booked_by = 'owner'
            and status = 'booked' and starts_at > now()`;
        if (upcoming >= limits.maxUpcomingOnlineBookingsPerAnimal) return 'too-many' as const;

        const day = await loadClinicianDay(tx as unknown as typeof sql, p.id, clinician.id, date);
        const free = freeSlots({ date, durationMinutes: type.durationMinutes, stepMinutes: p.slotStepMinutes, notBefore: win.notBefore, ...day });
        if (!free.some((f) => f.getTime() === startsAt.getTime())) return 'taken' as const;

        await tx`
          insert into appointments ${tx({
            practiceId: p.id,
            animalId: animal.id,
            clinicianId: clinician.id,
            typeId: type.id,
            startsAt,
            endsAt: new Date(startsAt.getTime() + type.durationMinutes * 60_000),
            bookedBy: 'owner',
          })}`;
        return 'booked' as const;
      });

      if (result === 'too-many') {
        return sorry(`${animal.name} already has ${limits.maxUpcomingOnlineBookingsPerAnimal} appointments booked online. To book another, please call ${p.phone}.`);
      }
      if (result === 'taken') return sorry('Someone has just booked that time.');

      const when = `${localDate(startsAt, 'cccc d LLLL')} at ${localTime(startsAt)}`;
      if (req.owner!.email) {
        await sendEmail(
          req.owner!.email,
          `Booked: ${animal.name}, ${when}`,
          `${animal.name} is booked in for ${type.name} with ${clinician.name} on ${when}.\n\n` +
            `To see or cancel it: ${env().BASE_URL}${base}/animals/${animal.id}\n\n${p.name}\n${p.phone}`,
        );
      }
      return send(reply, ownerPage(req, 'Booked', html`
        <p>${animal.name} is booked in for ${type.name} with ${clinician.name} on ${when}.</p>
        ${req.owner!.email ? html`<p>We've emailed you the details.</p>` : ''}
        <p><a href="${base}/animals/${animal.id}">Back to ${animal.name}</a></p>`));
    });

    signedIn.post<{ Params: { id: string } }>('/appointments/:id/cancel', async (req, reply) => {
      const p = req.practice!;
      if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
      const [cancelled] = await sql.begin(async (tx) => {
        const rows = await tx<{ animalId: string }[]>`
          update appointments a set status = 'cancelled', cancelled_at = now()
          from animals an
          where a.id = ${req.params.id} and a.practice_id = ${p.id} and a.status = 'booked'
            and an.id = a.animal_id and an.client_id = ${req.owner!.clientId}
            and a.starts_at >= now() + make_interval(hours => ${p.ownerCancelCutoffHours})
          returning a.animal_id`;
        if (rows.length) {
          await tx`
            update reminders set status = 'skipped', skip_reason = 'cancelled by owner'
            where appointment_id = ${req.params.id} and practice_id = ${p.id} and status = 'pending'`;
        }
        return rows;
      });
      if (!cancelled) {
        return send(reply, ownerPage(req, "Couldn't cancel", html`<p>It's too close to the appointment to cancel online. Please call ${p.phone}.</p>`), 409);
      }
      return reply.redirect(`${portalBase(p)}/animals/${cancelled.animalId}`);
    });

    // --- Reminder choices ---------------------------------------------------------------

    signedIn.get('/reminders', async (req, reply) => {
      const p = req.practice!;
      const [c] = await sql<{ mobile: string | null; email: string | null; smsReminders: boolean; emailReminders: boolean }[]>`
        select mobile, email, sms_reminders, email_reminders from clients where id = ${req.owner!.clientId} and practice_id = ${p.id}`;
      return send(reply, ownerPage(req, 'Reminders', html`
        <p>${p.name} can remind you about appointments and vaccinations.</p>
        <form method="post" action="${portalBase(p)}/reminders">
          ${c!.mobile ? html`<p><label><input type="checkbox" name="sms" ${c!.smsReminders ? 'checked' : ''}> Text messages to ${c!.mobile}</label></p>` : ''}
          ${c!.email ? html`<p><label><input type="checkbox" name="email" ${c!.emailReminders ? 'checked' : ''}> Emails to ${c!.email}</label></p>` : ''}
          <p><button>Save</button></p>
        </form>
        <p>To change your number or email address, please call ${p.phone}.</p>`));
    });

    signedIn.post('/reminders', async (req, reply) => {
      const body = (req.body ?? {}) as Record<string, string>;
      await sql`
        update clients set
          -- Only change the choices that were on the form.
          sms_reminders   = case when mobile is null then sms_reminders   else ${body.sms === 'on'} end,
          email_reminders = case when email  is null then email_reminders else ${body.email === 'on'} end
        where id = ${req.owner!.clientId} and practice_id = ${req.practice!.id}`;
      return reply.redirect(`${portalBase(req.practice!)}/reminders`);
    });
  });
}
