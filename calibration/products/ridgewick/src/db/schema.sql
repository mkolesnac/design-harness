-- Ridgewick database schema. Run with `npm run db:migrate`.
--
-- Safe to run again at any time: tables are created "if not exists" in
-- their 1.0 shape, and every change since is appended below in release
-- order with "if not exists" / "drop ... if exists". Never edit a block that
-- has shipped; append a new one. pg-boss keeps its own tables in the
-- "pgboss" schema and migrates them itself.

-- 1.0 (2025-02) ---------------------------------------------------------

create table if not exists posters (
  id            uuid primary key,
  -- In the editor URL. Whoever has it can change the poster until it is bought.
  edit_token    text not null,
  style_id      text not null default 'linework',
  size_id       text not null default '50x70',
  orientation   text not null default 'portrait' check (orientation in ('portrait', 'landscape')),
  title         text not null default '',
  subtitle      text not null default '',
  units         text not null default 'km' check (units in ('km', 'mi')),
  show_stats    boolean not null default true,
  created_at    timestamptz not null default now(),
  updated_at    timestamptz not null default now(),
  delete_after  timestamptz not null default now() + interval '30 days'
);

create table if not exists tracks (
  id               uuid primary key,
  poster_id        uuid not null unique references posters (id) on delete cascade,
  original_key     text not null,          -- the uploaded file in object storage
  format           text not null check (format in ('gpx', 'tcx', 'fit')),
  name             text,
  sport            text,
  started_at       timestamptz,
  distance_m       integer not null,       -- full recording, before the privacy trim
  elevation_gain_m integer,
  point_count      integer not null,       -- as uploaded, before simplification
  geometry         jsonb not null,         -- simplified [[lon, lat, ele], ...] per segment, no timestamps
  created_at       timestamptz not null default now()
);

create table if not exists orders (
  id                    uuid primary key,
  poster_id             uuid references posters (id) on delete set null,
  kind                  text not null check (kind in ('digital', 'print')),
  size_id               text not null,
  amount_cents          integer not null,   -- item price when the order was created
  shipping_cents        integer not null default 0,
  email                 text,               -- from Stripe once paid; cleared after a year
  access_token          text not null unique,
  stripe_session_id     text unique,
  stripe_payment_intent text,
  status                text not null default 'pending',
  ship_country          text,
  shipping_address      jsonb,              -- cleared after a year
  lab_order_id          text,
  tracking_url          text,
  created_at            timestamptz not null default now(),
  paid_at               timestamptz,
  refunded_at           timestamptz
);

create table if not exists renders (
  id          uuid primary key default gen_random_uuid(),
  poster_id   uuid not null references posters (id) on delete cascade,
  order_id    uuid references orders (id) on delete cascade,
  kind        text not null check (kind in ('pdf', 'png')),
  object_key  text not null,
  width_px    integer,
  height_px   integer,
  created_at  timestamptz not null default now()
);

create index if not exists posters_delete_after_idx on posters (delete_after);
create index if not exists orders_poster_id_idx on orders (poster_id);
create index if not exists orders_payment_intent_idx on orders (stripe_payment_intent);
create index if not exists renders_order_id_idx on renders (order_id);

-- 1.3 (2025-06): up to 10 tracks on one poster ---------------------------

alter table tracks drop constraint if exists tracks_poster_id_key;
alter table tracks add column if not exists position smallint not null default 0;
create index if not exists tracks_poster_position_idx on tracks (poster_id, position);

-- 1.4 (2025-08): "Email me my links" -------------------------------------

create index if not exists orders_email_idx on orders (lower(email)) where email is not null;

-- 1.6 (2025-10): privacy trim at start and end ---------------------------

alter table posters add column if not exists trim_start_m integer not null default 200;
alter table posters add column if not exists trim_end_m   integer not null default 200;

-- 2.0 (2026-02): inch sizes, printed in the US, sold in USD --------------

alter table orders add column if not exists currency text not null default 'eur';
alter table orders drop constraint if exists orders_currency_check;
alter table orders add constraint orders_currency_check check (currency in ('eur', 'usd'));

-- 2.1 (2026-03): orders the lab refuses get their own status --------------

alter table orders add column if not exists lab_note text;
alter table orders drop constraint if exists orders_status_check;
alter table orders add constraint orders_status_check check (status in (
  'pending', 'paid', 'ready', 'sent_to_lab', 'in_production', 'shipped',
  'refunded', 'lab_rejected', 'failed'
));

-- 2.5 (2026-11): store what Stripe Tax charged ----------------------------

alter table orders add column if not exists tax_cents   integer;
alter table orders add column if not exists total_cents integer;
