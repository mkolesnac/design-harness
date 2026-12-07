// The fixture's capture command (`pictures.appCapture.command`), a stand-in for a
// project's own tool: it answers the contract of `docs/site/app-pictures.md` → „The
// capture command" without a real app. `--list` prints the shots it holds; `<shot> --out
// <dir>` writes that shot's still (a placeholder PNG) into <dir> and prints its path;
// `--record <shot> --out <dir>` exits 1, since no shot here has a clip.
import { mkdirSync, writeFileSync } from 'node:fs';
import { join, resolve } from 'node:path';

const SHOTS = {
  'invoice-screen': 'the invoice screen: a three-file job for one agency, its word count attached, at 1280x800',
  'clients-list': 'the clients list: five agencies, each with its per-word rate and minimum fee, at 1280x800',
  'invoice-screen-phone': 'the invoice screen at the phone width, at 390x844',
};

// A 1×1 transparent PNG: the fixture has no app to capture.
const PNG = Buffer.from(
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkYPhfDwAChwGA60e6kgAAAABJRU5ErkJggg==',
  'base64',
);

const args = process.argv.slice(2);
const value = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? args[i + 1] : undefined;
};

if (args.includes('--list')) {
  for (const [name, what] of Object.entries(SHOTS)) console.log(`${name} — ${what}`);
  process.exit(0);
}
if (args.includes('--record')) {
  console.error(`app-capture: no clip for ${value('--record')}: no shot of the fixture has one`);
  process.exit(1);
}
const shot = args.find((a, i) => !a.startsWith('--') && !['--out', '--base'].includes(args[i - 1]));
const out = value('--out');
if (!shot || !out) {
  console.error('usage: node scripts/app-capture.mjs --list | <shot> --out <dir> | --record <shot> --out <dir> [--base <url>]');
  process.exit(1);
}
if (!(shot in SHOTS)) {
  console.error(`app-capture: no shot named ${shot} (--list prints them)`);
  process.exit(1);
}
mkdirSync(resolve(out), { recursive: true });
const file = join(resolve(out), `${shot}@2x.png`);
writeFileSync(file, PNG);
console.log(file);
