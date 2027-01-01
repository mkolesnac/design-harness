import type { FastifyInstance, FastifyReply, FastifyRequest } from 'fastify';
import { randomBytes } from 'node:crypto';
import { hash, verify } from '@node-rs/argon2';
import { DateTime } from 'luxon';
import { z } from 'zod';
import { sql } from '../db.js';
import { env, isProduction, limits, SUPPORT, ZONE } from '../config.js';
import { errorList, html, localTime, page } from '../html.js';
import { sendEmail } from '../notify.js';

export type PracticeStatus = 'trial' | 'active' | 'read_only';

export interface StaffUser {
  id: string;
  practiceId: string;
  name: string;
  isAdmin: boolean;
  practiceStatus: PracticeStatus;
}

declare module 'fastify' {
  interface FastifyRequest {
    staff?: StaffUser;
  }
}

const COOKIE = 'mb_staff';
const LOCK_AFTER_FAILURES = 10;
const LOCK_MINUTES = 15;
const MIN_PASSWORD_LENGTH = 12;

// A read-only practice can still sign out, export, and add payment details.
const READ_ONLY_ALLOWED = ['/logout', '/settings/export', '/settings/billing'];

export async function requireStaff(req: FastifyRequest, reply: FastifyReply) {
  const cookie = req.cookies[COOKIE];
  const unsigned = cookie ? req.unsignCookie(cookie) : null;
  if (!unsigned?.valid || !unsigned.value) {
    return reply.redirect(`/login?next=${encodeURIComponent(req.url)}`);
  }

  const [staff] = await sql<StaffUser[]>`
    select s.id, s.practice_id, s.name, s.is_admin, p.status as practice_status
    from staff_sessions ss
    join staff s on s.id = ss.staff_id
    join practices p on p.id = s.practice_id
    where ss.id = ${unsigned.value} and ss.expires_at > now()
      and s.disabled_at is null and p.status <> 'deleted'`;
  if (!staff) {
    reply.clearCookie(COOKIE, { path: '/' });
    return reply.redirect('/login');
  }
  req.staff = staff;

  if (staff.practiceStatus === 'read_only' && req.method !== 'GET' && !READ_ONLY_ALLOWED.some((p) => req.url.startsWith(p))) {
    return reply.code(403).type('text/html').send(
      page('This account is read-only', html`
        <p>You can look at records and export everything, but you can't make changes.</p>
        <p>To carry on using Marrowby, an admin can add payment details in <a href="/settings/billing">Settings → Billing</a>.</p>
        <p>Questions: ${SUPPORT.email} or ${SUPPORT.phone}.</p>`),
    );
  }
}

export function requireAdmin(req: FastifyRequest, reply: FastifyReply, done: () => void) {
  if (!req.staff?.isAdmin) {
    reply.code(403).type('text/html').send(page('Admins only', html`<p>Ask an admin at your practice to do this.</p>`));
    return;
  }
  done();
}

async function startSession(reply: FastifyReply, staffId: string) {
  const id = randomBytes(32).toString('base64url');
  await sql`
    insert into staff_sessions (id, staff_id, expires_at)
    values (${id}, ${staffId}, now() + make_interval(hours => ${limits.staffSessionHours}))`;
  reply.setCookie(COOKIE, id, {
    signed: true,
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax',
    path: '/',
    maxAge: limits.staffSessionHours * 3600,
  });
}

// Only same-site paths, so /login?next= can't send people elsewhere.
const safeNext = (next: unknown) =>
  typeof next === 'string' && next.startsWith('/') && !next.startsWith('//') ? next : '/diary';

function loginPage(message?: string, next?: string): string {
  return page('Sign in', html`
    ${message ? html`<p role="alert">${message}</p>` : ''}
    <form method="post" action="/login">
      <input type="hidden" name="next" value="${next ?? ''}">
      <p><label>Email address<br><input type="email" name="email" autocomplete="username" required></label></p>
      <p><label>Password<br><input type="password" name="password" autocomplete="current-password" required></label></p>
      <p><button>Sign in</button></p>
    </form>
    <p>Forgotten your password? Ask an admin at your practice to reset it.</p>
    <p>New practice? <a href="/start">Start a free 30-day trial</a>.</p>`);
}

const LoginForm = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
  next: z.string().optional(),
});

const StartForm = z.object({
  practiceName: z.string().trim().min(2, 'Enter the practice name').max(120),
  code: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{3,40}$/, 'Booking code: 3 to 40 lower-case letters, numbers or hyphens'),
  address: z.string().trim().min(5, 'Enter the practice address').max(500),
  phone: z.string().trim().min(6, 'Enter the practice phone number').max(30),
  yourName: z.string().trim().min(1, 'Enter your name').max(120),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(MIN_PASSWORD_LENGTH, `Password: at least ${MIN_PASSWORD_LENGTH} characters`),
  seesAppointments: z.literal('on').optional(),
});

function startPage(errors: string[] = [], values: Record<string, string> = {}): string {
  const v = (k: string) => values[k] ?? '';
  return page('Start a free trial', html`
    <p>30 days free, no card needed. You can add payment details at any time in Settings → Billing.
       Marrowby is for veterinary practices in the UK with one site and up to 6 vets or nurses who see appointments.</p>
    ${errorList(errors)}
    <form method="post" action="/start">
      <fieldset><legend>Your practice</legend>
        <p><label>Practice name<br><input name="practiceName" value="${v('practiceName')}" required></label></p>
        <p><label>Address<br><textarea name="address" rows="4" required>${v('address')}</textarea></label></p>
        <p><label>Phone number owners should call<br><input name="phone" type="tel" value="${v('phone')}" required></label></p>
        <p><label>Booking code<br><input name="code" value="${v('code')}" required pattern="[a-z0-9-]{3,40}"></label><br>
           Your owner page will be at ${env().BASE_URL}/p/<em>booking-code</em>. Use lower-case letters, numbers and hyphens.</p>
      </fieldset>
      <fieldset><legend>You</legend>
        <p><label>Your name<br><input name="yourName" value="${v('yourName')}" required></label></p>
        <p><label>Email address<br><input name="email" type="email" value="${v('email')}" autocomplete="username" required></label></p>
        <p><label>Password (at least ${MIN_PASSWORD_LENGTH} characters)<br><input name="password" type="password" autocomplete="new-password" required></label></p>
        <p><label><input type="checkbox" name="seesAppointments" ${values.seesAppointments ? 'checked' : ''}> I see appointments myself (I need a column in the diary)</label></p>
      </fieldset>
      <p><button>Start trial</button></p>
    </form>
    <p>Already have a login? <a href="/login">Sign in</a>.</p>`);
}

export async function staffAuthRoutes(app: FastifyInstance) {
  app.get<{ Querystring: { next?: string } }>('/login', async (req, reply) =>
    reply.type('text/html').send(loginPage(undefined, req.query.next)),
  );

  app.post('/login', async (req, reply) => {
    const form = LoginForm.safeParse(req.body);
    if (!form.success) return reply.type('text/html').send(loginPage('Enter your email address and password.'));
    const { email, password, next } = form.data;

    const [s] = await sql<{ id: string; passwordHash: string; lockedUntil: Date | null }[]>`
      select id, password_hash, locked_until from staff where email = ${email} and disabled_at is null`;

    if (s?.lockedUntil && s.lockedUntil > new Date()) {
      return reply.type('text/html').send(
        loginPage(`Too many wrong passwords. Try again after ${localTime(s.lockedUntil)}, or ask an admin to reset your password.`, next),
      );
    }
    if (!s || !(await verify(s.passwordHash, password))) {
      if (s) {
        await sql`
          update staff set
            failed_logins = failed_logins + 1,
            locked_until = case when failed_logins + 1 >= ${LOCK_AFTER_FAILURES}
                                then now() + make_interval(mins => ${LOCK_MINUTES}) end
          where id = ${s.id}`;
      }
      return reply.type('text/html').send(loginPage("That email address and password don't match.", next));
    }

    await sql`update staff set failed_logins = 0, locked_until = null where id = ${s.id}`;
    await startSession(reply, s.id);
    return reply.redirect(safeNext(next));
  });

  app.post('/logout', async (req, reply) => {
    const cookie = req.cookies[COOKIE];
    const unsigned = cookie ? req.unsignCookie(cookie) : null;
    if (unsigned?.valid && unsigned.value) await sql`delete from staff_sessions where id = ${unsigned.value}`;
    reply.clearCookie(COOKIE, { path: '/' });
    return reply.redirect('/login');
  });

  app.get('/start', async (_req, reply) => reply.type('text/html').send(startPage()));

  app.post('/start', async (req, reply) => {
    const body = (req.body ?? {}) as Record<string, string>;
    const form = StartForm.safeParse(body);
    if (!form.success) {
      return reply.code(400).type('text/html').send(startPage(form.error.issues.map((i) => i.message), body));
    }
    const f = form.data;
    const trialEndsOn = DateTime.now().setZone(ZONE).plus({ days: limits.trialDays }).toISODate()!;
    const passwordHash = await hash(f.password);

    let staffId: string;
    try {
      staffId = await sql.begin(async (tx) => {
        const [practice] = await tx<{ id: string }[]>`
          insert into practices ${tx({ name: f.practiceName, code: f.code, address: f.address, phone: f.phone, trialEndsOn })}
          returning id`;
        const [staff] = await tx<{ id: string }[]>`
          insert into staff ${tx({
            practiceId: practice!.id,
            name: f.yourName,
            email: f.email,
            passwordHash,
            isAdmin: true,
            holdsAppointments: f.seesAppointments === 'on',
          })}
          returning id`;
        return staff!.id;
      });
    } catch (err) {
      const e = err as { code?: string; constraint_name?: string };
      if (e.code === '23505') {
        const message = e.constraint_name?.startsWith('practices_code')
          ? 'That booking code is taken. Please choose another.'
          : 'There is already a login with that email address. Sign in instead, or use a different address.';
        return reply.code(400).type('text/html').send(startPage([message], body));
      }
      throw err;
    }

    // Texts stay off until someone has checked the RCVS register (docs/development.md).
    await sendEmail(
      SUPPORT.email,
      `New practice to check: ${f.practiceName}`,
      `Practice: ${f.practiceName}\nCode: ${f.code}\nAddress: ${f.address}\nPhone: ${f.phone}\nSigned up by: ${f.yourName} <${f.email}>\n\n` +
        `Check the RCVS register, then switch texts on.`,
    );

    await startSession(reply, staffId);
    return reply.redirect('/help/getting-started');
  });
}
