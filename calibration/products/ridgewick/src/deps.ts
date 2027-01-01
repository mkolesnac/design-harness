import pg from "pg";
import PgBoss from "pg-boss";
import {
  DeleteObjectsCommand,
  GetObjectCommand,
  ListObjectsV2Command,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import nodemailer from "nodemailer";
import { getConfig, type Config } from "./config.js";

export const QUEUES = {
  renderOrder: "render-order",
  cleanup: "cleanup",
} as const;

export interface RenderOrderJob {
  orderId: string;
  /** Set when the title or subtitle changed after purchase: replace files, send nothing to the lab, no email. */
  rerender?: boolean;
}

export interface Storage {
  put(key: string, body: Buffer, contentType: string): Promise<void>;
  get(key: string): Promise<Buffer | null>;
  /** S3 caps presigned URLs at 7 days. */
  signedUrl(key: string, seconds: number, downloadName?: string): Promise<string>;
  remove(keys: string[]): Promise<void>;
  removePrefix(prefix: string): Promise<number>;
}

export interface Mailer {
  /** Plain text only. We send no HTML email. */
  send(to: string, subject: string, text: string): Promise<void>;
}

export interface Deps {
  config: Config;
  db: pg.Pool;
  boss: PgBoss;
  storage: Storage;
  mail: Mailer;
}

// Postgres returns bigint as string by default; our bigints are all counts.
pg.types.setTypeParser(20, (v) => Number(v));

function createStorage(config: Config): Storage {
  const s3 = new S3Client({
    endpoint: config.S3_ENDPOINT,
    region: config.S3_REGION,
    forcePathStyle: true,
    credentials: {
      accessKeyId: config.S3_ACCESS_KEY_ID,
      secretAccessKey: config.S3_SECRET_ACCESS_KEY,
    },
  });
  const Bucket = config.S3_BUCKET;

  const remove = async (keys: string[]) => {
    for (let i = 0; i < keys.length; i += 1000) {
      const Objects = keys.slice(i, i + 1000).map((Key) => ({ Key }));
      await s3.send(new DeleteObjectsCommand({ Bucket, Delete: { Objects, Quiet: true } }));
    }
  };

  return {
    async put(key, body, contentType) {
      await s3.send(new PutObjectCommand({ Bucket, Key: key, Body: body, ContentType: contentType }));
    },

    async get(key) {
      try {
        const res = await s3.send(new GetObjectCommand({ Bucket, Key: key }));
        return res.Body ? Buffer.from(await res.Body.transformToByteArray()) : null;
      } catch (err) {
        if ((err as { name?: string }).name === "NoSuchKey") return null;
        throw err;
      }
    },

    signedUrl(key, seconds, downloadName) {
      const command = new GetObjectCommand({
        Bucket,
        Key: key,
        ResponseContentDisposition: downloadName ? `attachment; filename="${downloadName}"` : undefined,
      });
      return getSignedUrl(s3, command, { expiresIn: Math.min(seconds, 7 * 24 * 3600) });
    },

    remove,

    async removePrefix(prefix) {
      let removed = 0;
      let ContinuationToken: string | undefined;
      do {
        const page = await s3.send(new ListObjectsV2Command({ Bucket, Prefix: prefix, ContinuationToken }));
        const keys = (page.Contents ?? []).flatMap((o) => (o.Key ? [o.Key] : []));
        await remove(keys);
        removed += keys.length;
        ContinuationToken = page.IsTruncated ? page.NextContinuationToken : undefined;
      } while (ContinuationToken);
      return removed;
    },
  };
}

/**
 * The web process only enqueues jobs, so it runs pg-boss without the
 * supervisor and the cron scheduler. The worker runs both.
 */
export async function createDeps(role: "web" | "worker"): Promise<Deps> {
  const config = getConfig();
  const db = new pg.Pool({ connectionString: config.DATABASE_URL, max: role === "web" ? 10 : 4 });

  const boss = new PgBoss({
    connectionString: config.DATABASE_URL,
    schema: "pgboss",
    supervise: role === "worker",
    schedule: role === "worker",
  });
  boss.on("error", (err) => console.error("pg-boss error", err));
  await boss.start();
  for (const name of Object.values(QUEUES)) await boss.createQueue(name);

  const transport = nodemailer.createTransport(config.SMTP_URL);
  const mail: Mailer = {
    async send(to, subject, text) {
      await transport.sendMail({ from: config.MAIL_FROM, to, subject, text });
    },
  };

  return { config, db, boss, storage: createStorage(config), mail };
}
