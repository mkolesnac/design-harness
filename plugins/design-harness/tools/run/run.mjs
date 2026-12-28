#!/usr/bin/env node
/**
 * run — saves a creation's work as it goes, so a later session can go on with it, and merges
 * any run's branch.
 *
 *   design-harness run start --command create-site|create-app|create-readme
 *       --scratch <the session's scratchpad>
 *       [--surface <s>] [--words "<the owner's words>" | --words-file <file>] [--replace <id>]
 *       starts a creation's record and makes its folder in the scratchpad, which it prints;
 *       --replace throws that run away first (as `discard`) and prints its answers
 *   design-harness run start --command setup|homepage|page|app|new-look|screens|readme --part-of <id>
 *       --scratch <the session's scratchpad> [--surface <s>] [--scope <page>] [--words … ] [--replace <id>]
 *       the same for one job of the creation <id>: it is listed only with that run's id, and
 *       goes when that run is finished or thrown away
 *   design-harness run save [--step "<step>"] [--entered-tree] [--goes-on] [--id <id>]
 *       saves the run's folder; with --step, records the step as finished, once run.md in
 *       that folder has a section headed with the step's name; --entered-tree says that
 *       the worktree this runs in was made by the run; --goes-on, with the report's step, says
 *       that work follows it, so the computer is kept awake until the next step is saved
 *   design-harness run list [--command <c>] [--all] [--part-of <id>]
 *       the unfinished creations, the last saved first (--all: the reported ones too): each
 *       one's request, finished steps, answers and branch; with --part-of, that one's jobs
 *   design-harness run resume <id> --scratch <the session's scratchpad> [--take-over]
 *       puts the run's folder into this session's scratchpad, its worktree back to what
 *       the last finished step left, stops a server still running from that worktree,
 *       points the folder's paths into another version of the plugin at the one running
 *       now (but in run.md), and prints what the run holds
 *   design-harness run pause [<id>]
 *       the owner stopped the work: the computer may go to sleep again; the run stays saved
 *   design-harness run finish [<id>]
 *       the run is over: its record goes, and its parts' records with it; its branch stays
 *   design-harness run discard <id>
 *       throws the run away, with the worktree and the branch it made and any server still
 *       running from it, and its parts with theirs
 *   design-harness run merge
 *       run in a run's worktree, whether the run is a saved one or not: merges its branch into the branch the main tree has checked
 *       out, a fast-forward where that branch has not moved since, else one merge commit; a
 *       file the main tree holds changed or new that is already what the branch makes of it
 *       (the settings file a run wrote there and committed in its worktree) is put aside
 *       first. It merges nothing where the worktree holds uncommitted edits, the main tree is
 *       on no branch or holds other changes to a file the branch changes, or the merge
 *       conflicts (undone): it says why, and the branch stays. A run whose branch it merged
 *       keeps its record until `finish`, its branch is gone, or two weeks pass (`list`
 *       drops a reported run whose branch the owner merged, where the run merged none)
 *
 * While a creation works, a Mac is kept from going to sleep by itself (`awake.mjs`): from `start` or
 * `resume` until its report is saved (without `--goes-on`), `pause`, `finish`, `discard`, or the end
 * of the Claude session.
 * `start` and `resume` say in a line whether it is.
 *
 * The record is <main tree>/.design-harness/runs/<id>/ (`runStore.mjs`). The session is
 * read from the environment Claude Code gives a command. The owner's answers are saved by
 * the keep-run hook as they are given; one that may hold a password or a key never is.
 *
 * Exit 0 done · 1 bad arguments, or a step run.md does not hold · 2 no such run · 3 the run
 * is open in another Claude window · 4 nothing was merged (`merge`), the reason printed.
 *
 * Tested by `run.test.mjs`, `awake.test.mjs`, `runTree.test.mjs`, `runTreeKept.test.mjs`, `runServer.test.mjs` and
 * `runMerge.test.mjs`.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

import { runMain } from '../../lib/browser/surface.mjs';
import { projectContext } from '../../lib/projectRoot.mjs';
import { excludeRunFolders } from '../../lib/setup.mjs';
import { NOTES_FILE, formatRun, parseArgs } from './runLib.mjs';
import { comparedFrom, discardRun, finishRun, listRuns, mergeBranch, pauseRun, resumeRun, saveRun, sessionOf, startRun } from './runStore.mjs';

const USAGE = 'usage: design-harness run start|save|list|resume|pause|finish|discard|merge … (--help)';
const CHANGED_SHOWN = 40;

const answerLines = (answers) => answers.flatMap((a) => [`- ${a.question}`, `  → ${a.answer}${a.note ? ` (${a.note})` : ''}`]);

function printResumed({ run, aside, commits, treeNote, stopped, changed, repointed, answers, earlier, awake }) {
  const lines = [
    `run: ${run.id}`,
    `command: ${run.command}`,
    `surface: ${run.surface ?? '(none)'}`,
    `scope: ${run.scope ?? '(none)'}`,
    ...(run.partOf ? [`part of: ${run.partOf}`] : []),
    `request: ${run.words || '(none)'}`,
    `folder: ${run.folder}`,
    `notes: ${join(run.folder, NOTES_FILE)}`,
    `started from: ${run.base ?? '(no commit)'}`,
    `finished steps: ${run.steps.length ? run.steps.map((s) => s.name).join('; ') : 'none'}`,
    `worktree: ${run.tree ? `${run.tree.path} (branch ${run.tree.branch}${run.tree.own ? '' : ', not the run\'s own'})` : 'none'}`,
  ];
  if (treeNote) lines.push(`worktree note: ${treeNote}`);
  for (const s of stopped) lines.push(`stopped the server the earlier session left running: ${s.at}`);
  if (commits.length) lines.push('commits made after the last finished step:', ...commits.map((c) => `- ${c}`));
  if (aside) lines.push(`edits of the interrupted step, put aside: ${aside}`);
  if (repointed.length) lines.push(`pointed from another version of the plugin to the one running now: ${repointed.join(', ')}`);
  lines.push(`files changed in the project since the run started: ${changed.length}`);
  lines.push(...changed.slice(0, CHANGED_SHOWN).map((f) => `- ${f}`));
  if (changed.length > CHANGED_SHOWN) lines.push(`- … ${changed.length - CHANGED_SHOWN} more (git diff --name-only ${comparedFrom(run)}...HEAD in the main tree)`);
  if (earlier.length) lines.push('answers of the run this one replaced:', ...answerLines(earlier));
  lines.push(`the owner's answers: ${answers.length || 'none'}`, ...answerLines(answers));
  if (awake) lines.push(awake);
  console.log(lines.join('\n'));
}

function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (opts.error) {
    console.error(`run: ${opts.error}\n${USAGE}`);
    return 1;
  }
  const ctx = projectContext();
  const me = sessionOf();
  if (opts.verb === 'start') {
    const words = opts['words-file'] ? readFileSync(opts['words-file'], 'utf8').trim() : opts.words;
    excludeRunFolders(ctx.projectRoot);
    const { run, earlier, awake } = startRun(ctx, { ...opts, words }, me);
    console.log([`run: ${run.id}`, `folder: ${run.folder}`, `notes: ${join(run.folder, NOTES_FILE)}`, ...(awake ? [awake] : [])].join('\n'));
    if (earlier.length) console.log(['answers of the run this one replaced:', ...answerLines(earlier)].join('\n'));
  } else if (opts.verb === 'save') {
    const { run, copied } = saveRun(ctx, { id: opts.id, step: opts.step, enteredTree: opts['entered-tree'], goesOn: opts['goes-on'] }, me);
    console.log(`saved ${run.id}${opts.step ? ` after „${opts.step}"` : ''} (${copied} file${copied === 1 ? '' : 's'} new or changed)`);
  } else if (opts.verb === 'list') {
    const rows = listRuns(ctx, opts, me);
    console.log(rows.length ? rows.map(({ run, ...rest }) => formatRun(run, { ...rest, now: Date.now() })).join('\n') : 'no unfinished run');
  } else if (opts.verb === 'resume') {
    printResumed(resumeRun(ctx, { id: opts.id, scratch: opts.scratch, takeOver: opts['take-over'] }, me));
  } else if (opts.verb === 'pause') {
    const run = pauseRun(ctx, opts, me);
    console.log(`run ${run.partOf ?? run.id} is paused and stays saved: this computer may go to sleep again`);
  } else if (opts.verb === 'merge') {
    const { branch, target, how, head, setAside } = mergeBranch(ctx);
    if (how === 'already merged') console.log(`${branch} is merged into ${target} already: nothing to do`);
    else console.log(`merged ${branch} into ${target} (${how}): ${target} is now at ${head}`);
    for (const p of setAside) console.log(`put aside in the main tree, being what the branch makes of it: ${p}`);
  } else if (opts.verb === 'finish') {
    const { run, aside } = finishRun(ctx, opts, me);
    console.log(`run ${run.id} is over: its record is removed${run.tree?.branch ? `, the branch ${run.tree.branch} stays` : ''}`);
    if (aside) console.log(`edits put aside when it was resumed stay under ${aside}`);
  } else {
    const { run, removed } = discardRun(ctx, opts.id, me);
    console.log(`run ${run.id} is thrown away${removed.length ? `: removed ${removed.join(', ')}` : ''}`);
  }
  return 0;
}

runMain('run', main);
