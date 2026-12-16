/**
 * run: what of a run's own worktree is put back when another session goes on with the run.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, git, makeRepo } from '../../tests/helpers.mjs';
import { endAll, idOf, interrupted, note, record, session, start, windowProcess } from './runTestHelpers.mjs';

afterAll(endAll);

describe("the run's own worktree", () => {
  test("goes back to what a part's last finished step left there, not only its own", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const tree = addWorktree(repo, 'create-site');
    const wholeFolder = join(one.scratch, whole);
    note(wholeFolder, '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const part = start(one, tree, '--part-of', whole);
    note(part.folder, '3 — Diagnose');
    writeFileSync(join(tree, 'copy-examples.md'), 'written by the part\n');
    expect(one.run(tree, 'save', '--step', '3 — Diagnose').code).toBe(0);
    writeFileSync(join(tree, 'half.css'), 'x\n');
    const two = session('two');
    const r = two.run(repo, 'resume', whole, '--scratch', two.scratch);
    expect(r.err).toBe('');
    expect(readFileSync(join(tree, 'copy-examples.md'), 'utf8')).toBe('written by the part\n');
    expect(existsSync(join(tree, 'half.css'))).toBe(false);
    expect(git(['show', `refs/design-harness/aside/${whole}:half.css`], repo)).toBe('x');
  });

  test("a creation taken over from another window brings its parts with it", () => {
    const repo = makeRepo();
    const one = session('one', { pid: windowProcess() });
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const page = start(one, repo, '--part-of', whole);
    const other = start(one, repo, '--part-of', whole);
    const two = session('two');
    expect(two.run(repo, 'resume', page.id, '--scratch', two.scratch).code).toBe(3);
    expect(two.run(repo, 'discard', other.id).code).toBe(3);
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch, '--take-over').code).toBe(0);
    expect(two.run(repo, 'resume', page.id, '--scratch', two.scratch).code).toBe(0);
    expect(two.run(repo, 'discard', other.id).code).toBe(0);
  });

  test("the files a creation's own setup committed are not the project's changes since", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    writeFileSync(join(repo, 'PRODUCT.md'), 'set up\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'set up'], repo);
    const tree = addWorktree(repo, 'create-site-3');
    note(join(one.scratch, whole), '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const two = session('two');
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch).out).toContain('since the run started: 0');
    writeFileSync(join(repo, 'later.md'), 'x\n');
    git(['add', '-A'], repo);
    git(['commit', '-q', '-m', 'later'], repo);
    const three = session('three');
    const later = three.run(repo, 'resume', whole, '--scratch', three.scratch).out;
    expect(later).toContain('since the run started: 1\n- later.md');
  });

  test("a part resumed in a tree it did not make names the commits made after its last step", () => {
    const repo = makeRepo();
    const one = session('one');
    const whole = idOf(one.run(repo, 'start', '--command', 'create-site', '--scratch', one.scratch).out);
    const tree = addWorktree(repo, 'create-site-2');
    note(join(one.scratch, whole), '2 — The worktree');
    expect(one.run(tree, 'save', '--step', '2 — The worktree', '--entered-tree').code).toBe(0);
    const part = start(one, tree, '--part-of', whole);
    note(part.folder, '3 — Diagnose');
    expect(one.run(tree, 'save', '--step', '3 — Diagnose').code).toBe(0);
    writeFileSync(join(tree, 'page.html'), 'phase 1\n');
    git(['add', '-A'], tree);
    git(['commit', '-q', '-m', 'build phase 1'], tree);
    const two = session('two');
    expect(two.run(repo, 'resume', whole, '--scratch', two.scratch).out).toContain('build phase 1');
    expect(two.run(repo, 'resume', part.id, '--scratch', two.scratch).out).toContain('build phase 1');
  });

  test('goes back to what the last finished step left, the interrupted edits put aside', () => {
    const { repo, id, tree } = interrupted();
    writeFileSync(join(tree, 'page.html'), 'half of phase 2\n');
    writeFileSync(join(tree, 'half.css'), 'x\n');
    const two = session('two');
    const r = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(r.err).toBe('');
    expect(readFileSync(join(tree, 'page.html'), 'utf8')).toBe('phase 1\n');
    expect(readFileSync(join(tree, 'record.md'), 'utf8')).toBe('kept\n');
    expect(existsSync(join(tree, 'half.css'))).toBe(false);
    expect(r.out).toContain(`put aside: refs/design-harness/aside/${id}`);
    expect(git(['show', `refs/design-harness/aside/${id}:half.css`], repo)).toBe('x');
    expect(git(['show', `refs/design-harness/aside/${id}:page.html`], repo)).toBe('half of phase 2');
    expect(git(['diff', '--cached', '--name-only'], tree)).toBe('');
  });
});
