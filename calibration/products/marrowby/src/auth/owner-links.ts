import type { FastifyReply, FastifyRequest } from 'fastify';
import { createHash, randomBytes } from 'node:crypto';
import { sql } from '../db.js';
import { env, isProduction, limits } from '../config.js';
import { sendEmail, sendSms } from '../notify.js';
import { normaliseUkMobile } from '../reminders/sms.js';

// Owners never have a password. They ask for a link, the link shows a button, the button
// starts a 30-day session on that device. The GET never signs anyone in, because link
// checkers in mail programs and messaging apps fetch links before a person taps them.

export interface PortalPractice {
  id: string;
  code: string;
  name: string;
  phone: string;
  status: 'trial' | 'active' | 'read_only';
  smsEnabled: boolean;
  smsSenderId: string | null;
  onlineBookingEnabled: boolean;
  onlineMinNoticeHours: number;
  onlineMaxDaysAhead: number;
  ownerCancelCutoffHours: number;
  slotStepMinutes: number;
}

export interface Owner {
  clientId: string;
  name: string;
  email: string | null;
}

declare module 'fastify' {
  interface FastifyRequest {
    practice?: PortalPractice;
    owner?: Owner;
  }
}

const COOKIE = 'mb_owner';
const sha256 = (s: string) => createHash('sha256').update(s).digest();
export const portalBase = (p: PortalPractice) => `/p/${p.code}`;

/**
 * Sends a sign-in link if the contact matches a client. Says nothing about whether it did,
 * so the form can't be used to find out who is a client.
 */
export async function requestLink(practice: PortalPractice, contact: string): Promise<void> {
  const mobile = normaliseUkMobile(contact);
  const email = !mobile && contact.includes('@') ? contact.trim().toLowerCase() : null;
  if (!mobile && !email) return;

  const [client] = await sql<{ id: string; mobile: string | null; email: string | null }[]>`
    select id, mobile, email from clients
    where practice_id = ${practice.id} and archived_at is null
      and ${mobile ? sql`mobile = ${mobile}` : sql`email = ${email}`}
    order by created_at desc
    limit 1`;
  if (!client) return;

  const [{ recent }] = await sql<{ recent: number }[]>`
    select count(*)::int as recent from owner_login_tokens
    where client_id = ${client.id} and created_at > now() - interval '1 hour'`;
  if (recent >= limits.ownerLinksPerHour) return;

  const token = randomBytes(32).toString('base64url');
  await sql`
    insert into owner_login_tokens ${sql({
      practiceId: practice.id,
      clientId: client.id,
      tokenHash: sha256(token),
      expiresAt: new Date(Date.now() + limits.ownerLinkMinutes * 60_000),
    })}`;
  const link = `${env().BASE_URL}${portalBase(practice)}/l/${token}`;

  if (mobile && practice.smsEnabled) {
    await sendSms({
      practiceId: practice.id,
      to: mobile,
      from: practice.smsSenderId ?? 'Marrowby',
      body: `Your sign-in link for ${practice.name}: ${link} It works once, for ${limits.ownerLinkMinutes} minutes.`,
      billable: false,
    });
  } else if (client.email) {
    await sendEmail(
      client.email,
      `Sign in to ${practice.name}`,
      `Use this link to sign in and see your animals' records at ${practice.name}:\n\n${link}\n\n` +
        `It works once, within ${limits.ownerLinkMinutes} minutes. If you didn't ask for it, you can ignore this email.\n\n` +
        `${practice.name}\n${practice.phone}`,
    );
  }
}

/** Uses the token up and starts a session. False if the token is unknown, used or expired. */
export async function consumeLink(practice: PortalPractice, token: string, reply: FastifyReply): Promise<boolean> {
  const [row] = await sql<{ clientId: string }[]>`
    update owner_login_tokens set used_at = now()
    where practice_id = ${practice.id} and token_hash = ${sha256(token)}
      and used_at is null and expires_at > now()
    returning client_id`;
  if (!row) return false;

  const id = randomBytes(32).toString('base64url');
  await sql`
    insert into owner_sessions (id, practice_id, client_id, expires_at)
    values (${id}, ${practice.id}, ${row.clientId}, now() + make_interval(days => ${limits.ownerSessionDays}))`;
  reply.setCookie(COOKIE, id, {
    signed: true,
    httpOnly: true,
    secure: isProduction(),
    sameSite: 'lax',
    path: portalBase(practice),
    maxAge: limits.ownerSessionDays * 86_400,
  });
  return true;
}

export async function requireOwner(req: FastifyRequest, reply: FastifyReply) {
  const practice = req.practice!;
  const cookie = req.cookies[COOKIE];
  const unsigned = cookie ? req.unsignCookie(cookie) : null;
  if (!unsigned?.valid || !unsigned.value) return reply.redirect(`${portalBase(practice)}/`);

  const [owner] = await sql<Owner[]>`
    select c.id as client_id, c.name, c.email
    from owner_sessions os join clients c on c.id = os.client_id
    where os.id = ${unsigned.value} and os.practice_id = ${practice.id}
      and os.expires_at > now() and c.archived_at is null`;
  if (!owner) {
    reply.clearCookie(COOKIE, { path: portalBase(practice) });
    return reply.redirect(`${portalBase(practice)}/`);
  }
  req.owner = owner;
}

export async function signOut(req: FastifyRequest, reply: FastifyReply) {
  const practice = req.practice!;
  const cookie = req.cookies[COOKIE];
  const unsigned = cookie ? req.unsignCookie(cookie) : null;
  if (unsigned?.valid && unsigned.value) {
    await sql`delete from owner_sessions where id = ${unsigned.value} and practice_id = ${practice.id}`;
  }
  reply.clearCookie(COOKIE, { path: portalBase(practice) });
}
