#!/usr/bin/env node
/**
 * evaluate-copy — an independent reading of a page's words, sentence by sentence, by a
 * blind Claude reader: each sentence goes to its own `claude -p` call that sees only the
 * brief, the rest of its section as context and the sentence — no tools, no settings, no
 * CLAUDE.md, no memory of the run or of the writer — never beside alternative wordings,
 * so it is never a pick of the best of a set.
 *
 * What it judges by is read from the profile at run time. `--for <mode>` picks a mode of
 * `copy.modes` (default `site`):
 *   - `site` — the marketing site's copy, judged as a native copywriter would: the reader
 *     is the `copy.modes.site.readerSection` section of `surfaces.<s>.records.product`, the
 *     voice its `voiceSection` section, and what the product is the profile key
 *     `copy.modes.site.contextFrom` names (`product.oneParagraph`);
 *   - any other mode (`copy.modes.<mode>`: `rulesFile`, `rulesSection`, `context`) — a text
 *     of that kind, judged as a native writer of it would, by the `rulesSection` section of
 *     its `rulesFile`, a construction carried over from English — and in a language other
 *     than the product's, from the product's language too — failing, and the product's
 *     quoted on-screen labels left unjudged.
 * The language is the profile's `language` unless `--lang` names another; the model is
 * `copy.model` and the request cap `copy.maxRequests`.
 *
 * Calibration. The evaluator has no calibration of its own for a language: it is
 * uncalibrated for a language until `<copy.examplesDir>/<lang>.md` holds real native
 * headings and leads and a run has compared its verdicts on them (a native line should
 * not fail). A run in a language without that file says so.
 *
 * Usage:
 *   design-harness evaluate-copy [--lang en] [--for site|<mode>] [--model <id>] [--runs 3] \
 *     [--effort high] [--max-requests 150] [--out result.json] [--concurrency 4] \
 *     [--surface NAME] copy.txt                                # or - to read stdin
 *   design-harness evaluate-copy [--for <mode>] [--lang …] --print-brief   # the brief, nothing sent
 *
 * The copy file: `# Label` opens a section; `> …` is its message note (what the visitor
 * should take away — printed beside the back-translations for the caller to compare,
 * never sent to the model); every other non-empty line is one string of copy (a heading,
 * a lead), cut into sentences here (the language preset adds its abbreviations).
 *
 * Each sentence is judged once; a sentence that first run flags (a FAIL or an edit) is
 * judged again until it has `--runs` runs in all (default 3), each its own call, and the
 * majority decides. Each run answers two questions apart. Does it read as carried over
 * from another language — a foreign construction in the language's words? A majority of
 * yes FAILS the sentence. And how would a native writer write it? A sentence most runs
 * would change is marked `edit`, naming the words. Every distinct rewrite is printed with
 * its count: rewrites that converge mark a real defect, rewrites that point opposite ways
 * a call the reader is unsure of. Per sentence: FAIL / edit / pass, a literal English
 * back-translation, and for a FAIL or an edit what gives it away and each rewrite with its
 * back-translation. `--out` also writes the JSON. Needs the `claude` CLI on the PATH,
 * signed in.
 *
 * Spend. Before sending anything the run counts its worst case — every sentence flagged,
 * every run sent — and stops with exit 1 when that exceeds the cap, printing the count,
 * so a large batch is a decision. At the end it prints its calls and what the CLI
 * reports they would cost at API list prices (on a subscription they draw on the plan
 * instead). A call takes about ten seconds; a page's copy, a few minutes.
 *
 * Exit codes: 0 every sentence passes · 1 bad arguments, no or an invalid profile, an
 * unreadable file or a missing section · 2 the CLI or a reply failed for some sentence
 * (the rest are still printed) · 3 at least one sentence fails (an `edit` alone exits 0).
 *
 * The pure half is `evaluateCopyLib.mjs`, tested by `evaluate-copy.test.mjs`.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { cliReplyText, mapLimit } from '../../lib/claudeCli.mjs';
import { loadPreset, presetNames } from '../../lib/config.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { markdownSection } from '../../lib/markdown.mjs';
import {
  aggregateRuns,
  buildSentenceCall,
  copyBrief,
  formatCopyReport,
  languageName,
  modeBrief,
  needsMoreRuns,
  parseCopyArgs,
  parseCopyFile,
  parseSentenceVerdict,
  profileValue,
  requestPlan,
  sentenceJobs,
} from './evaluateCopyLib.mjs';

const CALL_TIMEOUT_MS = 180_000;
let calls = 0;
let costUsd = 0;

/** One blind call, started outside the repository so no CLAUDE.md is read in. */
function runClaude({ args, input }) {
  return new Promise((resolve) => {
    let out = '';
    let err = '';
    const child = spawn('claude', args, { cwd: tmpdir(), stdio: ['pipe', 'pipe', 'pipe'] });
    const timer = setTimeout(() => child.kill('SIGTERM'), CALL_TIMEOUT_MS);
    child.stdout.on('data', (d) => (out += d));
    child.stderr.on('data', (d) => (err += d));
    child.on('error', (e) => {
      clearTimeout(timer);
      resolve({ error: `could not start the claude CLI (${e.message})` });
    });
    child.on('close', (code) => {
      clearTimeout(timer);
      calls++;
      try {
        const data = JSON.parse(out);
        costUsd += Number(data.total_cost_usd) || 0;
        resolve({ data });
      } catch {
        resolve({ error: `the CLI exited ${code} without a JSON result${err ? `: ${err.trim().slice(0, 200)}` : ''}` });
      }
    });
    child.stdin.end(input);
  });
}

function readSection(file, heading, key) {
  let text;
  try {
    text = readFileSync(file, 'utf8');
  } catch (err) {
    throw new HarnessError(`${key}: cannot read ${file} (${err.message})`);
  }
  try {
    return markdownSection(text, heading);
  } catch {
    throw new HarnessError(`${key}: ${file} has no "${heading}" section`);
  }
}

/** The brief of the mode the run judges, from the profile. */
function briefFor(mode, config, surface, language) {
  const modeConfig = config.copy.modes[mode];
  if (mode === 'site') {
    const product = surface.surface.records.product;
    const at = `surfaces.${surface.name}.records.product`;
    const context = profileValue(config, modeConfig.contextFrom);
    if (typeof context !== 'string' || !context.trim()) {
      throw new HarnessError(`copy.modes.site.contextFrom: "${modeConfig.contextFrom}" is not a text key of the profile`);
    }
    return copyBrief({
      language,
      audience: readSection(product, modeConfig.readerSection, at),
      voice: readSection(product, modeConfig.voiceSection, at),
      context: context.trim(),
    });
  }
  return modeBrief({
    language,
    rules: readSection(modeConfig.rulesFile, modeConfig.rulesSection, `copy.modes.${mode}.rulesFile`),
    context: modeConfig.context,
    productName: config.product.name,
    productLanguage: config.languagePreset.name,
  });
}

async function main() {
  const { surface: surfaceName, rest } = takeSurfaceOption(process.argv.slice(2));
  const surface = await resolveSurface({ surface: surfaceName });
  if (!surface) {
    throw new HarnessError(
      'evaluate-copy judges by the profile (the reader, the voice, the product): run it inside a project with a design-harness.json',
    );
  }
  const { config } = surface;
  const modes = Object.entries(config.copy.modes)
    .filter(([, v]) => v)
    .map(([k]) => k);
  const parsed = parseCopyArgs(rest, { lang: config.language, model: config.copy.model, maxRequests: config.copy.maxRequests, modes });
  if (parsed.error) {
    console.error(`evaluate-copy: ${parsed.error}`);
    return 1;
  }
  const preset = presetNames('languages').includes(parsed.lang) ? await loadPreset('languages', parsed.lang) : null;
  const language = preset ? preset.name : languageName(parsed.lang);
  const brief = briefFor(parsed.mode, config, surface, language);
  if (parsed.printBrief) {
    console.log(brief);
    return 0;
  }

  let jobs;
  try {
    const copy = readFileSync(parsed.file === '-' ? 0 : parsed.file, 'utf8');
    jobs = sentenceJobs(parseCopyFile(copy), preset?.abbreviations ?? []);
  } catch (err) {
    console.error(`evaluate-copy: ${err.message}`);
    return 1;
  }
  if (jobs.length === 0) {
    console.error('evaluate-copy: the copy file holds no sentence');
    return 1;
  }
  const examples = join(config.copy.examplesDir, `${parsed.lang}.md`);
  if (!existsSync(examples)) {
    console.error(`evaluate-copy: note — no copy examples for "${parsed.lang}" (${examples}): the evaluator is uncalibrated for this language.`);
  }
  const plan = requestPlan(jobs.length, parsed.runs);
  if (plan.worstCase > parsed.maxRequests) {
    console.error(
      `evaluate-copy: ${jobs.length} sentences × up to ${parsed.runs} runs could send ${plan.worstCase} requests, over the cap of ${parsed.maxRequests}.\n` +
        'Send only the lines that ship (a runner-up only when the line before it fails), split the file, or pass --max-requests deliberately.',
    );
    return 1;
  }

  async function judge(job) {
    const reply = await runClaude(buildSentenceCall({ model: parsed.model, brief, job, effort: parsed.effort }));
    if (reply.error) return { error: reply.error };
    try {
      return { result: parseSentenceVerdict(cliReplyText(reply.data), job.sentence) };
    } catch (err) {
      return { error: `the reply was not the expected JSON (${err.message})` };
    }
  }

  // One run per sentence; a sentence that run flags gets the rest of its runs, and the runs
  // of one sentence are folded after.
  const first = await mapLimit(jobs, parsed.concurrency, (job) => judge(job));
  const more = jobs.flatMap((job, index) =>
    needsMoreRuns(first[index]) ? Array.from({ length: parsed.runs - 1 }, () => ({ job, index })) : [],
  );
  const moreAnswers = await mapLimit(more, parsed.concurrency, (call) => judge(call.job));
  const results = jobs.map((job, index) =>
    aggregateRuns(job, [first[index], ...moreAnswers.filter((_, i) => more[i].index === index)]),
  );
  const effortLabel = parsed.effort ?? 'CLI default';
  if (parsed.out) {
    writeFileSync(
      parsed.out,
      JSON.stringify(
        { lang: parsed.lang, mode: parsed.mode, model: parsed.model, effort: effortLabel, runs: parsed.runs, usage: { calls, costUsd }, results },
        null,
        2,
      ),
    );
  }
  console.log(formatCopyReport(results));
  console.log(`\nSpent: ${calls} calls · $${costUsd.toFixed(2)} at API list prices · ${parsed.model}, effort ${effortLabel}`);

  if (results.some((r) => r.error)) return 2;
  if (results.some((r) => r.fails)) return 3;
  return 0;
}

runMain('evaluate-copy', main);
