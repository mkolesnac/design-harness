#!/usr/bin/env node
/**
 * static-server — serve a folder of local pages over HTTP until stopped.
 *
 *   design-harness static-server <dir> [--port N] [--abs]
 *
 * Listens on 127.0.0.1 (addressed as `localhost`, the host a mock shares with a
 * site's dev server), prints `http://localhost:<port>` as its first line, and
 * serves until it gets SIGINT or SIGTERM. `/` is `index.html`, and a folder
 * path serves its `index.html`. `--abs` also answers `/abs/<path>` from
 * anywhere on disk, as the server inside `mock-shots` does for a comparison
 * sheet; off by default for a server that outlives one command.
 *
 * `mock-shots` and `measure` start the same server inside their own process for
 * a folder of mocks; this command is for a folder a session wants to keep
 * serving across several commands (the fixture site, a set of mocks).
 *
 * In a cloud session someone is there to answer, the address opens nothing for the owner,
 * so it also says on stderr to publish the folder as a private page (`lib/handover.mjs`).
 *
 * Exit codes: 0 stopped by a signal · 1 bad arguments · 2 the port could not be taken.
 */
import { statSync } from 'node:fs';
import { resolve } from 'node:path';

import { isAttendedCloud, servedNote } from '../../lib/handover.mjs';
import { listen, parseArgs, serveFolder } from './staticServerLib.mjs';

const USAGE = 'usage: design-harness static-server <dir> [--port N] [--abs]';

const opts = parseArgs(process.argv.slice(2));
if (opts.error) {
  console.error(`static-server: ${opts.error}\n${USAGE}`);
  process.exit(1);
}
const dir = resolve(opts.dir);
try {
  if (!statSync(dir).isDirectory()) throw new Error('not a folder');
} catch {
  console.error(`static-server: ${dir} is not a folder`);
  process.exit(1);
}
const server = serveFolder(dir, { abs: opts.abs });
let port;
try {
  port = await listen(server, opts.port);
} catch (err) {
  console.error(`static-server: could not listen on port ${opts.port}: ${err.message}`);
  process.exit(2);
}
console.log(`http://localhost:${port}`);
console.error(`static-server: serving ${dir}${opts.abs ? ' (and /abs/ from anywhere on disk)' : ''}; stop with Ctrl-C`);
if (isAttendedCloud(process.env)) {
  console.error(`static-server: ${servedNote("to show the owner a page, publish it as a private page, with every file it loads (the page as the private page's index.html), and give them that page's address.")}`);
}
const stop = () => server.close(() => process.exit(0));
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
