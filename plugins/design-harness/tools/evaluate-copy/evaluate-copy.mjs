#!/usr/bin/env node
/**
 * evaluate-copy — an independent reading of a page's words, sentence by sentence, by a
 * blind Claude reader: each sentence goes to its own `claude -p` call that sees only the
 * brief, the rest of its section as context and the sentence — no tools, no settings, no
 * CLAUDE.md, no memory of the run or of the writer — never beside alternative wordings,
 * so it is never a pick of the best of a set.
 *
 * What it judges by is read from the surface's records at run time (`--surface`, else the
 * first `site` surface):
 *   - the site's copy (the default) — judged as a native copywriter would: the reader is
 *     the `defaults.copy.readerSection` section (`## Users`) of the surface's `PRODUCT.md`,
 *     the voice its `defaults.copy.voiceSection` section (`### Voice`), and what the
 *     product is the product facts → „In one paragraph" (`surfaces.<s>.records.facts`), or
 *     `--context` in its place;
 *   - any other kind of text (`--rules-file <path>`, with `--context <what the text is>`)
 *     — judged as a native writer of it would, by the rules the file holds (its
 *     `--rules-section <heading>`, else the whole file): a construction carried over from
 *     English — and in a language other than the product's, from the product's language
 *     too — failing, and the product's quoted on-screen labels and its name (the product
 *     facts' title) left unjudged;
 *   - a screen's labels (`--labels`, with `--rules-file` and `--context` as for another
 *     kind of text) — buttons, field labels, column headings, tabs, menu entries, status
 *     tags, a screen's title — read as a set: each section of the copy file is one screen,
 *     each line one label, never cut into sentences, and all of a screen's labels go to
 *     one call, judged as a native interface writer would. A label read alone reads as a
 *     sentence missing its verb; read with its screen it is judged as a label, and a clash
 *     with another label of the screen (one thing named two ways, two forms of address)
 *     comes back as an `edit` naming it, never a FAIL.
 * The language is the surface's (`surfaces.<s>.language`) unless `--lang` names another;
 * the model is `defaults.copy.model` and the request cap `defaults.copy.maxRequests`.
 *
 * Calibration. The evaluator has no calibration of its own for a language: it is
 * uncalibrated for a language until `<surfaces.<s>.records.copyExamples>/<lang>.md` holds
 * real native headings and leads and a run has compared its verdicts on them (a native
 * line should not fail); for a screen's labels (`--labels`), until
 * `<…copyExamples>/interface/<lang>.md` holds real native labels. A run in a language
 * without the file it is calibrated by says so.
 *
 * Usage:
 *   design-harness evaluate-copy [--lang en] [--context "<text>"] [--model <id>] [--runs 3] \
 *     [--effort high] [--max-requests 150] [--out result.json] [--concurrency 24] \
 *     [--surface NAME] copy.txt                                # or - to read stdin
 *   design-harness evaluate-copy … --out a.json --out b.json a.txt b.txt   # several files, judged together
 *   design-harness evaluate-copy --context "<what the text is>" --rules-file <path> \
 *     [--rules-section "<heading>"] [--lang …] … copy.txt      # another kind of text
 *   design-harness evaluate-copy --labels --context "<the screen, and who uses it>" \
 *     --rules-file <path> [--rules-section "<heading>"] [--lang …] … labels.txt   # a screen's labels
 *   design-harness evaluate-copy [--labels] [--rules-file … --context …] [--lang …] --print-brief   # the brief, nothing sent
 *
 * The copy file: `# Label` opens a section; `> …` is its message note (what the visitor
 * should take away — printed beside the back-translations for the caller to compare,
 * never sent to the model); `~ …` is a line that stays as it is, given to the reader as
 * context and never judged (a screen's unchanged labels beside its new ones); every other
 * non-empty line is one string of copy (a heading, a lead), cut into sentences here (the
 * language preset adds its abbreviations), or under `--labels` one label.
 *
 * Each sentence is judged once; a sentence that first run flags (a FAIL or an edit) is
 * judged again until it has `--runs` runs in all (default 3), each its own call, and the
 * majority decides. Under `--labels` the screen is the call: a screen whose first run
 * flags any label is read again until it has `--runs` runs, and each label's majority
 * decides it. Each run answers three questions apart. Does it read as carried over
 * from another language — a foreign construction in the language's words? Does it read as
 * written by a language model — a pattern such writing leans on, named in its words? A
 * majority of yes to either, each question counted on its own, FAILS the sentence. And how
 * would a native writer write it? A sentence most runs would change is marked `edit`,
 * naming the words. The patterns are the reader's: no writer is handed them or told to
 * sound human, and a line is reworded for them only where a FAIL names one. Every distinct
 * rewrite is printed with its count: rewrites that converge mark a real defect, rewrites
 * that point opposite ways a call the reader is unsure of. Per sentence: FAIL / edit /
 * pass, a literal English back-translation, and for a FAIL or an edit what gives it away
 * and each rewrite with its back-translation. `--out` also writes the JSON. Needs the `claude` CLI on the PATH,
 * signed in.
 *
 * Several copy files one agent holds (a site's pages) go in one command, since an agent's
 * separate commands may wait for one another: every file's calls share one pool,
 * `--concurrency` of them open at once. Each file keeps its own report, its own cap and its
 * own `--out`, given once per file in the files' order; a file that cannot be read or
 * passes the cap stops the command before anything is sent.
 *
 * Spend. Before sending anything the run counts each copy file's worst case — every sentence (or
 * screen) flagged, every run sent — and stops with exit 1 when that exceeds the cap, printing the count,
 * so a large file is a decision. At the end it prints its calls and what the CLI
 * reports they would cost at API list prices (on a subscription they draw on the plan
 * instead). A call takes about ten seconds; a page's copy, well under a minute.
 *
 * Exit codes: 0 every sentence passes · 1 bad arguments, no or an invalid settings file,
 * an unreadable file, a missing section or a file over the cap · 2 the CLI or a reply failed for some sentence
 * (the rest are still printed) · 3 at least one sentence fails (an `edit` alone exits 0).
 *
 * The pure half is `evaluateCopyLib.mjs`, tested by `evaluate-copy.test.mjs`.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

import { resolveSurface, runMain, takeSurfaceOption } from '../../lib/browser/surface.mjs';
import { cliReplyText, mapLimit } from '../../lib/claudeCli.mjs';
import { loadPreset, presetNames } from '../../lib/config.mjs';
import { HarnessError } from '../../lib/errors.mjs';
import { markdownSection } from '../../lib/markdown.mjs';
import { recordValues } from '../../lib/records.mjs';
import {
  aggregateRuns,
  buildLabelsCall,
  buildSentenceCall,
  copyBrief,
  formatCopyReport,
  labelSets,
  labelsBrief,
  languageName,
  modeBrief,
  needsMoreRuns,
  parseCopyArgs,
  parseCopyFile,
  parseLabelsVerdict,
  parseSentenceVerdict,
  requestPlan,
  sentenceJobs,
  setNeedsMoreRuns,
  callUsage,
  dearCalls,
} from './evaluateCopyLib.mjs';

const CALL_TIMEOUT_MS = 180_000;

/** One blind call, started outside the repository so no CLAUDE.md is read in, counted in `spent`, its copy file's tally, with what it cost and was sent (`spent.perCall`). */
function runClaude({ args, input }, spent, what) {
  const started = Date.now();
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
      spent.calls++;
      try {
        const data = JSON.parse(out);
        spent.costUsd += Number(data.total_cost_usd) || 0;
        spent.perCall.push(callUsage(data, Date.now() - started, what));
        resolve({ data });
      } catch {
        resolve({ error: `the CLI exited ${code} without a JSON result${err ? `: ${err.trim().slice(0, 200)}` : ''}` });
      }
    });
    child.stdin.end(input);
  });
}

function readText(file, key) {
  try {
    return readFileSync(file, 'utf8');
  } catch (err) {
    throw new HarnessError(`${key}: cannot read ${file} (${err.message})`);
  }
}

function readSection(file, heading, key) {
  const text = readText(file, key);
  try {
    return markdownSection(text, heading);
  } catch {
    throw new HarnessError(`${key}: ${file} has no "${heading}" section`);
  }
}

/** The brief the run judges by: the site's, from the surface's records, or the rules file's (another text, a screen's labels). */
function briefFor(parsed, found, language) {
  const { config, surface, name } = found;
  const facts = recordValues(surface.records);
  if (parsed.mode === 'rules' || parsed.mode === 'labels') {
    const file = resolve(parsed.rulesFile);
    const rules = parsed.rulesSection ? readSection(file, parsed.rulesSection, '--rules-file') : readText(file, '--rules-file').trim();
    if (!rules) throw new HarnessError(`--rules-file: ${file} holds no rules`);
    return (parsed.mode === 'labels' ? labelsBrief : modeBrief)({
      language,
      rules,
      context: parsed.context,
      productName: facts.productName,
      productLanguage: surface.languagePreset.name,
    });
  }
  const product = surface.records.product;
  const at = `surfaces.${name}.records.product`;
  const context = parsed.context ?? facts.oneParagraph;
  if (!context) {
    throw new HarnessError(
      `surfaces.${name}.records.facts: ${surface.records.facts} has no "${config.defaults.facts.paragraphSection}" section to say what the product is; write it, or pass --context`,
    );
  }
  return copyBrief({
    language,
    audience: readSection(product, config.defaults.copy.readerSection, at),
    voice: readSection(product, config.defaults.copy.voiceSection, at),
    context,
  });
}

async function main() {
  const { surface: surfaceName, rest } = takeSurfaceOption(process.argv.slice(2));
  const found = await resolveSurface({ surface: surfaceName });
  if (!found) {
    throw new HarnessError(
      "evaluate-copy judges by the surface's records (the reader, the voice, the product): run it inside a project with a design-harness.json",
    );
  }
  const { config, surface } = found;
  const parsed = parseCopyArgs(rest, { lang: surface.language, model: config.defaults.copy.model, maxRequests: config.defaults.copy.maxRequests });
  if (parsed.error) {
    console.error(`evaluate-copy: ${parsed.error}`);
    return 1;
  }
  const preset = presetNames('languages').includes(parsed.lang) ? await loadPreset('languages', parsed.lang) : null;
  const language = preset ? preset.name : languageName(parsed.lang);
  const brief = briefFor(parsed, found, language);
  if (parsed.printBrief) {
    console.log(brief);
    return 0;
  }

  const labels = parsed.mode === 'labels';
  const several = parsed.files.length > 1;
  // Every file is read and counted before anything is sent.
  const texts = [];
  for (const file of parsed.files) {
    const where = several ? `${file}: ` : '';
    let units;
    try {
      const sections = parseCopyFile(readFileSync(file === '-' ? 0 : file, 'utf8'));
      units = labels ? labelSets(sections) : sentenceJobs(sections, preset?.abbreviations ?? []);
    } catch (err) {
      console.error(`evaluate-copy: ${err.message}`);
      return 1;
    }
    if (units.length === 0) {
      console.error(`evaluate-copy: ${where}the copy file holds no ${labels ? 'label to judge' : 'sentence'}`);
      return 1;
    }
    const spent = { calls: 0, costUsd: 0, perCall: [] };
    texts.push({ file, where, spent, asked: units.map((unit) => ({ unit, spent, runs: [] })) });
  }
  const examples = labels
    ? join(surface.records.copyExamples, 'interface', `${parsed.lang}.md`)
    : join(surface.records.copyExamples, `${parsed.lang}.md`);
  if (!existsSync(examples)) {
    console.error(
      `evaluate-copy: note — no ${labels ? 'interface examples' : 'copy examples'} for "${parsed.lang}" (${examples}): the evaluator is uncalibrated for this language${labels ? "'s labels" : ''}.`,
    );
  }
  for (const { where, asked } of texts) {
    const plan = requestPlan(asked.length, parsed.runs);
    if (plan.worstCase > parsed.maxRequests) {
      console.error(
        `evaluate-copy: ${where}${asked.length} ${labels ? 'screens' : 'sentences'} × up to ${parsed.runs} runs could send ${plan.worstCase} requests, over the cap of ${parsed.maxRequests}.\n` +
          'Send only the lines that ship (a runner-up only when the line before it fails), split the file, or pass --max-requests deliberately.',
      );
      return 1;
    }
  }

  async function judge(job, spent) {
    const reply = await runClaude(buildSentenceCall({ model: parsed.model, brief, job, effort: parsed.effort }), spent, job.sentence);
    if (reply.error) return { error: reply.error };
    try {
      return { result: parseSentenceVerdict(cliReplyText(reply.data), job.sentence) };
    } catch (err) {
      return { error: `the reply was not the expected JSON (${err.message})` };
    }
  }

  async function judgeSet(set, spent) {
    const reply = await runClaude(buildLabelsCall({ model: parsed.model, brief, set, effort: parsed.effort }), spent, set.labels.map((l) => (typeof l === 'string' ? l : l.text)).join(' | '));
    if (reply.error) return { error: reply.error };
    try {
      return { result: parseLabelsVerdict(cliReplyText(reply.data), set.labels) };
    } catch (err) {
      return { error: `the reply was not the expected JSON (${err.message})` };
    }
  }

  // One run per sentence (per screen, under --labels) of every file, in one pool; one that
  // run flags gets the rest of its runs, and the runs of one sentence (of one label) are
  // folded after.
  const judgeOne = labels ? judgeSet : judge;
  const flagged = labels ? setNeedsMoreRuns : needsMoreRuns;
  const ask = async (entry) => {
    entry.runs.push(await judgeOne(entry.unit, entry.spent));
  };
  const first = texts.flatMap((text) => text.asked);
  await mapLimit(first, parsed.concurrency, ask);
  const more = first.filter((entry) => flagged(entry.runs[0])).flatMap((entry) => Array.from({ length: parsed.runs - 1 }, () => entry));
  await mapLimit(more, parsed.concurrency, ask);

  const effortLabel = parsed.effort ?? 'CLI default';
  const all = [];
  texts.forEach(({ file, asked, spent }, index) => {
    const results = asked.flatMap(({ unit, runs }) =>
      labels
        ? unit.jobs.map((job, at) => aggregateRuns(job, runs.map((run) => (run.result ? { result: run.result[at] } : run))))
        : [aggregateRuns(unit, runs)],
    );
    all.push(...results);
    if (parsed.outs[index]) {
      writeFileSync(
        parsed.outs[index],
        JSON.stringify(
          { lang: parsed.lang, mode: parsed.mode, model: parsed.model, effort: effortLabel, runs: parsed.runs, usage: spent, results },
          null,
          2,
        ),
      );
    }
    if (several) console.log(`${index > 0 ? '\n' : ''}=== ${file}`);
    console.log(formatCopyReport(results, labels ? 'labels' : 'sentences'));
    console.log(`\nSpent: ${spent.calls} calls · $${spent.costUsd.toFixed(2)} at API list prices · ${parsed.model}, effort ${effortLabel}`);
    for (const c of dearCalls(spent.perCall)) {
      console.log(
        `Dear call: $${c.costUsd.toFixed(2)}, ${c.timesMedian}× the median · ${c.turns} turn(s) · ${c.inputTokens} in, ${c.cacheWriteTokens} cache write, ${c.cacheReadTokens} cache read, ${c.outputTokens} out · ${Math.round(c.ms / 1000)} s · ${String(c.what).slice(0, 80)}`,
      );
    }
  });

  if (all.some((r) => r.error)) return 2;
  if (all.some((r) => r.fails)) return 3;
  return 0;
}

runMain('evaluate-copy', main);
