import { DateTime } from 'luxon';
import { ZONE } from './config.js';
import type { StaffUser } from './auth/staff.js';

// Pages are plain HTML: no stylesheet, no inline styles, no client-side script.

export class Html {
  constructor(readonly value: string) {}
  toString() {
    return this.value;
  }
}

const ESCAPES: Record<string, string> = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

export const raw = (s: string) => new Html(s);

function render(v: unknown): string {
  if (v === null || v === undefined || v === false) return '';
  if (v instanceof Html) return v.value;
  if (Array.isArray(v)) return v.map(render).join('');
  return String(v).replace(/[&<>"']/g, (c) => ESCAPES[c]!);
}

/** Tagged template that escapes everything except nested html`` values. */
export function html(strings: TemplateStringsArray, ...values: unknown[]): Html {
  let out = strings[0]!;
  values.forEach((v, i) => {
    out += render(v) + strings[i + 1];
  });
  return new Html(out);
}

export function page(title: string, body: Html, opts: { nav?: Html } = {}): string {
  return html`<!doctype html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${title} · Marrowby</title>
</head>
<body>
${opts.nav ?? ''}
<main>
<h1>${title}</h1>
${body}
</main>
</body>
</html>`.value;
}

export function staffNav(staff: StaffUser): Html {
  return html`<header>
<nav>
<a href="/diary">Diary</a> |
<a href="/clients">Clients</a> |
<a href="/reminders">Reminders</a> |
<a href="/settings">Settings</a> |
<a href="/help">Help</a>
</nav>
<form method="post" action="/logout">Signed in as ${staff.name}. <button>Sign out</button></form>
</header>
<hr>`;
}

export function errorList(errors: string[]): Html {
  if (errors.length === 0) return html``;
  return html`<div role="alert"><p><strong>Please fix the following:</strong></p><ul>${errors.map((e) => html`<li>${e}</li>`)}</ul></div>`;
}

export const localDateTime = (d: Date) => DateTime.fromJSDate(d, { zone: ZONE });
export const localDate = (d: Date, fmt = 'ccc d LLL yyyy') => localDateTime(d).toFormat(fmt);
export const localTime = (d: Date) => localDateTime(d).toFormat('HH:mm');
export const todayLocal = () => DateTime.now().setZone(ZONE).toISODate()!;

/** For YYYY-MM-DD strings from ::text date columns. */
export const formatIsoDate = (iso: string | null, fmt = 'd LLL yyyy') =>
  iso ? DateTime.fromISO(iso, { zone: ZONE }).toFormat(fmt) : '';
