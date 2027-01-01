-- Squashed from all migrations up to and including 2.7.0 (December 2026).
-- New migrations start at 002_. See docs/development.md.

create extension if not exists citext;

create table practices (
  id                            bigint generated always as identity primary key,
  name                          text not null,
  code                          text not null unique check (code ~ '^[a-z0-9-]{3,40}$'),
  address                       text not null,
  phone                         text not null,
  status                        text not null default 'trial'
                                  check (status in ('trial', 'active', 'read_only', 'deleted')),
  -- The first day that is no longer trial. Paid days start here.
  trial_ends_on                 date not null,
  read_only_since               date,

  -- Texts stay off until we've checked the practice against the RCVS register.
  sms_enabled                   boolean not null default false,
  sms_sender_id                 text check (sms_sender_id ~ '^[A-Za-z0-9 ]{1,11}$'),
  sms_monthly_cap_pence         integer not null default 3000 check (sms_monthly_cap_pence >= 0),

  reminders_enabled             boolean not null default false,
  appointment_reminder_hours    integer default 24 check (appointment_reminder_hours in (24, 48)), -- null = off
  vaccination_reminders_enabled boolean not null default true,
  send_on_sundays               boolean not null default false,

  slot_step_minutes             integer not null default 10 check (slot_step_minutes in (5, 10, 15)),
  online_booking_enabled        boolean not null default false,
  online_min_notice_hours       integer not null default 2  check (online_min_notice_hours between 1 and 72),
  online_max_days_ahead         integer not null default 60 check (online_max_days_ahead between 7 and 60),
  owner_cancel_cutoff_hours     integer not null default 24 check (owner_cancel_cutoff_hours between 0 and 72),

  support_access_until          timestamptz,
  created_at                    timestamptz not null default now()
);

create table staff (
  id                    bigint generated always as identity primary key,
  practice_id           bigint not null references practices,
  name                  text not null,
  email                 citext not null unique,
  password_hash         text not null,
  is_admin              boolean not null default false,
  holds_appointments    boolean not null default false, -- a "clinician" for pricing
  takes_online_bookings boolean not null default false,
  failed_logins         integer not null default 0,
  locked_until          timestamptz,
  disabled_at           timestamptz,
  created_at            timestamptz not null default now()
);
create index staff_practice_idx on staff (practice_id);

create table staff_sessions (
  id         text primary key,
  staff_id   bigint not null references staff,
  expires_at timestamptz not null,
  created_at timestamptz not null default now()
);

create table clinician_hours (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  staff_id    bigint not null references staff,
  weekday     smallint not null check (weekday between 1 and 7), -- 1 = Monday, as in Luxon
  starts      time not null,
  ends        time not null,
  check (ends > starts)
);
create index clinician_hours_staff_idx on clinician_hours (practice_id, staff_id);

create table diary_blocks (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  staff_id    bigint not null references staff,
  starts_at   timestamptz not null,
  ends_at     timestamptz not null,
  reason      text,
  check (ends_at > starts_at)
);
create index diary_blocks_staff_idx on diary_blocks (practice_id, staff_id, starts_at);

create table clients (
  id              bigint generated always as identity primary key,
  practice_id     bigint not null references practices,
  name            text not null,
  mobile          text check (mobile ~ '^\+447\d{9}$'),
  phone           text,
  email           citext,
  address         text,
  sms_reminders   boolean not null default true,
  email_reminders boolean not null default true,
  archived_at     timestamptz,
  created_at      timestamptz not null default now()
);
create index clients_mobile_idx on clients (practice_id, mobile);
create index clients_email_idx  on clients (practice_id, email);

create table animals (
  id            bigint generated always as identity primary key,
  practice_id   bigint not null references practices,
  client_id     bigint not null references clients,
  name          text not null,
  species       text not null,
  breed         text,
  sex           text not null default 'unknown' check (sex in ('female', 'male', 'unknown')),
  neutered      boolean,
  date_of_birth date,
  microchip     text check (microchip ~ '^\d{15}$'),
  deceased_on   date,
  created_at    timestamptz not null default now()
);
create index animals_client_idx on animals (practice_id, client_id);
create index animals_microchip_idx on animals (practice_id, microchip);

create table clinical_notes (
  id                bigint generated always as identity primary key,
  practice_id       bigint not null references practices,
  animal_id         bigint not null references animals,
  author_id         bigint not null references staff,
  body              text not null,
  shared_with_owner boolean not null default false,
  replaces_note_id  bigint references clinical_notes,
  created_at        timestamptz not null default now()
);
create index clinical_notes_animal_idx on clinical_notes (practice_id, animal_id, created_at);

create table weights (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  animal_id   bigint not null references animals,
  kg          numeric(6, 2) not null check (kg > 0),
  recorded_on date not null,
  recorded_by bigint references staff
);
create index weights_animal_idx on weights (practice_id, animal_id, recorded_on);

create table vaccinations (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  animal_id   bigint not null references animals,
  product     text not null,
  given_on    date not null,
  due_on      date check (due_on > given_on),
  given_by    bigint references staff,
  created_at  timestamptz not null default now()
);
create index vaccinations_animal_idx on vaccinations (practice_id, animal_id, product, given_on);
create index vaccinations_due_idx on vaccinations (practice_id, due_on);

create table attachments (
  id                bigint generated always as identity primary key,
  practice_id       bigint not null references practices,
  animal_id         bigint not null references animals,
  filename          text not null,
  content_type      text not null,
  bytes             bigint not null,
  storage_key       text not null unique,
  shared_with_owner boolean not null default false,
  uploaded_by       bigint references staff,
  created_at        timestamptz not null default now()
);
create index attachments_animal_idx on attachments (practice_id, animal_id);

create table appointment_types (
  id               bigint generated always as identity primary key,
  practice_id      bigint not null references practices,
  name             text not null,
  duration_minutes integer not null check (duration_minutes between 5 and 240),
  bookable_online  boolean not null default false,
  archived_at      timestamptz
);

create table appointments (
  id              bigint generated always as identity primary key,
  practice_id     bigint not null references practices,
  animal_id       bigint not null references animals,
  clinician_id    bigint not null references staff,
  type_id         bigint not null references appointment_types,
  starts_at       timestamptz not null,
  ends_at         timestamptz not null,
  status          text not null default 'booked'
                    check (status in ('booked', 'arrived', 'done', 'no_show', 'cancelled')),
  booked_by       text not null check (booked_by in ('staff', 'owner')),
  notes_for_staff text,
  cancelled_at    timestamptz,
  created_at      timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index appointments_diary_idx  on appointments (practice_id, clinician_id, starts_at);
create index appointments_animal_idx on appointments (practice_id, animal_id, starts_at);

create table owner_login_tokens (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  client_id   bigint not null references clients,
  token_hash  bytea not null unique, -- sha256 of the token; the token itself is never stored
  expires_at  timestamptz not null,
  used_at     timestamptz,
  created_at  timestamptz not null default now()
);
create index owner_login_tokens_client_idx on owner_login_tokens (client_id, created_at);

create table owner_sessions (
  id          text primary key,
  practice_id bigint not null references practices,
  client_id   bigint not null references clients,
  expires_at  timestamptz not null,
  created_at  timestamptz not null default now()
);

create table reminders (
  id                    bigint generated always as identity primary key,
  practice_id           bigint not null references practices,
  kind                  text not null check (kind in ('appointment', 'vaccination_due', 'vaccination_overdue')),
  appointment_id        bigint references appointments,
  -- The start time this reminder was planned for. If the appointment moves, the worker re-plans.
  appointment_starts_at timestamptz,
  vaccination_id        bigint references vaccinations,
  send_at               timestamptz not null,
  status                text not null default 'pending'
                          check (status in ('pending', 'sent', 'skipped', 'over_limit', 'failed')),
  channel               text check (channel in ('sms', 'email')),
  skip_reason           text,
  error                 text,
  sent_at               timestamptz,
  created_at            timestamptz not null default now(),
  unique (kind, appointment_id),
  unique (kind, vaccination_id),
  check ((appointment_id is null) <> (vaccination_id is null))
);
create index reminders_due_idx on reminders (practice_id, send_at) where status = 'pending';

create table sms_log (
  id           bigint generated always as identity primary key,
  practice_id  bigint not null references practices,
  reminder_id  bigint references reminders, -- null for sign-in links
  to_number    text not null,
  segments     integer not null,
  billable     boolean not null,
  cost_pence   integer not null,
  provider_ref text,
  sent_at      timestamptz not null default now()
);
create index sms_log_month_idx on sms_log (practice_id, sent_at);

create table message_templates (
  practice_id bigint not null references practices,
  kind        text not null check (kind in ('appointment', 'vaccination_due', 'vaccination_overdue')),
  channel     text not null check (channel in ('sms', 'email')),
  body        text not null,
  primary key (practice_id, kind, channel)
);

create table support_access_log (
  id          bigint generated always as identity primary key,
  practice_id bigint not null references practices,
  who         text not null,
  reason      text not null,
  at          timestamptz not null default now()
);
