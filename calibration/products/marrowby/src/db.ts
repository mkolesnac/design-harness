import postgres from 'postgres';
import { readdir, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { env } from './config.js';

// Column names come back camelCased, and objects passed to sql() are snake_cased.
// bigint ids come back as strings; keep them that way (see docs/development.md).
export const sql = postgres(env().DATABASE_URL, {
  max: 10,
  transform: postgres.camel,
  onnotice: () => {},
});

export type Sql = typeof sql;

const MIGRATIONS_DIR = fileURLToPath(new URL('../migrations/', import.meta.url));

export async function migrate(): Promise<void> {
  await sql`
    create table if not exists schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    )`;
  const done = new Set((await sql<{ name: string }[]>`select name from schema_migrations`).map((r) => r.name));
  const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort();

  for (const file of files) {
    if (done.has(file)) continue;
    const body = await readFile(MIGRATIONS_DIR + file, 'utf8');
    await sql.begin(async (tx) => {
      await tx.unsafe(body);
      await tx`insert into schema_migrations (name) values (${file})`;
    });
    console.log(`applied ${file}`);
  }
}

if (process.argv[2] === 'migrate') {
  try {
    await migrate();
  } finally {
    await sql.end();
  }
}
