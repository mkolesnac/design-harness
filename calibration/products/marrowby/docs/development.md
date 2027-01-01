# Development

This is for people working on the Marrowby code. It is the only file in `docs/` that is not shown under Help in the app. The list of help pages is in `src/server.ts`.

## Setting up

You need Node.js 20.11 or later and PostgreSQL 15 or later.

```sh
cp .env.example .env
# set DATABASE_URL, and SESSION_SECRET to 32+ random characters
createdb marrowby_dev
npm install
npm run migrate
npm run dev
```

Open http://localhost:3000/start and create a practice. You get a 30-day trial, as in production. To try texts locally, switch them on by hand (see "Switching texts on for a practice" below). With `SMS_PROVIDER_URL` empty, texts are printed to the terminal.

Reminders only go out from the worker: run `npm run worker` in a second terminal. Sending hours apply locally too, so outside 9am to 7pm UK time nothing is sent. To try sending at other times, call the exported `tick(now)` from `src/reminders/worker.ts` in a scratch script, with a `now` inside sending hours. Don't change the sending hours in code to test.

`npm test` runs the unit tests in `test/`. They cover slot calculation, reminder timing, message-part counting and invoices, and need no database. `npm run typecheck` runs the TypeScript compiler without building.

### Environment

| Variable | Notes |
|---|---|
| `DATABASE_URL` | Postgres connection string |
| `SESSION_SECRET` | Signs cookies. Changing it signs everyone out. |
| `BASE_URL` | Used in links sent to owners. No trailing slash. |
| `SMTP_URL`, `MAIL_FROM` | Empty `SMTP_URL` means emails are printed, not sent |
| `SMS_PROVIDER_URL`, `SMS_PROVIDER_KEY` | Empty URL means texts are printed, not sent |
| `UPLOAD_DIR` | Attachments. In production this is a mounted volume. |

## How it fits together

- **Web process** (`src/server.ts`). Fastify, with server-rendered HTML forms and no client-side JavaScript. The staff routes sit behind `requireStaff`. Owner routes live under `/p/:code` and sit behind `requireOwner`. `/help/:page` renders the guides in `docs/`.
- **Worker** (`src/reminders/worker.ts`). Every minute it plans reminders for practices with reminders switched on and sends any that are due. It takes a Postgres advisory lock at startup, so a second worker exits straight away. Run exactly one.
- **Postgres.** One database for all practices. Every practice-owned table has a `practice_id`.

## Rules

- **Every query filters on `practice_id`.** Look IDs up *with* the practice, e.g. `where id = ${id} and practice_id = ${staff.practiceId}`. Never look up by ID alone and check afterwards. This is the rule that matters most in this codebase.
- **What owners see is decided only in `src/records/visibility.ts`.** Portal routes must not query `clinical_notes`, `attachments` or `animals` directly. The queries there list their columns explicitly, with no `select *`, so a new column is never shared with owners by accident.
- **Times** are stored as `timestamptz` and handled as UTC. Convert to `Europe/London` only for display, in slot calculation and in reminder timing. Use `ZONE` from `config.ts`.
- **Dates** (`due_on`, `date_of_birth`, `given_on` and so on) are `date` columns. Select them as `::text` so they stay `YYYY-MM-DD` strings. postgres.js would otherwise turn them into midnight-UTC `Date`s, which show the wrong day in BST.
- **IDs** are `bigint` and come back from postgres.js as strings. Keep them as strings.
- **Money** is whole pence in integers. VAT is added only when the invoice is built.
- **Nothing clinical is deleted.** Notes are corrected by a new note with `replaces_note_id`. Appointments are cancelled, and clients are archived. Erasure requests are handled by hand (see below).
- **State changes are POSTs.** Cookies are `SameSite=Lax` and signed. Don't add a GET that changes anything. Owner sign-in links are a GET that shows a button, for this reason.
- **No styling.** Pages have no CSS and no inline styles. Use plain semantic HTML so pages work in any browser and with screen readers.

## Migrations

SQL files in `migrations/` are applied in filename order by `npm run migrate`, and each one runs in a transaction. Everything up to 2.7.0 was squashed into `001_initial.sql`. New migrations start at `002_`.

A deploy runs migrations *before* the new code starts, while the old code is still serving requests. So every migration must work with the code already running: add columns as nullable or with a default, and remove them one release later.

## Limits and prices

These live in code and are quoted in `README.md` and `docs/`:

- `src/config.ts` has `limits`: clinicians, logins, storage, file size, import rows, link and session lengths, booking window and the trial length.
- `src/billing/invoice.ts` has `PRICES`.
- `src/reminders/schedule.ts` has the sending hours and the reminder timing.
- `src/reminders/worker.ts` has the free text allowance for the trial and the standard wording.

When you change one of these, change the README and the relevant guide in the same commit. Practices read the guides inside the app, so a wrong guide gives them wrong information.

## Deploying

`main` is always deployable. To release:

1. Update `CHANGELOG.md` and bump `version` in `package.json`.
2. Tag the release, e.g. `v2.7.1`.
3. Deploy with the scripts in the ops repository. Deploy **after 7:30pm UK time**, once clinics have closed and the day's reminder sending has finished. The only exception is a fix for something that is broken now.

Production runs one web process and one worker on a single app server, with managed Postgres 15 in London. `UPLOAD_DIR` is a volume that is copied nightly. Backups are covered in `docs/data-and-privacy.md`. Server access and secrets are in the ops repository.

## Support tasks

There are no admin screens for these yet. Do them in SQL in a transaction, and note them in the support ticket.

### Switching texts on for a practice

First check the practice against the RCVS register. A new sign-up sends an email to support with the details. Then run:

```sql
update practices set sms_enabled = true where code = 'their-code';
```

Reply to the practice to tell them it's done.

### Support access

Check that `practices.support_access_until` is in the future before opening anything. Add a row to `support_access_log` for each session:

```sql
insert into support_access_log (practice_id, who, reason) values (…, 'your name', 'ticket 1234: diary not loading');
```

### Erasure requests

An erasure request must come by email from an admin of the practice. Then follow the erasure checklist in the ops repository, which deletes the client, their animals and the related rows and files in the right order. It has to be done within 5 working days.

## Support hours

The support phone (020 7946 0321) is answered Monday to Friday 8am to 6pm and Saturday 8am to 1pm. Whoever is on the rota also checks email with URGENT in the subject until 9pm every day. If production is down, email every practice's main contact address, once when the problem starts and again when it's fixed.
