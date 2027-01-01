# Marrowby

Marrowby is a web app for small veterinary practices in the UK. It holds the appointment diary, each animal's clinical record, and the reminders that go to owners by text and email. Owners get a page of their own. On it they can see their animal's record and book or cancel appointments from their phone.

It runs in a web browser. There is nothing to install. It works on the computers, tablets and phones the practice already has.

This repository holds the code for the app. The first half of this file is for practices. The second half is for people who work on the code.

---

## For practices

### What Marrowby does

- **Diary.** Each vet or nurse who sees patients gets a column. You can book, cancel, and mark appointments as arrived, seen or did not attend. You set each person's working hours and breaks, and you can block out time for surgery, leave or training.
- **Animal records.** Details (species, breed, sex, neutered, date of birth, microchip), clinical notes, weights, vaccinations with due dates, and files such as lab results, X-ray images and referral letters.
- **Reminders.** Appointment reminders 24 or 48 hours before the appointment. Vaccination reminders four weeks before the due date, plus one follow-up a week after it if nothing has been booked. They go by text message or email.
- **Owner pages.** Owners sign in with the mobile number or email address you hold for them. There is no password to remember. They see their own animals' vaccinations and due dates, weights, appointments, and any notes or files you chose to share. They can book and cancel the appointment types you have opened for online booking.
- **Import.** When you start, you can bring in your clients and animals from a spreadsheet (a CSV file).
- **Export.** You can download everything at any time: clients, animals, notes, appointments and files.

### What Marrowby does not do

Please read this before you move your practice over. Marrowby does not:

- take payments, produce invoices or keep client accounts. Keep your till or accounts software for these.
- keep stock, dispense medicines or print medicine labels.
- keep a controlled drugs register. You still need a separate register.
- connect to laboratories, imaging equipment or X-ray viewers. You can attach files to a record, but they don't arrive by themselves.
- make insurance claims.
- handle more than one site. Each account is one practice at one address.
- work without an internet connection.
- work outside the UK, or send texts to non-UK numbers.
- let new clients register themselves. An owner has to be on your client list before they can sign in.
- let owners message you, order repeat prescriptions, change their contact details or see prices.
- record more than one owner for an animal.
- come as a phone app. The owner pages and the practice side are both web pages that work in a phone's browser.
- offer two-step sign-in for staff yet. Staff sign in with an email address and a password.
- handle herds, flocks or yard visits. It is built around one animal, one owner and one appointment at a time.
- bring across old clinical notes or appointment history from another system (see "Moving from another system" below).

### Prices

All prices are in pounds sterling and exclude VAT, which is added at 20%.

| | Per month |
|---|---|
| Practice, including up to 2 clinicians | £55 |
| Each further clinician, up to 6 clinicians in total | £20 |
| Text messages | 5p per message part (see below) |
| Email reminders, owner pages, online booking, staff logins, support | Included |

A **clinician** is anyone with their own column in the diary, usually the vets and nurses who see appointments. Logins for reception and other staff cost nothing. You can have up to 15 logins in total, clinicians included.

The largest subscription is 6 clinicians, which comes to £135 a month plus texts and VAT.

**Texts** are charged per message part. A reminder of up to 160 plain characters is one part, which costs 5p. Longer messages, and messages containing emoji, use two or more parts. Texts that send owners their sign-in link are free. You set a monthly limit on text spending, which starts at £30. Once you reach it, reminders go by email instead. Reminders for owners with no email address are not sent, and they are listed so you can phone those owners. See [docs/reminders.md](docs/reminders.md).

**Billing.** You are billed monthly in arrears on the 1st of the month, by Direct Debit or card. Clinicians are counted on the last day of the month. Your first month is charged pro rata from the day your trial ends. There is no contract and no setup fee. If you cancel in Settings → Billing, you are not charged for the following month.

**Free trial.** The trial lasts 30 days and needs no card. Everything works during the trial. The first 200 text message parts are free; after that, reminders go by email until the trial ends. If the trial ends without payment details, the account becomes read-only (see [docs/data-and-privacy.md](docs/data-and-privacy.md)).

### Limits

| | |
|---|---|
| Sites per account | 1 |
| Clinicians | 6 |
| Logins, clinicians included | 15 |
| File storage | 20 GB per practice |
| Size of a single file | 25 MB |
| Rows in one import file | 20,000 |
| How far ahead owners can book | You choose 7 to 60 days (starts at 60) |
| Shortest notice for an owner booking | You choose 1 to 72 hours (starts at 2) |
| Latest time an owner can cancel | You choose 0 to 72 hours before (starts at 24) |
| Upcoming online bookings per animal | 2 |
| Owner sign-in link | Works once, within 30 minutes |
| Owner stays signed in on their phone | 30 days |
| Staff stay signed in | 12 hours |
| Reminder sending hours | 9am to 7pm UK time, Monday to Saturday (Sundays optional) |

**Browsers.** Current versions of Chrome, Edge, Firefox and Safari. Safari on iPhone and iPad with iOS 16 or later. Chrome on Android.

**Availability.** We don't offer a guaranteed uptime (SLA). We don't change things during clinic hours: updates go out after 7:30pm UK time.

### Starting today

1. On a computer, go to **https://app.marrowby.co.uk/start**. Enter your practice's name, address and phone number. Choose a short booking code for your owner page, and create your own login. For example, the code `example-vets` gives the address `app.marrowby.co.uk/p/example-vets`.
2. You can start straight away, on the 30-day trial. Work through [Getting started](docs/getting-started.md), which is also under **Help** inside the app. Allow about an hour. Nothing goes to owners until you switch reminders and online booking on.
3. We switch texts on once we've checked your practice against the RCVS register. We do this on working days, normally on the same day. Until then, reminders and owner sign-in links go by email.

If you'd like someone to go through setup with you, email us and we'll book a free 30-minute call with a shared screen.

**Moving from another system.** Export your clients and animals from your old system as a CSV file and load it in Settings → Import. The file's columns are listed in [Getting started](docs/getting-started.md#5-import-clients-and-animals). Import brings in owners, animals and each animal's latest vaccinations. It does not bring in old clinical notes or appointment history, and we can't pull data from other systems directly. Keep your old system readable for as long as you need to, or attach exported old records to each animal as files.

### Help

- **In the app:** the Help link at the top of every page opens the guides in [docs/](docs/).
- **Email:** support@marrowby.co.uk. We answer on weekdays from 8:30am to 5:30pm UK time, normally on the same working day.
- **Phone, for urgent problems:** 020 7946 0321, Monday to Friday 8am to 6pm and Saturday 8am to 1pm. Urgent means you can't sign in, the diary won't load, or reminders have gone to the wrong people. Outside those hours, email us with URGENT in the subject line. We check those emails until 9pm every day.
- **If Marrowby is down,** we email the main contact address of every practice to say what is happening, and again when it's fixed.
- **Owners** with a question about their animal should contact the practice, not us. We can't advise on an animal's care. We only look at a practice's records when the practice asks us to (see [docs/data-and-privacy.md](docs/data-and-privacy.md)).

Support is free.

---

## For people working on the code

Marrowby uses Node.js 20, TypeScript, Fastify and PostgreSQL 15. Pages are plain HTML forms, rendered on the server, with no stylesheet and no client-side JavaScript. A separate worker process plans and sends reminders.

```sh
cp .env.example .env        # fill in DATABASE_URL and SESSION_SECRET
createdb marrowby_dev
npm install
npm run migrate
npm run dev                 # http://localhost:3000/start creates a practice
npm run worker              # second terminal, only if you're working on reminders
npm test
```

If `SMS_PROVIDER_URL` and `SMTP_URL` are empty, texts and emails are printed to the terminal instead of sent.

```
src/
  server.ts               web process: plugins, route groups, /help pages
  config.ts               environment, product limits, support contacts
  db.ts                   Postgres connection and migration runner
  html.ts                 escaping template tag, page wrapper, date formatting
  auth/staff.ts           staff sign-in, sessions, sign-up at /start, read-only mode
  auth/owner-links.ts     owner sign-in by one-time link
  appointments/slots.ts   free-time calculation for the diary and online booking
  appointments/routes.ts  diary, new appointment, status changes
  records/routes.ts       client search, animal record, notes, weights, vaccinations, files
  records/visibility.ts   the only place that decides what an owner may see
  portal/routes.ts        owner pages under /p/:code
  reminders/schedule.ts   when a reminder goes (sending hours, fallbacks)
  reminders/sms.ts        text normalising, message-part counting, UK mobile numbers
  reminders/worker.ts     reminder worker: plans, picks text or email, sends
  notify.ts               sends texts and emails, writes sms_log
  imports/csv.ts          client and animal import
  billing/invoice.ts      prices and the monthly invoice calculation
migrations/               SQL, applied in filename order
test/                     unit tests (no database needed)
docs/                     guides; all but development.md appear under Help in the app
```

Read [docs/development.md](docs/development.md) before your first change. Prices and limits appear in the code (`src/billing/invoice.ts`, `src/config.ts`) and in this README and `docs/`, so change them in all of these places at once.

This code is private to the Marrowby team and is not open source.
