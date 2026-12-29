#!/usr/bin/env node
/**
 * blind-read — blind readings of pictures: each labelled group of pictures goes to its
 * own `claude -p` call whose whole system prompt is the reader's question, with the Read
 * tool alone — no CLAUDE.md, no settings, no memory, no MCP server, no other file — so a
 * reader has seen nothing of the brief, the spec or the run. This is how a design run reads a
 * picture of the app or of a README alone. The reader is given each picture's full path, so the
 * caller keeps folder and file names neutral — no surface, no side, no verdict in them — at a
 * fraction of a subagent's cost: a subagent carries the session's whole fixed context to look at
 * one picture.
 *
 * Usage:
 *   design-harness blind-read --question my-question.md [--model claude-opus-5-5] \
 *     [--effort high] [--concurrency 6] [--out-dir dir] \
 *     "list=list-1366.png" "pair=pair-left.png,pair-right.png"
 *   design-harness blind-read --question readme --surface readme "readme=…"
 *   design-harness blind-read --question readme --surface readme --print-question
 *
 * `--question` names a question file of the caller's, the reader's whole brief as written, or
 * `readme` (`tools/questions/readme.md`): the README's 30-second test (the first screen, then the
 * whole README), read on a `readme` surface (`--surface <s>`) by the reader its `PRODUCT.md` →
 * „Who reads the README" names, whose paragraph goes in front of the body, with a line naming the
 * README's language (the surface's language preset). `--print-question` prints the question as
 * the reader gets it and sends nothing.
 *
 * Each `<label>=<picture>[,<picture>…]` is one reading, its pictures seen together by one
 * reader; separate readers never see each other's pictures or answers. The answer is
 * written verbatim to `<label>.reading.md` (in `--out-dir`, else beside the label's first
 * picture), and one line per label is printed with its path, then the cost at API list
 * prices and the tokens sent (cached ones included) and answered, over all readings: a few
 * thousand sent per small picture is usual. A reading that hits the 300 s timeout is taken once more. Needs the `claude`
 * CLI on the PATH, signed in.
 *
 * Exit codes: 0 every label answered · 1 bad arguments, an unreadable question, a
 * missing reader paragraph or a missing picture · 2 the CLI or a reply failed for some
 * label (the rest are written).
 *
 * The pure half is `blindReadLib.mjs`, tested by `blind-read.test.mjs`.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { cliReplyText, mapLimit, tokensOf } from '../../lib/claudeCli.mjs';
import { PLUGIN_ROOT } from '../../lib/config.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import {
  assembleQuestion,
  buildReadCall,
  parseBlindReadArgs,
  readmeReader,
  readingFile,
  readingPath,
  resolveQuestion,
} from './blindReadLib.mjs';

const QUESTIONS_DIR = join(PLUGIN_ROOT, 'tools', 'questions');
const CALL_TIMEOUT_MS = 300_000;
let costUsd = 0;
const tokens = { input: 0, output: 0 };

/** The question as the reader gets it: the caller's file as written, or the shipped one with its reader. */
async function readerQuestion(parsed, surface) {
  const { path, shipped } = resolveQuestion(parsed.question, { questionsDir: QUESTIONS_DIR });
  let body;
  try {
    body = readFileSync(path, 'utf8');
  } catch (err) {
    throw new HarnessError(`cannot read the question ${path} (${err.message})`);
  }
  if (!body.trim()) throw new HarnessError(`the question file ${path} is empty`);
  if (!shipped) return body.trim();

  const found = await resolveSurface({ surface });
  if (!found || found.surface.kind !== 'readme') {
    throw new HarnessError(
      `the readme question is read by the reader a README is written for, from its PRODUCT.md → „Who reads the README": run it with --surface <s>, a readme surface${found ? ` (${found.name} is a ${found.surface.kind} surface)` : ', inside a project with a design-harness.json'}`,
    );
  }
  const file = found.surface.records.product;
  try {
    return assembleQuestion({ body, readerText: readmeReader(readFileSync(file, 'utf8')), preset: found.surface.languagePreset });
  } catch (err) {
    throw new HarnessError(`surfaces.${found.name}.records.product (${file}): ${err.message}: the reader the readme question is read by`);
  }
}

/**
 * One blind call; a call that hits the timeout is taken once more. Under load a reading
 * has stalled past 300 s and finished in seconds when taken again.
 */
async function runClaude(call) {
  const first = await runClaudeOnce(call);
  if (!first.timedOut) return first;
  console.error(`blind-read: a reading timed out after ${CALL_TIMEOUT_MS / 1000} s — taking it once more`);
  return runClaudeOnce(call);
}

/** One blind call, started outside the repository so no CLAUDE.md is read in. */
function runClaudeOnce({ args, input }) {
  return new Promise((resolvePromise) => {
    let out = '';
    let err = '';
    let timedOut = false;
    const child = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'] });
    const timer = setTimeout(() => {
      timedOut = true;
      child.kill('SIGTERM');
    }, CALL_TIMEOUT_MS);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      resolvePromise({ error: `could not start the claude CLI (${e.message})` });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      try {
        const data = JSON.parse(out);
        costUsd += Number(data.total_cost_usd) || 0;
        const { input: sent, output: answered } = tokensOf(data);
        tokens.input += sent;
        tokens.output += answered;
        if (Array.isArray(data.permission_denials) && data.permission_denials.length > 0) {
          resolvePromise({ error: `the reader was refused a file (${JSON.stringify(data.permission_denials).slice(0, 200)})` });
          return;
        }
        resolvePromise({ data });
      } catch {
        if (timedOut) {
          resolvePromise({ timedOut, error: `timed out after ${CALL_TIMEOUT_MS / 1000} s, twice` });
          return;
        }
        resolvePromise({ error: `the CLI exited ${code} without a JSON result${err ? `: ${err.trim().slice(0, 200)}` : ''}` });
      }
    });
    child.stdin.end(input);
  });
}

async function main() {
  const { surface, rest } = takeSurfaceOption(process.argv.slice(2));
  const parsed = parseBlindReadArgs(rest);
  if (parsed.error) {
    console.error(`blind-read: ${parsed.error}`);
    return 1;
  }
  const question = await readerQuestion(parsed, surface);
  if (parsed.printQuestion) {
    console.log(question);
    return 0;
  }
  const missing = parsed.groups.flatMap((g) => g.pictures).filter((p) => !existsSync(p));
  if (missing.length > 0) {
    console.error(`blind-read: no such picture: ${missing.join(', ')}`);
    return 1;
  }

  const results = await mapLimit(parsed.groups, parsed.concurrency, async (group) => {
    const reply = await runClaude(buildReadCall({ model: parsed.model, question, pictures: group.pictures, effort: parsed.effort }));
    if (reply.error) return { group, error: reply.error };
    try {
      const answer = cliReplyText(reply.data);
      const path = readingPath(group, parsed.outDir);
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, readingFile(group, answer));
      return { group, path };
    } catch (err) {
      return { group, error: err.message };
    }
  });

  let failed = 0;
  for (const r of results) {
    if (r.error) {
      failed++;
      console.log(`${r.group.label}: FAILED — ${r.error}`);
    } else console.log(`${r.group.label}: ${r.path}`);
  }
  console.log(`${results.length} reading(s), ${failed} failed · $${costUsd.toFixed(2)} at API list prices · ${tokens.input} input and ${tokens.output} output tokens`);
  return failed > 0 ? 2 : 0;
}

runMain('blind-read', main);
