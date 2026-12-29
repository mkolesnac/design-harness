import { mkdtempSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, test } from 'vitest';

import { ensureKeysFile, keysFile, keysTemplate, parseKeys, withKeys } from './keys.mjs';

describe('keys', () => {
  test('the file is under XDG_CONFIG_HOME, else ~/.config', () => {
    expect(keysFile({ HOME: '/h' })).toBe('/h/.config/design-harness/keys.env');
    expect(keysFile({ HOME: '/h', XDG_CONFIG_HOME: '/x' })).toBe('/x/design-harness/keys.env');
  });

  test('parses NAME=value lines, quotes, export and comments; blank values are left out', () => {
    expect(parseKeys('# c\nOPENAI_API_KEY=sk-1\nexport OTHER_KEY="a:b"\nEMPTY=\nX=y # note\n')).toEqual({ OPENAI_API_KEY: 'sk-1', OTHER_KEY: 'a:b', X: 'y' });
    expect(parseKeys(keysTemplate())).toEqual({});
  });

  test('the environment wins; the file fills what it lacks, and only the keys the plugin knows', () => {
    const read = () => 'OPENAI_API_KEY=from-file\nOTHER_KEY=x\n';
    const r = withKeys({ HOME: '/h', OPENAI_API_KEY: 'from-env', PATH: '/bin' }, read);
    expect(r.env).toEqual({ HOME: '/h', OPENAI_API_KEY: 'from-env', PATH: '/bin' });
    expect(r.from).toEqual({ OPENAI_API_KEY: 'environment' });
    const filled = withKeys({ HOME: '/h' }, read);
    expect(filled.env).toEqual({ HOME: '/h', OPENAI_API_KEY: 'from-file' });
    expect(filled.from).toEqual({ OPENAI_API_KEY: 'keys file' });
    expect(withKeys({ HOME: '/h' }, () => null).from).toEqual({});
    expect(withKeys({ HOME: '/h' }, () => { throw new Error('EACCES'); }).from).toEqual({});
  });

  test('ensureKeysFile makes the empty file, owner-only, once', () => {
    const home = mkdtempSync(join(tmpdir(), 'dh-keys-'));
    const env = { HOME: home };
    expect(ensureKeysFile(env)).toBe(true);
    const path = keysFile(env);
    expect(statSync(path).mode & 0o777).toBe(0o600);
    expect(readFileSync(path, 'utf8')).toMatch(/^OPENAI_API_KEY=$/m);
    writeFileSync(path, 'OPENAI_API_KEY=k\n');
    expect(ensureKeysFile(env)).toBe(false);
    expect(readFileSync(path, 'utf8')).toBe('OPENAI_API_KEY=k\n');
  });
});
