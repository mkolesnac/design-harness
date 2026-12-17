// Every skill's frontmatter `description` fits the Agent Skills cap of 1024 characters: it is
// all a session reads when it decides whether to start the skill, and a longer one is cut or
// refused. Reads the quoted one-line form (`description: "…"`), the folded or literal block
// form (`description: >` or `|`, its indented lines below) and the plain one-line form.

import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, test } from 'vitest';

import { PLUGIN_ROOT } from './helpers.mjs';

const MAX = 1024;

export function frontmatterDescription(text) {
  const head = text.match(/^---\n([\s\S]*?)\n---/);
  if (!head) return null;
  const lines = head[1].split('\n');
  const at = lines.findIndex((l) => l.startsWith('description:'));
  if (at === -1) return null;
  const rest = lines[at].slice('description:'.length).trim();
  if (rest.startsWith('"')) return JSON.parse(rest);
  if (rest === '>' || rest === '|' || rest === '>-' || rest === '|-') {
    const body = [];
    for (const l of lines.slice(at + 1)) {
      if (l.trim() !== '' && !/^\s/.test(l)) break;
      body.push(l.trim());
    }
    return rest.startsWith('>') ? body.join(' ').replace(/\s+/g, ' ').trim() : body.join('\n').trim();
  }
  return rest;
}

const skillsDir = join(PLUGIN_ROOT, 'skills');
// `skills/impeccable/` holds the vendored guides the runs read by path; it has no SKILL.md.
const skills = readdirSync(skillsDir, { withFileTypes: true })
  .filter((d) => d.isDirectory() && existsSync(join(skillsDir, d.name, 'SKILL.md')))
  .map((d) => d.name);

describe('skill descriptions', () => {
  test('the reader handles each form', () => {
    expect(frontmatterDescription('---\nname: a\ndescription: "Use it \\"so\\"."\n---\n')).toBe('Use it "so".');
    expect(frontmatterDescription('---\ndescription: >\n  one\n  two\nother: x\n---\n')).toBe('one two');
    expect(frontmatterDescription('---\ndescription: plain words\n---\n')).toBe('plain words');
    expect(frontmatterDescription('no frontmatter')).toBe(null);
  });

  test.each(skills)(`%s's description is at most ${MAX} characters`, (skill) => {
    const description = frontmatterDescription(readFileSync(join(skillsDir, skill, 'SKILL.md'), 'utf8'));
    expect(description, `${skill} has no description`).toBeTruthy();
    expect(description.length).toBeLessThanOrEqual(MAX);
  });
});
