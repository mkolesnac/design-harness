#!/usr/bin/env node
/**
 * link-check — every link of a site, followed: the pages it leads to, the pictures,
 * styles and scripts it asks for, and the places its jump links land on.
 *
 * Usage:
 *   design-harness link-check (--surface <s> | --site <folder>) [--base http://localhost:4321] \
 *     [--start /,/new/] [--external [--own-host <domain>|none]] [--max 500] [--out FILE.json]
 *
 * It starts at `--start` (the front page), reads each page's HTML as served (no browser)
 * and follows every link inside the site, at most `--max` pages. Name in `--start` a page
 * nothing links to yet. Without `--base` the surface's URL is used. A link to the site's
 * own live address (the host of a page's canonical link) is followed on this server: the
 * live site is never asked. A link is broken where the server answers 4xx or 5xx, answers
 * nothing, or gives the page it gives for an address that does not exist; a jump link,
 * where no element of the page as served has that id (one a script adds later is not
 * seen). A form's address is never asked for.
 *
 * With `--external` each address on another site is asked for once, by a plain client that
 * names no project. It asks none while the site's own live address is unknown, since a link
 * to it would then pass for another site's: where no page has a canonical link, give
 * `--own-host <domain>`, or `--own-host none` for a site with no address yet. Gone (404, 410) or no such host is broken; any other refusal is
 * printed apart, since many sites turn an automated visit away from a page that is there.
 *
 * Exit codes: 0 nothing broken · 1 bad arguments or an invalid settings file · 2 the
 * server did not answer for a start page · 3 something is broken (each with the pages that
 * link to it); an unclear answer of another site alone exits 0.
 *
 * The pure half is `linkCheckLib.mjs`, tested by `link-check.test.mjs`.
 */
import { writeFileSync } from 'node:fs';
import { resolve } from 'node:path';

import { devStripForSurface } from '../../lib/browser/devStrip.mjs';
import { resolveSurface, runMain, takeSurfaceOption, withSurfaceBase } from '../../lib/browser/surface.mjs';
import { mapLimit } from '../../lib/claudeCli.mjs';
import { externalVerdict, formatReport, groupFindings, parseArgs, readPage, resolveLink } from './linkCheckLib.mjs';

const TIMEOUT_MS = 15_000;
const MAX_REDIRECTS = 10;

/** One request: `{ status, html, url }`, or `{ code }` where nothing answered. */
async function ask(url, { follow = false } = {}) {
  try {
    const res = await fetch(url, { redirect: follow ? 'follow' : 'manual', signal: AbortSignal.timeout(TIMEOUT_MS) });
    const isPage = !follow && res.ok && /text\/html/.test(res.headers.get('content-type') ?? '');
    const html = isPage ? await res.text() : null;
    if (!isPage) await res.body?.cancel();
    return { status: res.status, html, to: res.headers.get('location') };
  } catch (err) {
    return { code: err.name === 'TimeoutError' ? 'timeout' : (err.cause?.code ?? err.code ?? err.name) };
  }
}

/** An address inside the site with its redirects followed, as long as they stay inside. */
async function askInside(url, ownHosts) {
  let at = url;
  for (let i = 0; i <= MAX_REDIRECTS; i += 1) {
    const answer = await ask(at);
    if (!(answer.status >= 300 && answer.status < 400 && answer.to)) return { ...answer, at };
    const next = resolveLink(answer.to, at, ownHosts);
    if (!next.internal) return { status: 200, html: null, at };
    at = next.internal;
  }
  return { code: 'a redirect that never ends', at };
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface });
  const opts = parseArgs(await withSurfaceBase(found, rest));
  if (opts.error) {
    console.error(`link-check: ${opts.error}`);
    return 1;
  }
  const devStrip = devStripForSurface(found?.surface);
  const origin = new URL(opts.base).origin;
  const shown = (url) => url.slice(origin.length) || '/';

  // What the server gives for an address that does not exist: with 200, the only sign of a broken link.
  const none = await ask(`${opts.base}/link-check-no-such-page-${process.pid}/`);
  const noSuchPage = none.html ? devStrip.strip(none.html) : null;

  const ownHosts = opts.ownHost && opts.ownHost !== 'none' ? [opts.ownHost] : [];
  const answers = new Map(); // url → { why, ids } once asked
  const wanted = []; // every link: { url, jump, from, text }
  const outside = new Map(); // url → [{ from, text }]
  const queue = [];
  const queued = new Set();
  const want = (url, kind) => {
    if (queued.has(url)) return;
    queued.add(url);
    queue.push({ url, kind });
  };
  for (const path of opts.start) want(new URL(path, `${opts.base}/`).href, 'link');
  const starts = new Set(queued);
  let pages = 0;
  let files = 0;
  let capped = false;

  while (queue.length) {
    const batch = queue.splice(0, 8);
    const asked = await Promise.all(batch.map(async (item) => ({ ...item, ...(await askInside(item.url, ownHosts)) })));
    for (const { url, kind, status, code, html, at } of asked) {
      if (starts.has(url) && (code || status >= 400)) {
        console.error(`link-check: ${url} ${code ? `gave no answer (${code})` : `answers ${status}`}`);
        return 2;
      }
      const served = html === null || html === undefined ? null : devStrip.strip(html);
      let why = code ? `no answer (${code})` : status >= 400 ? `answers ${status}` : null;
      if (!why && served !== null && served === noSuchPage && !starts.has(url)) why = 'gives the page for an address that does not exist';
      const page = served !== null && !why ? readPage(served) : null;
      answers.set(url, { why, ids: page?.ids ?? null });
      if (kind === 'file') files += 1;
      if (!page || kind === 'file') continue;
      if (pages >= opts.max) {
        capped = true;
        continue;
      }
      pages += 1;
      if (page.canonical) {
        try {
          const host = new URL(page.canonical, at).host;
          if (new URL(page.canonical, at).origin !== origin && !ownHosts.includes(host)) {
            ownHosts.push(host);
            // Addresses taken for another site's before this page named the site's own.
            for (const [address, places] of [...outside]) {
              const { internal } = resolveLink(address, at, ownHosts);
              if (!internal) continue;
              outside.delete(address);
              for (const place of places) wanted.push({ url: internal, jump: null, ...place });
              want(internal, 'link');
            }
          }
        } catch {
          // a canonical link that is no address names no host
        }
      }
      for (const link of page.links) {
        const lead = resolveLink(link.to, at, ownHosts);
        if (lead.skip) continue;
        const from = { from: shown(url), text: link.text };
        if (lead.invalid) wanted.push({ broken: link.to, why: 'is no address', ...from });
        else if (lead.external) outside.set(lead.external, [...(outside.get(lead.external) ?? []), from]);
        else {
          wanted.push({ url: lead.internal, jump: lead.jump, ...from });
          want(lead.internal, link.kind);
        }
      }
    }
  }

  const findings = [];
  for (const w of wanted) {
    if (w.broken !== undefined) {
      findings.push({ to: w.broken || '(empty)', why: w.why, from: w.from, text: w.text });
      continue;
    }
    const answer = answers.get(w.url);
    if (answer.why) findings.push({ to: shown(w.url), why: answer.why, from: w.from, text: w.text });
    else if (w.jump && answer.ids && !answer.ids.has(w.jump)) findings.push({ to: `${shown(w.url)}#${w.jump}`, why: 'no such place on the page', from: w.from, text: w.text });
  }
  const broken = groupFindings(findings);

  const external = [];
  const noOwnHost = opts.external && !ownHosts.length && opts.ownHost !== 'none';
  if (opts.external && !noOwnHost) {
    const checked = await mapLimit([...outside.keys()], 4, async (url) => ({ url, ...externalVerdict(await ask(url, { follow: true })) }));
    for (const { url, state, why } of checked) {
      if (state === 'ok') continue;
      external.push(...groupFindings(outside.get(url).map((o) => ({ to: url, why, ...o }))).map((g) => ({ ...g, state })));
    }
  }

  const report = { broken, external, pages, files, capped, externalCount: opts.external && !noOwnHost ? outside.size : null, noOwnHost };
  console.log(formatReport(report));
  if (opts.out) {
    const file = resolve(opts.out);
    writeFileSync(file, `${JSON.stringify(report, null, 2)}\n`);
    console.log(`\n${file}`);
  }
  return broken.length || external.some((g) => g.state === 'broken') ? 3 : 0;
}

runMain('link-check', main);
