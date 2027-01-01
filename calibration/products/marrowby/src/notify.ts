import nodemailer from 'nodemailer';
import { env } from './config.js';
import { sql } from './db.js';
import { PRICES } from './billing/invoice.js';
import { countSegments, normaliseForGsm } from './reminders/sms.js';

export interface SmsToSend {
  practiceId: string;
  to: string; // +447…
  from: string; // alphanumeric sender ID
  body: string;
  billable: boolean; // false for sign-in links and for texts during the trial
  reminderId?: string;
}

/** Sends one text and records it in sms_log, which is what invoices are built from. */
export async function sendSms(msg: SmsToSend): Promise<{ segments: number; costPence: number }> {
  const text = normaliseForGsm(msg.body);
  const { segments } = countSegments(text);
  const costPence = msg.billable ? segments * PRICES.smsSegmentPence : 0;
  const { SMS_PROVIDER_URL, SMS_PROVIDER_KEY } = env();
  let providerRef: string | null = null;

  if (!SMS_PROVIDER_URL) {
    console.log(`[sms not sent: no provider] to=${msg.to} from=${msg.from} parts=${segments}\n${text}\n`);
  } else {
    const res = await fetch(SMS_PROVIDER_URL, {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${SMS_PROVIDER_KEY ?? ''}` },
      body: JSON.stringify({ from: msg.from, to: msg.to, text }),
      signal: AbortSignal.timeout(10_000),
    });
    if (!res.ok) throw new Error(`SMS provider returned ${res.status}: ${(await res.text()).slice(0, 200)}`);
    providerRef = ((await res.json()) as { id?: string }).id ?? null;
  }

  await sql`
    insert into sms_log ${sql({
      practiceId: msg.practiceId,
      reminderId: msg.reminderId ?? null,
      toNumber: msg.to,
      segments,
      billable: msg.billable,
      costPence,
      providerRef,
    })}`;
  return { segments, costPence };
}

let transport: nodemailer.Transporter | undefined;

export async function sendEmail(to: string, subject: string, text: string, replyTo?: string): Promise<void> {
  const { SMTP_URL, MAIL_FROM } = env();
  if (!SMTP_URL) {
    console.log(`[email not sent: no SMTP] to=${to} subject=${subject}\n${text}\n`);
    return;
  }
  transport ??= nodemailer.createTransport(SMTP_URL);
  await transport.sendMail({ from: MAIL_FROM, to, subject, text, replyTo });
}
