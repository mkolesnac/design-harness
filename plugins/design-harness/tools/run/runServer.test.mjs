/**
 * run: a server the earlier session left running.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

import { afterAll, describe, expect, test } from 'vitest';

import { addWorktree, makeRepo } from '../../tests/helpers.mjs';
import { children, endAll, session, start } from './runTestHelpers.mjs';

afterAll(endAll);

describe('a server the earlier session left running', () => {
  const ended = (c) => c.exitCode !== null || c.signalCode !== null || new Promise((done) => { c.on('exit', () => done(true)); });

  /** A server listening from `cwd`, in a process of its own; resolves once it listens. */
  async function server(cwd) {
    const c = spawn(process.execPath, ['-e', "const s = require('http').createServer().listen(0, '127.0.0.1', () => console.log(s.address().port))"], { cwd, stdio: ['ignore', 'pipe', 'ignore'], detached: true });
    children.push(c);
    const port = await new Promise((done) => { c.stdout.once('data', (d) => done(String(d).trim())); });
    return { c, port };
  }

  function made() {
    const repo = makeRepo();
    const one = session('one');
    const { id } = start(one, repo);
    const tree = addWorktree(repo, 'served');
    one.run(tree, 'save', '--entered-tree');
    return { repo, id, tree };
  }

  test("is stopped where it runs from the run's own worktree, and no other is", async () => {
    const { repo, id, tree } = made();
    mkdirSync(join(tree, 'site'));
    const left = await server(join(tree, 'site'));
    const other = await server(repo);
    const two = session('two');
    const { out, err } = two.run(repo, 'resume', id, '--scratch', two.scratch);
    expect(err).toBe('');
    expect(out).toContain(`stopped the server the earlier session left running: 127.0.0.1:${left.port}`);
    expect(await ended(left.c)).toBe(true);
    expect(other.c.exitCode).toBeNull();
    expect(out).not.toContain(other.port);
  });

  test('is stopped before its worktree is thrown away', async () => {
    const { repo, id, tree } = made();
    const left = await server(tree);
    expect(session('two').run(repo, 'discard', id).out).toContain(`the server at 127.0.0.1:${left.port}`);
    expect(await ended(left.c)).toBe(true);
    expect(existsSync(tree)).toBe(false);
  });

  test('is left alone in a worktree the run did not make', async () => {
    const repo = makeRepo();
    const tree = addWorktree(repo, 'theirs');
    const one = session('one');
    const { id } = start(one, tree);
    one.run(tree, 'save');
    const theirs = await server(tree);
    const two = session('two');
    expect(two.run(repo, 'resume', id, '--scratch', two.scratch).out).not.toContain('stopped');
    expect(two.run(repo, 'discard', id).code).toBe(0);
    expect(theirs.c.exitCode).toBeNull();
  });
});
