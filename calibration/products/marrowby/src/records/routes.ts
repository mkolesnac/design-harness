import type { FastifyInstance } from 'fastify';
import { randomUUID } from 'node:crypto';
import { createReadStream, createWriteStream } from 'node:fs';
import { mkdir, stat, unlink } from 'node:fs/promises';
import path from 'node:path';
import { pipeline } from 'node:stream/promises';
import { z } from 'zod';
import { sql } from '../db.js';
import { env, limits } from '../config.js';
import { formatIsoDate, html, localDate, localTime, page, staffNav, todayLocal } from '../html.js';
import { normaliseUkMobile } from '../reminders/sms.js';

const Id = z.string().regex(/^\d+$/);
const IsoDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/);
const checkbox = z.literal('on').optional().transform((v) => v === 'on');

const NoteForm = z.object({
  body: z.string().trim().min(1).max(20_000),
  shareWithOwner: checkbox,
  replacesNoteId: Id.optional().or(z.literal('').transform(() => undefined)),
});
const WeightForm = z.object({ kg: z.coerce.number().positive().max(999.99), recordedOn: IsoDate });
const VaccinationForm = z
  .object({
    product: z.string().trim().min(1).max(100),
    givenOn: IsoDate,
    dueOn: IsoDate.optional().or(z.literal('').transform(() => undefined)),
  })
  .refine((v) => !v.dueOn || v.dueOn > v.givenOn, 'The due date must be after the date given');

const escapeLike = (s: string) => s.replace(/[%_\\]/g, '\\$&');

export async function recordRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { q?: string } }>('/clients', async (req, reply) => {
    const staff = req.staff!;
    const q = (req.query.q ?? '').trim();
    const results =
      q.length < 2
        ? []
        : await sql<{ animalId: string; animalName: string; species: string; deceasedOn: string | null; clientName: string; mobile: string | null }[]>`
            select a.id as animal_id, a.name as animal_name, a.species, a.deceased_on::text,
                   c.name as client_name, c.mobile
            from animals a join clients c on c.id = a.client_id
            where a.practice_id = ${staff.practiceId} and c.archived_at is null
              and (c.name ilike ${`%${escapeLike(q)}%`}
                   or a.name ilike ${`%${escapeLike(q)}%`}
                   or a.microchip = ${q.replace(/\s/g, '')}
                   or c.email = ${q.toLowerCase()}
                   ${normaliseUkMobile(q) ? sql`or c.mobile = ${normaliseUkMobile(q)}` : sql``})
            order by c.name, a.name
            limit 100`;

    return reply.type('text/html').send(
      page('Clients', html`
        <form method="get" action="/clients">
          <label>Owner name, animal name, mobile, email or microchip<br>
            <input type="search" name="q" value="${q}" autofocus></label>
          <button>Search</button>
        </form>
        ${q.length >= 2 && results.length === 0 ? html`<p>Nothing found for "${q}".</p>` : ''}
        ${results.length > 0
          ? html`<table>
              <thead><tr><th>Animal</th><th>Species</th><th>Owner</th><th>Mobile</th></tr></thead>
              <tbody>${results.map((r) => html`
                <tr>
                  <td><a href="/animals/${r.animalId}">${r.animalName}</a>${r.deceasedOn ? ' (deceased)' : ''}</td>
                  <td>${r.species}</td><td>${r.clientName}</td><td>${r.mobile ?? ''}</td>
                </tr>`)}
              </tbody></table>
              ${results.length === 100 ? html`<p>Showing the first 100. Try a longer search.</p>` : ''}`
          : ''}
        <p><a href="/clients/new">Add a new owner</a></p>`,
        { nav: staffNav(staff) }),
    );
  });

  app.get<{ Params: { id: string } }>('/animals/:id', async (req, reply) => {
    const staff = req.staff!;
    if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
    const [a] = await sql`
      select a.id, a.name, a.species, a.breed, a.sex, a.neutered, a.date_of_birth::text, a.microchip,
             a.deceased_on::text, c.id as client_id, c.name as client_name, c.mobile, c.phone, c.email
      from animals a join clients c on c.id = a.client_id
      where a.id = ${req.params.id} and a.practice_id = ${staff.practiceId}`;
    if (!a) return reply.code(404).send('Not found');

    const [notes, weights, vaccinations, files, appointments] = await Promise.all([
      sql`
        select n.id, n.body, n.shared_with_owner, n.created_at, n.replaces_note_id, s.name as author_name,
               exists (select 1 from clinical_notes c where c.replaces_note_id = n.id) as corrected
        from clinical_notes n join staff s on s.id = n.author_id
        where n.practice_id = ${staff.practiceId} and n.animal_id = ${a.id}
        order by n.created_at desc`,
      sql`select kg::text, recorded_on::text from weights where practice_id = ${staff.practiceId} and animal_id = ${a.id} order by recorded_on desc`,
      sql`select product, given_on::text, due_on::text from vaccinations where practice_id = ${staff.practiceId} and animal_id = ${a.id} order by given_on desc`,
      sql`select id, filename, bytes, shared_with_owner, created_at from attachments where practice_id = ${staff.practiceId} and animal_id = ${a.id} order by created_at desc`,
      sql`
        select ap.starts_at, ap.status, t.name as type_name, s.name as clinician_name
        from appointments ap join appointment_types t on t.id = ap.type_id join staff s on s.id = ap.clinician_id
        where ap.practice_id = ${staff.practiceId} and ap.animal_id = ${a.id}
        order by ap.starts_at desc limit 30`,
    ]);

    const sexLabel = a.sex === 'unknown' ? 'Not recorded' : a.sex === 'female' ? 'Female' : 'Male';
    const neuteredLabel = a.neutered === null ? 'Not recorded' : a.neutered ? 'Yes' : 'No';

    return reply.type('text/html').send(
      page(`${a.name}${a.deceasedOn ? ' (deceased)' : ''}`, html`
        <p>Owner: ${a.clientName}. ${a.mobile ?? ''} ${a.phone ?? ''} ${a.email ?? ''}</p>
        ${a.deceasedOn ? html`<p><strong>Died ${formatIsoDate(a.deceasedOn)}.</strong> No reminders are sent and no appointments can be booked.</p>`
          : html`<p><a href="/appointments/new?animalId=${a.id}">Book appointment</a></p>`}

        <h2>Details</h2>
        <dl>
          <dt>Species</dt><dd>${a.species}</dd>
          <dt>Breed</dt><dd>${a.breed ?? 'Not recorded'}</dd>
          <dt>Sex</dt><dd>${sexLabel}</dd>
          <dt>Neutered</dt><dd>${neuteredLabel}</dd>
          <dt>Date of birth</dt><dd>${a.dateOfBirth ? formatIsoDate(a.dateOfBirth) : 'Not recorded'}</dd>
          <dt>Microchip</dt><dd>${a.microchip ?? 'Not recorded'}</dd>
        </dl>

        <h2>Notes</h2>
        <form method="post" action="/animals/${a.id}/notes">
          <p><label>New note<br><textarea name="body" rows="6" required></textarea></label></p>
          <p><label><input type="checkbox" name="shareWithOwner"> Share with owner</label></p>
          <p><button>Add note</button></p>
        </form>
        ${notes.map((n) => html`
          <article>
            <p><strong>${localDate(n.createdAt)} ${localTime(n.createdAt)}</strong>, ${n.authorName}
              ${n.sharedWithOwner ? ' · shared with owner' : ''}
              ${n.replacesNoteId ? ' · correction of an earlier note' : ''}
              ${n.corrected ? html` · <em>corrected later; the owner doesn't see this version</em>` : ''}</p>
            <p>${n.body}</p>
          </article>`)}

        <h2>Weights</h2>
        <form method="post" action="/animals/${a.id}/weights">
          <label>kg <input type="number" name="kg" step="0.01" min="0.01" max="999.99" required></label>
          <label>on <input type="date" name="recordedOn" value="${todayLocal()}" required></label>
          <button>Add weight</button>
        </form>
        <ul>${weights.map((w) => html`<li>${formatIsoDate(w.recordedOn)}: ${w.kg} kg</li>`)}</ul>

        <h2>Vaccinations</h2>
        <form method="post" action="/animals/${a.id}/vaccinations">
          <p><label>Vaccine <input name="product" list="vaccine-names" required></label>
             <label>Given <input type="date" name="givenOn" value="${todayLocal()}" required></label>
             <label>Next due <input type="date" name="dueOn"></label>
             <button>Add vaccination</button></p>
          <datalist id="vaccine-names">${[...new Set(vaccinations.map((v) => v.product))].map((p) => html`<option value="${p}">`)}</datalist>
        </form>
        <table>
          <thead><tr><th>Vaccine</th><th>Given</th><th>Due</th></tr></thead>
          <tbody>${vaccinations.map((v) => html`<tr><td>${v.product}</td><td>${formatIsoDate(v.givenOn)}</td><td>${formatIsoDate(v.dueOn)}</td></tr>`)}</tbody>
        </table>

        <h2>Files</h2>
        <form method="post" action="/animals/${a.id}/files" enctype="multipart/form-data">
          <p><label><input type="checkbox" name="shareWithOwner" value="on"> Share with owner</label></p>
          <p><label>File (up to 25 MB) <input type="file" name="file" required></label> <button>Upload</button></p>
        </form>
        <ul>${files.map((f) => html`
          <li><a href="/files/${f.id}">${f.filename}</a>, ${Math.ceil(Number(f.bytes) / 1024)} KB,
              ${localDate(f.createdAt)}${f.sharedWithOwner ? ' · shared with owner' : ''}</li>`)}</ul>

        <h2>Appointments</h2>
        <ul>${appointments.map((ap) => html`
          <li>${localDate(ap.startsAt)} ${localTime(ap.startsAt)}: ${ap.typeName} with ${ap.clinicianName} (${ap.status.replace('_', ' ')})</li>`)}</ul>

        ${a.deceasedOn ? '' : html`
          <h2>Mark as deceased</h2>
          <form method="post" action="/animals/${a.id}/deceased">
            <p>This cancels all of ${a.name}'s future appointments and planned reminders straight away, and removes ${a.name} from the owner's page.</p>
            <label>Date of death <input type="date" name="deceasedOn" value="${todayLocal()}" required></label>
            <button>Mark as deceased</button>
          </form>`}`,
        { nav: staffNav(staff) }),
    );
  });

  app.post<{ Params: { id: string } }>('/animals/:id/notes', async (req, reply) => {
    const staff = req.staff!;
    const form = NoteForm.safeParse(req.body);
    if (!form.success || !Id.safeParse(req.params.id).success) return reply.code(400).send('A note needs some text.');
    const [animal] = await sql`select id from animals where id = ${req.params.id} and practice_id = ${staff.practiceId}`;
    if (!animal) return reply.code(404).send('Not found');
    if (form.data.replacesNoteId) {
      const [original] = await sql`
        select id from clinical_notes
        where id = ${form.data.replacesNoteId} and practice_id = ${staff.practiceId} and animal_id = ${animal.id}`;
      if (!original) return reply.code(404).send('Not found');
    }
    await sql`
      insert into clinical_notes ${sql({
        practiceId: staff.practiceId,
        animalId: animal.id,
        authorId: staff.id,
        body: form.data.body,
        sharedWithOwner: form.data.shareWithOwner,
        replacesNoteId: form.data.replacesNoteId ?? null,
      })}`;
    return reply.redirect(`/animals/${animal.id}`);
  });

  app.post<{ Params: { id: string } }>('/animals/:id/weights', async (req, reply) => {
    const staff = req.staff!;
    const form = WeightForm.safeParse(req.body);
    if (!form.success || !Id.safeParse(req.params.id).success) return reply.code(400).send('Enter a weight in kg and a date.');
    const [animal] = await sql`select id from animals where id = ${req.params.id} and practice_id = ${staff.practiceId}`;
    if (!animal) return reply.code(404).send('Not found');
    await sql`
      insert into weights ${sql({ practiceId: staff.practiceId, animalId: animal.id, kg: form.data.kg, recordedOn: form.data.recordedOn, recordedBy: staff.id })}`;
    return reply.redirect(`/animals/${animal.id}`);
  });

  app.post<{ Params: { id: string } }>('/animals/:id/vaccinations', async (req, reply) => {
    const staff = req.staff!;
    const form = VaccinationForm.safeParse(req.body);
    if (!form.success || !Id.safeParse(req.params.id).success) {
      return reply.code(400).send(form.error?.issues[0]?.message ?? 'Enter the vaccine and the date given.');
    }
    const [animal] = await sql`select id from animals where id = ${req.params.id} and practice_id = ${staff.practiceId}`;
    if (!animal) return reply.code(404).send('Not found');
    await sql`
      insert into vaccinations ${sql({
        practiceId: staff.practiceId,
        animalId: animal.id,
        product: form.data.product,
        givenOn: form.data.givenOn,
        dueOn: form.data.dueOn ?? null,
        givenBy: staff.id,
      })}`;
    return reply.redirect(`/animals/${animal.id}`);
  });

  app.post<{ Params: { id: string } }>('/animals/:id/deceased', async (req, reply) => {
    const staff = req.staff!;
    const form = z.object({ deceasedOn: IsoDate }).safeParse(req.body);
    if (!form.success || !Id.safeParse(req.params.id).success) return reply.code(400).send('Enter the date.');

    await sql.begin(async (tx) => {
      const [animal] = await tx`
        update animals set deceased_on = ${form.data.deceasedOn}
        where id = ${req.params.id} and practice_id = ${staff.practiceId} and deceased_on is null
        returning id`;
      if (!animal) return;
      await tx`
        update appointments set status = 'cancelled', cancelled_at = now()
        where practice_id = ${staff.practiceId} and animal_id = ${animal.id}
          and status = 'booked' and starts_at > now()`;
      await tx`
        update reminders r set status = 'skipped', skip_reason = 'animal deceased'
        where r.practice_id = ${staff.practiceId} and r.status = 'pending'
          and (r.appointment_id in (select id from appointments where animal_id = ${animal.id})
               or r.vaccination_id in (select id from vaccinations where animal_id = ${animal.id}))`;
    });
    return reply.redirect(`/animals/${req.params.id}`);
  });

  app.post<{ Params: { id: string } }>('/animals/:id/files', async (req, reply) => {
    const staff = req.staff!;
    if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
    const [animal] = await sql`select id from animals where id = ${req.params.id} and practice_id = ${staff.practiceId}`;
    if (!animal) return reply.code(404).send('Not found');

    const file = await req.file();
    if (!file) return reply.code(400).send('Choose a file to upload.');
    const shareField = file.fields.shareWithOwner;
    const shared = !!shareField && !Array.isArray(shareField) && 'value' in shareField && shareField.value === 'on';

    const storageKey = `${staff.practiceId}/${randomUUID()}`;
    const target = path.join(env().UPLOAD_DIR, storageKey);
    await mkdir(path.dirname(target), { recursive: true });
    await pipeline(file.file, createWriteStream(target));

    if (file.file.truncated) {
      await unlink(target);
      return reply.code(413).send('Files can be up to 25 MB.');
    }
    const { size } = await stat(target);
    const [{ used }] = await sql<{ used: number }[]>`
      select coalesce(sum(bytes), 0)::float8 as used from attachments where practice_id = ${staff.practiceId}`;
    if (used + size > limits.storageBytesPerPractice) {
      await unlink(target);
      return reply.code(413).send('Your practice has used its 20 GB of file storage. Email support@marrowby.co.uk to talk about it.');
    }

    await sql`
      insert into attachments ${sql({
        practiceId: staff.practiceId,
        animalId: animal.id,
        filename: file.filename.slice(0, 200),
        contentType: file.mimetype,
        bytes: size,
        storageKey,
        sharedWithOwner: shared,
        uploadedBy: staff.id,
      })}`;
    return reply.redirect(`/animals/${animal.id}`);
  });

  app.get<{ Params: { id: string } }>('/files/:id', async (req, reply) => {
    const staff = req.staff!;
    if (!Id.safeParse(req.params.id).success) return reply.code(404).send('Not found');
    const [f] = await sql<{ filename: string; contentType: string; storageKey: string }[]>`
      select filename, content_type, storage_key from attachments
      where id = ${req.params.id} and practice_id = ${staff.practiceId}`;
    if (!f) return reply.code(404).send('Not found');
    return reply
      .type(f.contentType)
      .header('content-disposition', `attachment; filename*=UTF-8''${encodeURIComponent(f.filename)}`)
      .send(createReadStream(path.join(env().UPLOAD_DIR, f.storageKey)));
  });
}
