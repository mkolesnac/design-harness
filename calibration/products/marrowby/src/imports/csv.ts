import type { FastifyInstance } from 'fastify';
import { parse } from 'csv-parse/sync';
import { DateTime } from 'luxon';
import { sql } from '../db.js';
import { limits, ZONE } from '../config.js';
import { errorList, html, page, staffNav } from '../html.js';
import { requireAdmin } from '../auth/staff.js';
import { normaliseUkMobile } from '../reminders/sms.js';

// Client and animal import. docs/getting-started.md lists these columns for practices;
// keep the two in step. All or nothing: one bad row and nothing is imported.

export const REQUIRED_COLUMNS = ['owner_name', 'animal_name', 'species'] as const;
export const OPTIONAL_COLUMNS = [
  'owner_mobile', 'owner_phone', 'owner_email', 'owner_address',
  'breed', 'sex', 'neutered', 'date_of_birth', 'microchip',
  'vaccine', 'vaccine_given', 'vaccine_due',
] as const;

export interface ImportRow {
  line: number;
  owner: { name: string; mobile: string | null; phone: string | null; email: string | null; address: string | null };
  animal: { name: string; species: string; breed: string | null; sex: 'female' | 'male' | 'unknown'; neutered: boolean | null; dateOfBirth: string | null; microchip: string | null };
  vaccination: { product: string; givenOn: string; dueOn: string | null } | null;
}

/** DD/MM/YYYY or YYYY-MM-DD to YYYY-MM-DD. Never guesses US order. */
export function parseUkDate(s: string): string | null {
  const uk = s.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  const d = uk
    ? DateTime.fromObject({ day: +uk[1]!, month: +uk[2]!, year: +uk[3]! }, { zone: ZONE })
    : /^\d{4}-\d{2}-\d{2}$/.test(s) ? DateTime.fromISO(s, { zone: ZONE }) : null;
  return d?.isValid ? d.toISODate() : null;
}

const SEX: Record<string, 'female' | 'male' | 'unknown'> = { f: 'female', female: 'female', m: 'male', male: 'male', '': 'unknown' };
const YES_NO: Record<string, boolean | null> = { yes: true, y: true, no: false, n: false, '': null };

export function parseImport(text: string): { rows: ImportRow[]; errors: string[]; ignoredColumns: string[] } {
  const records = parse(text, {
    bom: true,
    columns: (header: string[]) => header.map((h) => h.trim().toLowerCase().replace(/\s+/g, '_')),
    skip_empty_lines: true,
    trim: true,
    relax_column_count: true,
  }) as Record<string, string>[];

  const errors: string[] = [];
  const headers = records.length ? Object.keys(records[0]!) : [];
  const missing = REQUIRED_COLUMNS.filter((c) => !headers.includes(c));
  if (missing.length) return { rows: [], errors: [`The file needs these columns: ${missing.join(', ')}`], ignoredColumns: [] };
  if (records.length > limits.importMaxRows) {
    return { rows: [], errors: [`The file has ${records.length} rows. The most we can import at once is ${limits.importMaxRows}. Split it into smaller files.`], ignoredColumns: [] };
  }
  const known = new Set<string>([...REQUIRED_COLUMNS, ...OPTIONAL_COLUMNS]);
  const ignoredColumns = headers.filter((h) => !known.has(h));

  const rows: ImportRow[] = [];
  const today = DateTime.now().setZone(ZONE).toISODate()!;

  records.forEach((r, i) => {
    const line = i + 2; // line 1 is the header
    const rowErrors: string[] = [];
    const bad = (msg: string) => rowErrors.push(`Line ${line}: ${msg}`);
    const get = (k: string) => (r[k] ?? '').trim();

    for (const c of REQUIRED_COLUMNS) if (!get(c)) bad(`${c} is empty`);

    let mobile: string | null = null;
    if (get('owner_mobile')) {
      mobile = normaliseUkMobile(get('owner_mobile'));
      if (!mobile) bad(`owner_mobile '${get('owner_mobile')}' isn't a UK mobile number`);
    } else if (get('owner_phone')) {
      mobile = normaliseUkMobile(get('owner_phone')); // a mixed phone column: keep mobiles as mobiles
    }

    const email = get('owner_email').toLowerCase() || null;
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) bad(`owner_email '${email}' doesn't look like an email address`);

    const sex = SEX[get('sex').toLowerCase()];
    if (sex === undefined) bad(`sex '${get('sex')}' should be F, M, female, male or empty`);
    const neutered = YES_NO[get('neutered').toLowerCase()];
    if (neutered === undefined) bad(`neutered '${get('neutered')}' should be yes, no, y, n or empty`);

    const date = (col: string) => {
      const v = get(col);
      if (!v) return null;
      const d = parseUkDate(v);
      if (!d) bad(`${col} '${v}' isn't a real date (use DD/MM/YYYY or YYYY-MM-DD)`);
      return d;
    };
    const dateOfBirth = date('date_of_birth');
    if (dateOfBirth && dateOfBirth > today) bad(`date_of_birth '${get('date_of_birth')}' is in the future`);

    const microchip = get('microchip').replace(/\s/g, '') || null;
    if (microchip && !/^\d{15}$/.test(microchip)) bad(`microchip '${get('microchip')}' should be 15 digits`);

    let vaccination: ImportRow['vaccination'] = null;
    const givenOn = date('vaccine_given');
    const dueOn = date('vaccine_due');
    if (get('vaccine')) {
      if (!givenOn) bad('vaccine_given is needed when vaccine is filled in');
      else if (dueOn && dueOn <= givenOn) bad('vaccine_due must be after vaccine_given');
      else vaccination = { product: get('vaccine'), givenOn, dueOn };
    } else if (givenOn || dueOn) {
      bad('vaccine is empty, but there are vaccine dates');
    }

    if (rowErrors.length) {
      errors.push(...rowErrors);
      return;
    }
    rows.push({
      line,
      owner: { name: get('owner_name'), mobile, phone: get('owner_phone') || null, email, address: get('owner_address') || null },
      animal: { name: get('animal_name'), species: get('species'), breed: get('breed') || null, sex: sex!, neutered: neutered!, dateOfBirth, microchip },
      vaccination,
    });
  });

  return { rows, errors, ignoredColumns };
}

/** Owners are matched by mobile, then email; those with neither only within this file, by name and address. */
async function applyImport(practiceId: string, rows: ImportRow[]) {
  return sql.begin(async (tx) => {
    const clients = new Map<string, string>();
    const animals = new Map<string, string>();
    const counts = { owners: 0, animals: 0, vaccinations: 0 };

    for (const r of rows) {
      const o = r.owner;
      const ownerKey = o.mobile ? `m:${o.mobile}` : o.email ? `e:${o.email}` : `n:${o.name.toLowerCase()}|${(o.address ?? '').toLowerCase()}`;
      let clientId = clients.get(ownerKey);
      if (!clientId) {
        const [existing] = o.mobile
          ? await tx<{ id: string }[]>`select id from clients where practice_id = ${practiceId} and mobile = ${o.mobile} and archived_at is null limit 1`
          : o.email
            ? await tx<{ id: string }[]>`select id from clients where practice_id = ${practiceId} and email = ${o.email} and archived_at is null limit 1`
            : [];
        if (existing) {
          clientId = existing.id;
        } else {
          const [created] = await tx<{ id: string }[]>`
            insert into clients ${tx({ practiceId, name: o.name, mobile: o.mobile, phone: o.phone, email: o.email, address: o.address })}
            returning id`;
          clientId = created!.id;
          counts.owners++;
        }
        clients.set(ownerKey, clientId);
      }

      const a = r.animal;
      const animalKey = `${clientId}|${a.name.toLowerCase()}|${a.species.toLowerCase()}`;
      let animalId = animals.get(animalKey);
      if (!animalId) {
        const [existing] = await tx<{ id: string }[]>`
          select id from animals
          where practice_id = ${practiceId} and client_id = ${clientId}
            and lower(name) = ${a.name.toLowerCase()} and lower(species) = ${a.species.toLowerCase()}
          limit 1`;
        if (existing) {
          animalId = existing.id;
        } else {
          const [created] = await tx<{ id: string }[]>`
            insert into animals ${tx({ practiceId, clientId, name: a.name, species: a.species, breed: a.breed, sex: a.sex, neutered: a.neutered, dateOfBirth: a.dateOfBirth, microchip: a.microchip })}
            returning id`;
          animalId = created!.id;
          counts.animals++;
        }
        animals.set(animalKey, animalId);
      }

      if (r.vaccination) {
        const v = r.vaccination;
        const inserted = await tx`
          insert into vaccinations (practice_id, animal_id, product, given_on, due_on)
          select ${practiceId}, ${animalId}, ${v.product}, ${v.givenOn}, ${v.dueOn}
          where not exists (
            select 1 from vaccinations
            where practice_id = ${practiceId} and animal_id = ${animalId} and product = ${v.product} and given_on = ${v.givenOn})
          returning id`;
        counts.vaccinations += inserted.length;
      }
    }
    return counts;
  });
}

export async function importRoutes(app: FastifyInstance) {
  const form = html`
    <form method="post" action="/settings/import" enctype="multipart/form-data">
      <p><label>CSV file (saved as "CSV UTF-8", up to ${limits.importMaxRows.toLocaleString('en-GB')} rows)<br>
        <input type="file" name="file" accept=".csv,text/csv" required></label></p>
      <p><button>Import</button></p>
    </form>
    <p>The columns are listed under <a href="/help/getting-started">Help → Getting started</a>, step 5.</p>`;

  app.get('/settings/import', { preHandler: requireAdmin }, async (req, reply) =>
    reply.type('text/html').send(page('Import clients and animals', form, { nav: staffNav(req.staff!) })),
  );

  app.post('/settings/import', { preHandler: requireAdmin }, async (req, reply) => {
    const staff = req.staff!;
    const show = (body: ReturnType<typeof html>, code = 200) =>
      reply.code(code).type('text/html').send(page('Import clients and animals', body, { nav: staffNav(staff) }));

    const file = await req.file();
    if (!file) return show(html`${errorList(['Choose a file.'])}${form}`, 400);
    const buf = await file.toBuffer();

    let parsed: ReturnType<typeof parseImport>;
    try {
      parsed = parseImport(buf.toString('utf8'));
    } catch (err) {
      return show(html`${errorList([`We couldn't read this file as CSV: ${(err as Error).message}`])}${form}`, 400);
    }
    if (parsed.errors.length) {
      const shown = parsed.errors.slice(0, 200);
      const more = parsed.errors.length - shown.length;
      return show(html`
        <p><strong>Nothing has been imported.</strong> Fix these in your spreadsheet and import the file again.</p>
        ${errorList(more > 0 ? [...shown, `…and ${more} more.`] : shown)}
        ${form}`, 400);
    }

    const counts = await applyImport(staff.practiceId, parsed.rows);
    return show(html`
      <p>Imported ${parsed.rows.length} rows: ${counts.owners} new owners, ${counts.animals} new animals, ${counts.vaccinations} vaccinations.</p>
      ${parsed.ignoredColumns.length ? html`<p>These columns were ignored: ${parsed.ignoredColumns.join(', ')}.</p>` : ''}
      <p>Next: check a few records in <a href="/clients">Clients</a>, then see Help → Getting started, step 6.</p>`);
  });
}
