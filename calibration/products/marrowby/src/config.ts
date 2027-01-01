import { z } from 'zod';

export const ZONE = 'Europe/London';

export const SUPPORT = {
  email: 'support@marrowby.co.uk',
  phone: '020 7946 0321',
} as const;

// Product limits. README.md and docs/ quote these, so change them together.
export const limits = {
  maxClinicians: 6,
  maxStaffLogins: 15,
  storageBytesPerPractice: 20 * 1024 ** 3,
  maxAttachmentBytes: 25 * 1024 ** 2,
  importMaxRows: 20_000,
  ownerLinkMinutes: 30,
  ownerLinksPerHour: 3,
  ownerSessionDays: 30,
  staffSessionHours: 12,
  maxUpcomingOnlineBookingsPerAnimal: 2,
  ownerHistoryYears: 2,
  trialDays: 30,
  readOnlyDays: 90,
} as const;

const EnvSchema = z.object({
  NODE_ENV: z.enum(['development', 'test', 'production']).default('development'),
  PORT: z.coerce.number().int().default(3000),
  BASE_URL: z.string().url().default('http://localhost:3000'),
  DATABASE_URL: z.string().min(1),
  SESSION_SECRET: z.string().min(32, 'SESSION_SECRET must be at least 32 characters'),
  SMTP_URL: z.string().optional().transform((v) => v || undefined),
  MAIL_FROM: z.string().default('Marrowby <no-reply@marrowby.co.uk>'),
  SMS_PROVIDER_URL: z.string().url().optional().or(z.literal('').transform(() => undefined)),
  SMS_PROVIDER_KEY: z.string().optional(),
  UPLOAD_DIR: z.string().default('./uploads'),
});

export type Env = z.infer<typeof EnvSchema>;

let cached: Env | undefined;

// Read lazily so that pure modules (and their tests) can import limits and ZONE without a .env.
export function env(): Env {
  cached ??= EnvSchema.parse(process.env);
  return cached;
}

export const isProduction = () => env().NODE_ENV === 'production';
