/**
 * Pure half of the `allow-playwright` hook (`hooks/allow-playwright.mjs`):
 * conservatively auto-approve playwright-cli inspection commands.
 *
 * Why this exists: Claude Code's Bash permission matcher splits compound commands
 * on &&, ||, ;, | BEFORE matching, and the splitter is not quote-aware. So a command
 * like  grep -inE "Pricing|Plans" ...  or  --raw eval "a.filter(x=>x.length<40&&...)"
 * gets shredded at the metacharacters that live INSIDE the quoted argument, producing
 * fragments that match no allow rule — so it prompts every time even though every real
 * sub-command (playwright-cli, grep, head, ...) is allow-listed.
 *
 * The hook receives the RAW, unsplit command string, blanks out quoted spans (so the
 * embedded metacharacters can't confuse anything), then verifies the remaining shell
 * skeleton is built ONLY from a safe set of commands. If so, it returns an "allow"
 * decision; otherwise it stays silent (exit 0, no output) and the command falls through
 * to the normal permission flow (rules, then a prompt). It NEVER denies anything.
 *
 * Conservative guarantees:
 *  - Only fires for commands that mention `playwright-cli`.
 *  - Every pipeline/sequence segment must be one of: cd, sleep, grep, sed, head, tail,
 *    cat, wc, cut, tr, nl, echo, true, ':', or a playwright-cli invocation.
 *  - `npx` is allowed only as the `npx [--no-install] playwright-cli ...` wrapper.
 *  - playwright-cli `goto`/`open` is allowed only to http(s)://localhost or 127.0.0.1.
 *    SECURITY NOTE: this host check is tidiness / defense-in-depth, NOT a hard boundary.
 *    `eval`/`--raw eval` execute arbitrary JS in the browser and can themselves navigate
 *    or fetch any URL (window.location, fetch). Real network containment would require
 *    rejecting eval (not viable for this inspection workflow) or an isolated browser
 *    profile/network. This hook only governs prompt noise for a class the project
 *    already trusts broadly (a `Bash(playwright-cli:*)` allow rule).
 *  - Output redirections (> >>) are allowed only to /dev/null or under /tmp.
 *  - No command/parameter/process substitution ($(...), `...`, <(...), >(...), $VAR).
 *  Anything outside this -> no decision -> normal prompt.
 */

// Read-only commands only. Deliberately excludes anything that can write a file via
// an argument (sort -o, uniq IN OUT, tee) or execute code (awk, xargs, find -exec).
// `sed` is included but in-place edits (-i) are rejected below.
const ALLOWED_HEADS = new Set([
  'cd', 'sleep', 'grep', 'sed', 'head', 'tail', 'cat',
  'wc', 'cut', 'tr', 'nl', 'echo', 'true', ':',
]);

/** The reason the hook gives with an "allow". */
export const ALLOW_REASON = 'playwright-cli inspection command (conservative auto-approve hook)';

// Reject argument shapes for otherwise-read-only helpers that can still mutate files.
function filterSegmentMutates(head, tokens) {
  if (head === 'sed') {
    // -i / --in-place / bundled short flags containing i (e.g. -ni, -i.bak)
    return tokens.some((t) => /^--in-place/.test(t) || /^-[A-Za-z]*i/.test(t));
  }
  return false;
}

// Replace every quoted span ('...' or "...") with a " Q " placeholder.
// Single quotes are literal in bash; double quotes honor backslash escapes.
export function stripQuotes(s) {
  let out = '';
  for (let i = 0; i < s.length;) {
    const c = s[i];
    if (c === "'" || c === '"') {
      const q = c;
      i++;
      while (i < s.length) {
        if (q === '"' && s[i] === '\\') { i += 2; continue; }
        if (s[i] === q) { i++; break; }
        i++;
      }
      out += ' Q ';
    } else {
      out += c;
      i++;
    }
  }
  return out;
}

function okPlaywrightSegment(tokens) {
  const i = tokens.indexOf('playwright-cli');
  if (i === -1) return false;
  // Anything before playwright-cli must be the npx wrapper.
  const pre = tokens.slice(0, i);
  if (pre.length > 0) {
    if (pre[0] !== 'npx') return false;
    for (const t of pre.slice(1)) {
      if (!/^(--no-install|--yes|-y)$/.test(t)) return false;
    }
  }
  // Find the verb (skip flags like --raw / --version).
  let j = i + 1;
  while (j < tokens.length && tokens[j].startsWith('-')) j++;
  const verb = tokens[j];
  if (verb === 'goto' || verb === 'open') {
    const url = tokens[j + 1] || '';
    if (!/^https?:\/\/(localhost|127\.0\.0\.1)([:/]|$)/.test(url)) return false;
  }
  return true;
}

/**
 * True when `cmd` is a playwright-cli inspection command the hook approves; false
 * means no decision (the normal permission flow runs).
 */
export function approves(cmd) {
  if (!cmd || typeof cmd !== 'string') return false;

  const skel = stripQuotes(cmd);

  // Only govern playwright-cli commands.
  if (!/\bplaywright-cli\b/.test(skel)) return false;

  // Reject any substitution / variable expansion outside quotes.
  if (/[`$]|<\(|>\(/.test(skel)) return false;

  // Validate + strip redirections; targets must be /dev/null or under /tmp.
  let work = skel.replace(/\d*>&\d*/g, ' '); // fd dups: 2>&1, >&2
  const REDIR = /(?:&|\d*)>>?\s*("?)([^\s"'|;&()]+)\1/g;
  const okTarget = (t) => /^\/dev\/null$/i.test(t) || t.startsWith('/tmp/');
  let m;
  while ((m = REDIR.exec(work)) !== null) {
    if (!okTarget(m[2])) return false;
  }
  work = work.replace(REDIR, ' ');

  // Drop subshell / grouping punctuation (safe now: substitutions already rejected).
  work = work.replace(/[(){}]/g, ' ');

  // Split into pipeline/sequence segments (safe: quoted spans are blanked).
  const segs = work.split(/\|\||&&|;|\n|\||&/).map((s) => s.trim()).filter(Boolean);
  if (segs.length === 0) return false;

  for (const seg of segs) {
    const tokens = seg.split(/\s+/).filter(Boolean);
    const head = tokens[0];
    if (head === 'playwright-cli' || head === 'npx') {
      if (!okPlaywrightSegment(tokens)) return false;
    } else if (!ALLOWED_HEADS.has(head)) {
      return false;
    } else if (filterSegmentMutates(head, tokens)) {
      return false;
    }
  }
  return true;
}

/** The hook's stdout for an approval. */
export function allowOutput(reason = ALLOW_REASON) {
  return JSON.stringify({
    hookSpecificOutput: {
      hookEventName: 'PreToolUse',
      permissionDecision: 'allow',
      permissionDecisionReason: reason,
    },
  });
}
