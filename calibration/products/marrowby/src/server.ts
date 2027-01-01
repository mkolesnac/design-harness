import Fastify from 'fastify';
import cookie from '@fastify/cookie';
import formbody from '@fastify/formbody';
import multipart from '@fastify/multipart';
import { readFile } from 'node:fs/promises';
import { marked } from 'marked';
import { env, isProduction, limits, SUPPORT } from './config.js';
import { html, page, raw } from './html.js';
import { requireStaff, staffAuthRoutes } from './auth/staff.js';
import { appointmentRoutes } from './appointments/routes.js';
import { recordRoutes } from './records/routes.js';
import { importRoutes } from './imports/csv.js';
import { portalRoutes } from './portal/routes.js';

// Guides from docs/ shown under Help. docs/development.md is deliberately not here.
const HELP_PAGES: Record<string, string> = {
  'getting-started': 'Getting started',
  reminders: 'Reminders and text messages',
  'owner-portal': 'What owners see',
  'data-and-privacy': 'Your data',
};

const app = Fastify({
  trustProxy: true,
  logger: {
    level: isProduction() ? 'info' : 'debug',
    redact: ['req.headers.cookie', 'req.headers.authorization'],
  },
});

await app.register(cookie, { secret: env().SESSION_SECRET });
await app.register(formbody);
await app.register(multipart, { limits: { fileSize: limits.maxAttachmentBytes, files: 1, fields: 10 } });

app.get('/healthz', async () => ({ ok: true }));

// Sign-in and sign-up: no session needed.
await app.register(staffAuthRoutes);

// Practice staff.
await app.register(async (staffApp) => {
  staffApp.addHook('preHandler', requireStaff);
  staffApp.get('/', async (_req, reply) => reply.redirect('/diary'));
  await staffApp.register(appointmentRoutes);
  await staffApp.register(recordRoutes);
  await staffApp.register(importRoutes);
});

// Owners.
await app.register(portalRoutes, { prefix: '/p/:code' });

// Help is public so people can read it before they sign up or when they can't sign in.
app.get('/help', async (_req, reply) =>
  reply.type('text/html').send(
    page('Help', html`
      <ul>${Object.entries(HELP_PAGES).map(([slug, title]) => html`<li><a href="/help/${slug}">${title}</a></li>`)}</ul>
      <h2>Still stuck?</h2>
      <p>Email ${SUPPORT.email}. We answer on weekdays from 8:30am to 5:30pm UK time, normally on the same working day.</p>
      <p>Urgent (you can't sign in, the diary won't load, or reminders have gone to the wrong people):
         ${SUPPORT.phone}, Monday to Friday 8am to 6pm, Saturday 8am to 1pm.</p>`),
  ),
);

app.get<{ Params: { page: string } }>('/help/:page', async (req, reply) => {
  const slug = req.params.page.replace(/\.md$/, ''); // links between guides are written as file.md
  const title = HELP_PAGES[slug];
  if (!title) return reply.code(404).type('text/html').send(page('Not found', html`<p><a href="/help">All help pages</a></p>`));
  const markdown = await readFile(new URL(`../docs/${slug}.md`, import.meta.url), 'utf8');
  const body = await marked.parse(markdown.replace(/^# .*\n/, '')); // page() adds the h1
  return reply.type('text/html').send(page(title, html`<p><a href="/help">All help pages</a></p>${raw(body)}`));
});

await app.listen({ port: env().PORT, host: '0.0.0.0' });
