/**
 * The image-generation keys: one file per user, outside every repository, so
 * every project, tree and worktree on the machine reads the same keys.
 *
 *   ~/.config/design-harness/keys.env   ($XDG_CONFIG_HOME/design-harness/keys.env where set)
 *
 * Lines are `NAME=value`; `#` starts a comment; a value may be quoted. The
 * dispatcher reads it once and gives each key it holds to every tool it starts,
 * unless the environment already sets that key (the environment wins). `doctor`
 * makes the file, empty, where there is none, so the owner has one file to fill.
 * Nothing in the plugin prints a key's value.
 */
import { chmodSync, existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { dirname, join } from 'node:path';

/** The keys the file holds, with what each is for. */
export const KEYS = {
  OPENAI_API_KEY: "Impeccable's image generation: comps, renders, generated pieces (platform.openai.com → API keys)",
  FAL_KEY: 'design-harness image: paintings, photographs, styles, clips (fal.ai → dashboard → keys)',
};

/** The key file's path for this environment. */
export function keysFile(env = process.env) {
  const config = env.XDG_CONFIG_HOME && env.XDG_CONFIG_HOME.trim() ? env.XDG_CONFIG_HOME : join(env.HOME || homedir(), '.config');
  return join(config, 'design-harness', 'keys.env');
}

/** `NAME=value` lines as an object; blank values are left out. */
export function parseKeys(text) {
  const out = {};
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const m = line.match(/^(?:export\s+)?([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*)$/);
    if (!m) continue;
    let value = m[2].trim();
    if (/^(["']).*\1$/.test(value)) value = value.slice(1, -1);
    else value = value.replace(/\s+#.*$/, '');
    if (value) out[m[1]] = value;
  }
  return out;
}

/**
 * The environment with the key file's keys added where the environment has none.
 * Returns { env, from }: `from[name]` is 'environment', 'keys file' or absent.
 */
export function withKeys(env = process.env, read = (p) => (existsSync(p) ? readFileSync(p, 'utf8') : null)) {
  let fileKeys = {};
  try {
    const text = read(keysFile(env));
    if (text) fileKeys = parseKeys(text);
  } catch {
    // an unreadable key file holds no key
  }
  const out = { ...env };
  const from = {};
  for (const name of Object.keys(KEYS)) {
    if ((env[name] || '').trim()) from[name] = 'environment';
    else if (fileKeys[name]) {
      out[name] = fileKeys[name];
      from[name] = 'keys file';
    }
  }
  return { env: out, from };
}

/** The file's text when it is made: every key named, none filled. */
export function keysTemplate() {
  const lines = [
    '# design-harness: the image-generation keys, for every project on this machine.',
    '# Paste each key after its =, save, and tell Claude it is done. Leave a line empty',
    '# to go without it: runs then draw what that generator would make in HTML or CSS.',
    '# Claude never reads this file; `design-harness doctor` says which keys are set.',
    '',
  ];
  for (const [name, what] of Object.entries(KEYS)) lines.push(`# ${what}`, `${name}=`, '');
  return lines.join('\n');
}

/** Makes the key file, empty and readable by its owner only, where there is none. Returns whether it made it. */
export function ensureKeysFile(env = process.env) {
  const path = keysFile(env);
  if (existsSync(path)) return false;
  mkdirSync(dirname(path), { recursive: true, mode: 0o700 });
  writeFileSync(path, keysTemplate(), { mode: 0o600 });
  chmodSync(path, 0o600);
  return true;
}
