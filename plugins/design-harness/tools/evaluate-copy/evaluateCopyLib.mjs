/**
 * The pure half of `evaluate-copy`: reading its arguments and the copy file,
 * cutting the copy into sentences, or into a screen's set of labels (`--labels`), the
 * brief (for the site, built round the reader and the voice cut from the surface's
 * PRODUCT.md and the product's paragraph, or `--context`; for any other text and for a
 * screen's labels, round `--context` and the rules `--rules-file` holds, or its
 * `--rules-section`), the request per sentence or per screen, and the reading and
 * printing of the model's replies. No process spawning and no file reads here;
 * the CLI does both. Tested by `evaluate-copy.test.mjs`.
 *
 * `cliReplyText` and `mapLimit` live in `lib/claudeCli.mjs` (shared with
 * `blind-read`); `markdownSection` in `lib/markdown.mjs`.
 */

/**
 * A flagged sentence is judged this many times in all, each in its own request. Whether it
 * reads as carried over from English, or as written by a language model, is steady between
 * runs, the rewrite is not: a sentence fails on a majority of runs, and rewrites that point different ways mark a call the
 * evaluator itself is unsure of. Every sentence gets one run first; only one that run flags
 * (a FAIL or an edit) gets the rest (`needsMoreRuns`) — most sentences pass on the first,
 * and three runs of every sentence would make most of the evaluator's spend.
 */
export const DEFAULT_RUNS = 3;

/** The CLI's effort level for each call. Null leaves the CLI's own default. */
export const DEFAULT_EFFORT = null;
const EFFORTS = ['low', 'medium', 'high', 'xhigh', 'max'];

/**
 * A run refuses to start when its worst case — every sentence flagged and given every run —
 * of one copy file would send more requests than this (`defaults.copy.maxRequests`). A larger file
 * passes `--max-requests` deliberately.
 */
export const DEFAULT_MAX_REQUESTS = 150;

/**
 * How many calls are open at once, over every copy file of the command. Each is a `claude`
 * process that mostly waits for its reply, so a narrow pool makes sentences wait on one
 * another for nothing.
 */
export const DEFAULT_CONCURRENCY = 24;

/**
 * What a run judges: the marketing site's copy (`site`), unless `--rules-file` names
 * the rules of another kind of text (`rules`), or `--labels` reads a screen's labels as
 * a set by those rules (`labels`).
 */
export const DEFAULT_MODE = 'site';

/** Language names the brief uses for codes without a preset; any other value is taken as the language's name as given. */
const LANGUAGES = {
  cs: 'Czech',
  sk: 'Slovak',
  pl: 'Polish',
  de: 'German',
  en: 'English',
  hu: 'Hungarian',
  fr: 'French',
  es: 'Spanish',
  it: 'Italian',
  nl: 'Dutch',
};

/** `de` → `German`; a name passes through, first letter raised. */
export function languageName(code) {
  const key = String(code).trim().toLowerCase();
  if (LANGUAGES[key]) return LANGUAGES[key];
  return key.charAt(0).toUpperCase() + key.slice(1);
}

/**
 * Reads `[--lang <code>] [--context <text>] [--rules-file <path> [--rules-section <heading>]]
 * [--labels] [--model m] [--runs n] [--effort e] [--max-requests n] [--out file]…
 * [--concurrency n] [--print-brief] <copy.txt… | ->`. `defaults` come from the settings: the language
 * (`surfaces.<s>.language`), the model (`defaults.copy.model`) and the cap
 * (`defaults.copy.maxRequests`).
 *
 * `--context` says what the text is; for the site's copy it stands in for the product's
 * paragraph. `--rules-file` judges another kind of text than the site's (a support reply,
 * an e-mail, the product's own screens) by the rules that file holds — its
 * `--rules-section` (a heading, `## Voice`), else the whole file — and then needs
 * `--context`. `--labels` reads each section of the copy file as one screen's labels, all
 * judged in one call as interface text, and so needs `--rules-file` and `--context` too.
 * Several copy files are judged together; `--out` is then given once per file, in the
 * files' order, or not at all.
 * Returns `{ lang, mode, model, outs, concurrency, runs, effort, maxRequests, files,
 * printBrief, context, rulesFile, rulesSection }` or `{ error }`; `mode` is `site`, with
 * `--rules-file` `rules`, and with `--labels` `labels`.
 * @param {string[]} argv
 * @param {{ lang?: string|null, model?: string|null, maxRequests?: number }} [defaults]
 */
export function parseCopyArgs(argv, defaults = {}) {
  let lang = defaults.lang ?? null;
  let context = null;
  let rulesFile = null;
  let rulesSection = null;
  let model = defaults.model ?? null;
  const outs = [];
  let concurrency = DEFAULT_CONCURRENCY;
  let runs = DEFAULT_RUNS;
  let effort = DEFAULT_EFFORT;
  let maxRequests = defaults.maxRequests ?? DEFAULT_MAX_REQUESTS;
  const files = [];
  let printBrief = false;
  let labels = false;
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--print-brief') {
      printBrief = true;
      continue;
    }
    if (arg === '--labels') {
      labels = true;
      continue;
    }
    if (['--lang', '--context', '--rules-file', '--rules-section', '--model', '--out', '--concurrency', '--runs', '--effort', '--max-requests'].includes(arg)) {
      const value = argv[i + 1];
      if (!value || value.startsWith('--')) return { error: `${arg} needs a value` };
      if (arg === '--lang') lang = value;
      else if (arg === '--context') {
        if (!value.trim()) return { error: '--context needs a value' };
        context = value.trim();
      } else if (arg === '--rules-file') rulesFile = value;
      else if (arg === '--rules-section') rulesSection = value;
      else if (arg === '--model') model = value;
      else if (arg === '--out') outs.push(value);
      else if (arg === '--effort') {
        if (!EFFORTS.includes(value)) return { error: `--effort must be one of ${EFFORTS.join(', ')}` };
        effort = value;
      } else if (arg === '--max-requests') {
        maxRequests = Number(value);
        if (!Number.isInteger(maxRequests) || maxRequests < 1) return { error: '--max-requests must be a whole number ≥ 1' };
      } else if (arg === '--runs') {
        runs = Number(value);
        if (!Number.isInteger(runs) || runs < 1) return { error: '--runs must be a whole number ≥ 1' };
      } else {
        concurrency = Number(value);
        if (!Number.isInteger(concurrency) || concurrency < 1) return { error: '--concurrency must be a whole number ≥ 1' };
      }
      i++;
      continue;
    }
    if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    files.push(arg);
  }
  if (!lang) return { error: '--lang is required (for example --lang de): the evaluator judges the copy as that language' };
  if (!model) return { error: '--model is required outside a project (defaults.copy.model names it)' };
  if (rulesSection && !rulesFile) return { error: '--rules-section needs --rules-file (the file the section is read from)' };
  if (labels && !rulesFile) return { error: "--labels needs --rules-file: a screen's labels are judged as interface text, by the rules its writers follow" };
  if (rulesFile && !context) return { error: '--rules-file needs --context: what the text is, in a sentence (a support reply to a customer who wrote in about an invoice)' };
  if (files.length === 0 && !printBrief) return { error: 'give the copy file (or - for stdin)' };
  if (files.includes('-') && files.length > 1) return { error: '- (stdin) is read alone, not beside other copy files' };
  if (outs.length > 0 && files.length > 0 && outs.length !== files.length) {
    return { error: `--out is given once per copy file, in the files' order: ${files.length} copy file(s), ${outs.length} --out` };
  }
  if (new Set(outs).size !== outs.length) return { error: '--out names one file twice: each copy file needs its own' };
  const mode = labels ? 'labels' : rulesFile ? 'rules' : DEFAULT_MODE;
  return { lang, mode, model, outs, concurrency, runs, effort, maxRequests, files, printBrief, context, rulesFile, rulesSection };
}

/**
 * The copy file: `# Label` opens a section; `> text` is that section's message note
 * (what the visitor should take away — echoed beside the back-translation, never sent
 * to the model); `~ text` is a line of the section that stays as it is, given to the
 * reader as context and never judged (a screen's unchanged labels beside its new ones);
 * every other non-empty line is one string of copy (a heading, a lead, a caption, a
 * label). Lines before the first `# ` belong to a section labelled „(untitled)". A
 * section with nothing to judge is dropped.
 * @param {string} text
 * @returns {{ label: string, note: string|null, lines: string[], kept: string[] }[]}
 */
export function parseCopyFile(text) {
  const sections = [];
  let current = null;
  const open = (label) => {
    current = { label, note: null, lines: [], kept: [] };
    sections.push(current);
  };
  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith('# ')) {
      open(line.slice(2).trim());
      continue;
    }
    if (!current) open('(untitled)');
    if (line.startsWith('>')) {
      const note = line.slice(1).trim();
      current.note = current.note ? `${current.note} ${note}` : note;
      continue;
    }
    if (line.startsWith('~')) {
      const kept = line.slice(1).trim();
      if (kept) current.kept.push(kept);
      continue;
    }
    current.lines.push(line);
  }
  return sections.filter((s) => s.lines.length > 0);
}

/**
 * Titles and abbreviations whose full stop does not end a sentence, in any language.
 * A language preset adds its own (`abbreviations`); a missed one only merges two
 * sentences into one job.
 */
export const ABBREVIATIONS = ['Dr', 'prof', 'Prof', 'Mr', 'Mrs', 'Ms', 'St', 'Hr', 'Fr', 'bzw', 'ca'];

const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The regular expression that tells a sentence ending in an abbreviation. */
export function abbreviationPattern(extra = []) {
  const words = [...new Set([...extra, ...ABBREVIATIONS])].map(escapeRe);
  return new RegExp(`(?:^|\\s)(?:${words.join('|')})\\.$`, 'u');
}

/**
 * One string of copy cut into sentences: at `.`, `!`, `?` or `…` (a closing quote or
 * bracket allowed) followed by space and a capital letter, except after a title or
 * abbreviation (ABBREVIATIONS and the language's). Dates („8. 12. 2026") never split,
 * since a digit follows.
 * @param {string} line
 * @param {string[]} [abbreviations] the language preset's own
 */
export function splitSentences(line, abbreviations = []) {
  const abbreviation = abbreviationPattern(abbreviations);
  const text = line.replace(/\s+/g, ' ').trim();
  if (!text) return [];
  const out = [];
  let start = 0;
  const boundary = /[.!?…]["“”»)\]]?(?= \p{Lu})/gu;
  let m;
  while ((m = boundary.exec(text))) {
    const end = m.index + m[0].length;
    if (abbreviation.test(text.slice(start, end))) continue;
    out.push(text.slice(start, end).trim());
    start = end;
  }
  const rest = text.slice(start).trim();
  if (rest) out.push(rest);
  return out;
}

/**
 * Every sentence to judge, each with the rest of its section, its kept lines included, as
 * context only.
 * @param {{ label: string, note: string|null, lines: string[], kept?: string[] }[]} sections
 * @param {string[]} [abbreviations]
 */
export function sentenceJobs(sections, abbreviations = []) {
  const jobs = [];
  for (const section of sections) {
    section.lines.forEach((line, lineIndex) => {
      for (const sentence of splitSentences(line, abbreviations)) {
        jobs.push({
          section: section.label,
          note: section.note,
          lineIndex,
          sentence,
          context: [...section.lines, ...(section.kept ?? [])].join('\n'),
        });
      }
    });
  }
  return jobs;
}

/**
 * A screen's labels to judge as one set (`--labels`): one per section of the copy file,
 * each line one label, never cut into sentences, with the section's kept lines as the
 * rest of the screen. `jobs` holds one per label, in order, for folding its runs.
 * @param {{ label: string, note: string|null, lines: string[], kept?: string[] }[]} sections
 */
export function labelSets(sections) {
  return sections.map((section) => ({
    section: section.label,
    note: section.note,
    labels: section.lines,
    kept: section.kept ?? [],
    jobs: section.lines.map((label, lineIndex) => ({ section: section.label, note: section.note, lineIndex, sentence: label })),
  }));
}

/**
 * The language a sentence of the site may carry a construction over from: English, or —
 * when the site is in English — any other.
 * @param {string} language the copy's language name
 */
export function siteSourceLanguage(language) {
  return language === 'English' ? 'another language' : 'English';
}

/**
 * The second question every brief asks, apart from the translation question and held to its
 * rule — a „yes" names the pattern: would a reader sense that a language model wrote this.
 * The patterns are the reader's alone. No writer is handed them or told to sound human, which
 * writes the opposite caricature (quirky, broken up, faux-casual); a writer rewords only a
 * line this question fails, from the words it names.
 * @param {string} language the text's language name
 */
export function generatedQuestion(language) {
  return `- "generated": "yes" when a ${language} reader would sense that a language model wrote this, not a person —
  a pattern such writing leans on that native ${language} writers of this kind of text rarely produce: a
  contrast against a claim nobody made („not just X, but Y"), a run of three kept for its rhythm rather than for
  three things the text needs, an aside between dashes where a native writer would use a comma or a new
  sentence, a stock word of generated copy (seamless, effortless, unlock, elevate, empower, or its ${language}
  counterpart), a rhetorical question the next words answer, an upbeat exclamation where a person would simply
  say what happened. A pattern counts only where it does no work: three things the reader needs are a list, and
  a contrast with what the reader really believes is an argument. "no" otherwise. Plain, stiff, dull or generic
  writing is not "yes": people write that too, and it belongs in "problems" and "rewrite";
- "generated_pattern": when "generated" is "yes", the exact words that give it away and the pattern; otherwise
  an empty string;`;
}

/** What every brief says of the rewrite: no pattern traded for another. */
export const REWRITE_RULE = `A rewrite drops a pattern "generated" names without putting another in its place, and is never more
  colourful, quirky or broken up than a native writer would write it`;

/** The rule every brief closes on: two deciding questions, each answered „yes" only with its evidence. */
export const DECIDING_RULE = `Judge "translated" and "generated" each on its own: they are the two questions that decide whether the
text goes back to its writer, so answer "yes" to either only when you can name what gives it away. Reply with
JSON only.`;

/**
 * The brief every sentence of the site is judged by: who reads it (the reader section of
 * the surface's PRODUCT.md), the house voice (its voice section), what the product is (the
 * product facts → „In one paragraph", or the run's `--context`) and the one test — would a native
 * copywriter in this language have written this sentence — asked as two deciding questions:
 * is it carried over from another language, and does it read as written by a language model
 * (`generatedQuestion`). It names no rejected wording
 * and no candidate to beat, so a sentence is never judged by comparison.
 * @param {{ language: string, audience: string, voice: string, context: string }} input
 */
export function copyBrief({ language, audience, voice, context }) {
  const source = siteSourceLanguage(language);
  return `You are a senior native ${language} copywriter and editor. You have written marketing copy for
software companies in ${language} for years, and you read with a native speaker's ear: you notice at once a
sentence that is grammatical but that no native writer would produce — a construction carried over from
${source}, a calque, an unnatural word order, a noun chain, officialese, a word in the wrong register, a
pronoun or phrase that sounds translated.

The copy is from the marketing website of this product:
${context}

Who reads it:
${audience}

The house voice the site holds itself to:
${voice}

You get ONE sentence of the site, and the rest of its section as context. Judge only that sentence, on its
own: whether a native ${language} copywriter writing for this reader would have written it this way. The
context is there so you understand what the sentence refers to; do not judge it, and do not judge the
sentence by how it compares with anything else. Correct facts are not your concern; keep the meaning.

Return:
- "verdict": "natural" (a native copywriter could have written it as it stands), "awkward" (understandable,
  but a native writer would not put it this way) or "unnatural" (reads as translated, or wrong);
- "problems": the exact words that are off, each with why, in English (empty when natural);
- "translated": "yes" when a native ${language} reader would sense this sentence was carried over from ${source}
  or written by someone who is not a native speaker — a construction, idiom, word order or turn of phrase of
  ${source} in ${language} words; "no" when it reads as written in ${language} from the start, even if you would
  polish it. Register, tone, word choice you would merely improve and fit for the reader are not translation;
- "carried_over": when "translated" is "yes", the exact words that give it away and the pattern of ${source}
  behind them; otherwise an empty string;
${generatedQuestion(language)}
- "rewrite": how a native ${language} copywriter would say this same sentence for this reader, in ${language}.
  If the sentence is already how you would write it, return it unchanged. Do not shorten, add claims or
  polish for its own sake. ${REWRITE_RULE};
- "difference": "none" (unchanged), "minor" (punctuation, or one word swapped for a near-synonym) or
  "material" (a different construction, word order or wording a reader would notice);
- "back_translation": a close, literal English translation of the ORIGINAL sentence (not of your rewrite),
  keeping its structure, so a reader without ${language} sees what it actually says;
- "rewrite_back_translation": the same for your rewrite.
${DECIDING_RULE}`;
}

/**
 * The languages a text judged by its own rules (`--rules-file`) may carry a construction
 * over from: English (when
 * the text is not in English), and the product's own language when the text is in another,
 * since its writers work among the product's labels and notes in that language. A text in
 * the product's language, which is English, may carry one over from any other.
 * @param {string} language the text's language name
 * @param {string} productLanguage the product's language name (the surface's language)
 */
export function sourceLanguages(language, productLanguage) {
  const sources = [];
  if (language !== 'English') sources.push('English');
  if (productLanguage !== language && productLanguage !== 'English') sources.push(productLanguage);
  return sources.length ? sources.join(' or ') : 'another language';
}

/**
 * The brief the sentences of a text judged by its own rules are read by (`--rules-file`):
 * the same one test as the site's — would a native writer in this language have written
 * it, as the same two deciding questions — asked of a native writer of that kind of text, with `--context` saying what the
 * text is, the rules (`--rules-section` of the file, else the whole file) as the rules its
 * writers follow, the languages its constructions may be carried over from, and the
 * product's on-screen labels (in the product's language) and its name left unjudged.
 * @param {{ language: string, rules: string, context: string, productName: string|null, productLanguage: string }} input
 */
export function modeBrief({ language, rules, context, productName, productLanguage }) {
  const sources = sourceLanguages(language, productLanguage);
  return `You are a senior native ${language} writer. For years you have written this kind of text in ${language}
for a software company whose staff all speak ${language} natively, and you read with a native speaker's ear: you
notice at once a sentence that is grammatical but that no native writer would produce — a construction carried
over from ${sources}, a calque, a false friend, an unnatural word order, a noun chain, officialese, a word in the
wrong register, a form of address that sounds translated.

The text: ${context}

The rules its writers follow, including who reads it (they may be written in another language — judge the
${language} sentence by native ${language} usage, not by them):
${rules}

The product's screens, buttons and fields named in the text in quotation marks, and menu paths with arrows
(„Settings → New item"), are what the reader sees on screen, which is in ${productLanguage}: they stay as written
and are not judged.${productName ? ` Neither is the product name ${productName}.` : ''}

You get ONE sentence of the text, and the rest of the text as context. Judge only that sentence, on its own:
whether a native ${language} writer of this text, writing to this reader, would have written it this way. The
context is there so you understand what the sentence refers to; do not judge it, and do not judge the
sentence by how it compares with anything else. Correct facts are not your concern; keep the meaning.

Return:
- "verdict": "natural" (a native writer could have written it as it stands), "awkward" (understandable,
  but a native writer would not put it this way) or "unnatural" (reads as translated, or wrong);
- "problems": the exact words that are off, each with why, in English (empty when natural);
- "translated": "yes" when a native ${language} reader would sense this sentence was carried over from ${sources}
  or written by someone who is not a native speaker — a construction, idiom, word, word order or turn of phrase
  of another language in ${language} words that native ${language} writing does not use; "no" when it reads as
  written in ${language} from the start, even if you would polish it. Native ${language} writers produce stiff,
  official, impersonal and passive sentences too — banks, authorities and help pages are full of them: that is
  register, which belongs in "problems" and "rewrite", never "translated". A word or construction ${language}
  shares with ${sources} is no evidence of carrying over when native ${language} writers use it;
- "carried_over": when "translated" is "yes", the exact words that give it away and the pattern of the other
  language behind them; otherwise an empty string;
${generatedQuestion(language)}
- "rewrite": how a native ${language} writer would say this same sentence to this reader, in
  ${language}. If the sentence is already how you would write it, return it unchanged. Do not shorten, add
  claims or polish for its own sake. ${REWRITE_RULE};
- "difference": "none" (unchanged), "minor" (punctuation, or one word swapped for a near-synonym) or
  "material" (a different construction, word order or wording a reader would notice);
- "back_translation": a close, literal English translation of the ORIGINAL sentence (not of your rewrite),
  keeping its structure, so a reader without ${language} sees what it actually says;
- "rewrite_back_translation": the same for your rewrite.
${DECIDING_RULE}`;
}

/**
 * The brief a screen's labels are read by (`--labels`): the same two deciding questions,
 * asked of a native interface writer who gets one screen's labels together. A label is
 * short and verbless by convention, which a reader of one sentence takes for a sentence
 * missing its verb; read as a set, the labels also show a clash — one thing named two
 * ways, two forms of address, two ways of capitalising — which is advice (`problems` and
 * the rewrite, so an `edit`), never a FAIL.
 * @param {{ language: string, rules: string, context: string, productName: string|null, productLanguage: string }} input
 */
export function labelsBrief({ language, rules, context, productName, productLanguage }) {
  const sources = sourceLanguages(language, productLanguage);
  return `You are a senior native ${language} interface writer. For years you have written the words of software
screens in ${language} — buttons, field labels, column headings, tabs, menu entries, status tags, screen
titles — for a company whose staff all speak ${language} natively, and you read with a native speaker's ear: you
notice at once a label no native writer would produce — a construction carried over from ${sources}, a calque,
a noun chain, a word order or a capitalisation of another language, a possessive ${language} leaves out, a term
where ${language} software has its own established word, a form of address that sounds translated.

The screen: ${context}

The rules its writers follow, including who reads it (they may be written in another language — judge the
${language} labels by native ${language} usage, not by them):
${rules}
${productName ? `\nThe product name ${productName} is not judged.\n` : ''}
You get the labels of ONE screen to judge, numbered, and the screen's other labels as context. Labels are short
by convention: a noun names a screen, a column or a field, a verb and its object a button, an adjective or a
participle a status. Never mark a label down for being short or for having no verb. Judge each label on its own:
whether a native ${language} interface writer would have written it this way on this screen. Read the set
together only to see what each label refers to, and to notice a label that clashes with another on the screen —
one thing named two ways, formal and informal address mixed, capitalisation mixed: name the other label in
"problems", and make the rewrite agree with the screen. Do not judge the context labels. Correct facts are not
your concern; keep the meaning.

Return "labels": one entry for each label to judge, in the order given, each with:
- "label": the label exactly as given;
- "verdict": "natural" (a native interface writer could have written it as it stands), "awkward"
  (understandable, but a native writer would not put it this way) or "unnatural" (reads as translated, or wrong);
- "problems": the exact words that are off, each with why, in English (empty when natural);
- "translated": "yes" when a native ${language} reader would sense the label was carried over from ${sources} or
  written by someone who is not a native speaker — a construction, word, word order, capitalisation or turn of
  phrase of another language in ${language} words that native ${language} software does not use; "no" when it
  reads as written in ${language} from the start, even if you would polish it. A terse or official label is
  register, which belongs in "problems" and "rewrite", never "translated". A word or construction ${language}
  shares with ${sources} is no evidence of carrying over when native ${language} software uses it;
- "carried_over": when "translated" is "yes", the exact words that give it away and the pattern of the other
  language behind them; otherwise an empty string;
${generatedQuestion(language)}
- "rewrite": how a native ${language} interface writer would write this label on this screen, as short as a
  label is. If the label is already how you would write it, return it unchanged. Do not add claims or polish for
  its own sake. ${REWRITE_RULE};
- "difference": "none" (unchanged), "minor" (punctuation, or one word swapped for a near-synonym) or
  "material" (a different construction, word order or wording a reader would notice);
- "back_translation": a close, literal English translation of the ORIGINAL label (not of your rewrite),
  keeping its structure, so a reader without ${language} sees what it actually says;
- "rewrite_back_translation": the same for your rewrite.
${DECIDING_RULE}`;
}

/** The JSON schema the reply must follow (the CLI's `--json-schema` structured output). */
export const VERDICT_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['verdict', 'problems', 'translated', 'carried_over', 'generated', 'generated_pattern', 'rewrite', 'difference', 'back_translation', 'rewrite_back_translation'],
  properties: {
    verdict: { type: 'string', enum: ['natural', 'awkward', 'unnatural'] },
    translated: { type: 'string', enum: ['yes', 'no'] },
    carried_over: { type: 'string' },
    generated: { type: 'string', enum: ['yes', 'no'] },
    generated_pattern: { type: 'string' },
    problems: {
      type: 'array',
      items: {
        type: 'object',
        additionalProperties: false,
        required: ['words', 'why'],
        properties: { words: { type: 'string' }, why: { type: 'string' } },
      },
    },
    rewrite: { type: 'string' },
    difference: { type: 'string', enum: ['none', 'minor', 'material'] },
    back_translation: { type: 'string' },
    rewrite_back_translation: { type: 'string' },
  },
};

/** The schema of a screen's reply (`--labels`): one verdict per label, in order, each naming its label. */
export const LABELS_SCHEMA = {
  type: 'object',
  additionalProperties: false,
  required: ['labels'],
  properties: {
    labels: {
      type: 'array',
      items: {
        ...VERDICT_SCHEMA,
        required: ['label', ...VERDICT_SCHEMA.required],
        properties: { label: { type: 'string' }, ...VERDICT_SCHEMA.properties },
      },
    },
  },
};

/**
 * One sentence's call to the Claude Code CLI: the brief as the whole system prompt, the
 * reply held to VERDICT_SCHEMA, and nothing else a session would bring — no tools, no
 * settings (so no hooks, no CLAUDE.md, no memory), no MCP server (`--strict-mcp-config`:
 * why is at `blind-read`'s `buildReadCall`) and no saved session — so the reader is blind to
 * the repository, the run and the writer. The section's context, marked as context, then
 * the one sentence, go on stdin. The CLI must also be started outside the
 * repository (the caller's `cwd`), or the project's CLAUDE.md is read in.
 * @param {{ model: string, brief: string, job: { sentence: string, context: string }, effort?: string|null }} input
 * @returns {{ args: string[], input: string }}
 */
export function buildSentenceCall({ model, brief, job, effort = DEFAULT_EFFORT }) {
  const args = [
    '-p',
    '--model', model,
    '--system-prompt', brief,
    '--tools', '',
    '--setting-sources', '',
    '--strict-mcp-config',
    '--no-session-persistence',
    '--json-schema', JSON.stringify(VERDICT_SCHEMA),
    '--output-format', 'json',
  ];
  if (effort) args.push('--effort', effort);
  return {
    args,
    input: `Context (the whole section — do not judge it):\n${job.context}\n\nThe sentence to judge:\n${job.sentence}`,
  };
}

/**
 * One screen's call (`--labels`), as blind as a sentence's: the brief as the whole system
 * prompt, the reply held to LABELS_SCHEMA, the screen's kept labels marked as context, then
 * its labels to judge, numbered, on stdin.
 * @param {{ model: string, brief: string, set: { labels: string[], kept: string[] }, effort?: string|null }} input
 * @returns {{ args: string[], input: string }}
 */
export function buildLabelsCall({ model, brief, set, effort = DEFAULT_EFFORT }) {
  const { args } = buildSentenceCall({ model, brief, job: { sentence: '', context: '' }, effort });
  args[args.indexOf('--json-schema') + 1] = JSON.stringify(LABELS_SCHEMA);
  const context = set.kept.length ? set.kept.join('\n') : '(none)';
  const labels = set.labels.map((label, i) => `${i + 1}. ${label}`).join('\n');
  return {
    args,
    input: `The screen's other labels (context — do not judge them):\n${context}\n\nThe labels to judge:\n${labels}`,
  };
}

/**
 * Whether a sentence's first run earns it the rest of its runs: it does when that run
 * found it carried over from English or written by a language model, or would change it
 * materially (a FAIL or an edit);
 * a run that answered nothing is tried again too. A clean first run is the verdict.
 * @param {{ result?: { fails: boolean, edit: boolean }, error?: string }} firstRun
 */
export function needsMoreRuns(firstRun) {
  if (!firstRun?.result) return true;
  return firstRun.result.fails || firstRun.result.edit;
}

/**
 * The requests a run may send: the first pass (one per sentence) and the worst case
 * (every sentence flagged and given every run).
 * @param {number} sentences
 * @param {number} runs
 */
export function requestPlan(sentences, runs) {
  return { firstPass: sentences, worstCase: sentences * runs };
}

/** Lower-cased words, punctuation dropped — for telling an unchanged rewrite from a changed one. */
function words(s) {
  return s
    .toLowerCase()
    .replace(/[^\p{L}\p{N}\s]/gu, ' ')
    .split(/\s+/)
    .filter(Boolean);
}

/**
 * One run's verdict from the reply text (a ```json fence tolerated). A run fails the
 * sentence when it reads as carried over from another language (`translated`) or as
 * written by a language model (`generated`) — not when an editor would merely polish it: a
 * polish verdict („awkward", a material rewrite) falls on native copy as often as on
 * translated or generated copy, so it cannot tell them apart, while the two deciding
 * questions can. `edit` marks a sentence a native editor would change materially though
 * neither question fails it: advice, never a fail. A rewrite whose words equal
 * the original's is „none" whatever the model said. Throws on a reply of the wrong shape.
 * @param {string} text
 * @param {string} sentence
 */
export function parseSentenceVerdict(text, sentence) {
  return verdictFrom(replyJson(text), sentence);
}

/** The reply's JSON, a ```json fence tolerated. */
function replyJson(text) {
  return JSON.parse(
    text
      .trim()
      .replace(/^```(?:json)?\s*/i, '')
      .replace(/\s*```$/, ''),
  );
}

/** One verdict object of a reply, checked and read as `parseSentenceVerdict` says. */
function verdictFrom(json, sentence) {
  for (const key of ['verdict', 'translated', 'generated', 'rewrite', 'difference', 'back_translation']) {
    if (typeof json[key] !== 'string') throw new Error(`reply has no ${key}`);
  }
  if (!['natural', 'awkward', 'unnatural'].includes(json.verdict)) throw new Error(`unknown verdict „${json.verdict}"`);
  const sameWords = words(json.rewrite).join(' ') === words(sentence).join(' ');
  const difference = sameWords ? 'none' : json.difference;
  const translated = json.translated === 'yes';
  const generated = json.generated === 'yes';
  return {
    verdict: json.verdict,
    translated,
    carried_over: json.carried_over ?? '',
    generated,
    generated_pattern: json.generated_pattern ?? '',
    problems: Array.isArray(json.problems) ? json.problems : [],
    rewrite: json.rewrite,
    difference,
    back_translation: json.back_translation,
    rewrite_back_translation: json.rewrite_back_translation ?? '',
    fails: translated || generated,
    edit: !translated && !generated && (json.verdict !== 'natural' || difference === 'material'),
  };
}

/**
 * One screen's run (`--labels`): a verdict per label, read as a sentence's is. Throws when
 * the reply holds another number of labels than were sent, or names one out of order.
 * @param {string} text
 * @param {string[]} labels the labels sent, in order
 */
export function parseLabelsVerdict(text, labels) {
  const json = replyJson(text);
  if (!Array.isArray(json.labels)) throw new Error('reply has no labels');
  if (json.labels.length !== labels.length) throw new Error(`reply judges ${json.labels.length} labels, not the ${labels.length} sent`);
  return json.labels.map((entry, i) => {
    if (typeof entry.label === 'string' && entry.label.trim() !== labels[i].trim()) {
      throw new Error(`reply's label ${i + 1} is „${entry.label}", not „${labels[i]}"`);
    }
    return verdictFrom(entry, labels[i]);
  });
}

/**
 * Whether a screen's first run earns it the rest of its runs: when any of its labels is
 * flagged, or the run answered nothing.
 * @param {{ result?: { fails: boolean, edit: boolean }[], error?: string }} firstRun
 */
export function setNeedsMoreRuns(firstRun) {
  if (!firstRun?.result) return true;
  return firstRun.result.some((r) => r.fails || r.edit);
}

/**
 * One sentence's runs folded into its verdict: it fails when more than half of the runs
 * that answered find it carried over, or more than half find it written by a language
 * model — each question's own majority, so runs that split between the two fail nothing —
 * and is marked `edit` when, failing not, more than half would change it materially. `rewrites` holds each distinct rewrite of a changed
 * run, most frequent first, so rewrites that disagree are visible; the back-translation is
 * the first answered run's. A sentence no run answered carries the first error.
 * @param {{ section: string, note: string|null, lineIndex: number, sentence: string }} job
 * @param {({ result: object } | { error: string })[]} runs
 */
export function aggregateRuns(job, runs) {
  const answered = runs.filter((r) => r.result).map((r) => r.result);
  const base = { section: job.section, note: job.note, lineIndex: job.lineIndex, sentence: job.sentence };
  if (answered.length === 0) return { ...base, error: runs.find((r) => r.error)?.error ?? 'no run answered' };
  const failing = answered.filter((r) => r.fails);
  const translated = answered.filter((r) => r.translated);
  const generated = answered.filter((r) => r.generated);
  const editing = answered.filter((r) => r.edit);
  const counts = new Map();
  for (const r of answered) {
    if (r.difference === 'none' && !r.fails) continue;
    counts.set(r.rewrite, (counts.get(r.rewrite) ?? 0) + 1);
  }
  const rewrites = [...counts.entries()]
    .sort((a, b) => b[1] - a[1])
    .map(([text, count]) => ({
      text,
      count,
      back_translation: answered.find((r) => r.rewrite === text)?.rewrite_back_translation ?? '',
    }));
  const problems = [];
  const seen = new Set();
  for (const r of [...failing, ...editing]) {
    for (const p of r.problems) {
      if (seen.has(p.words)) continue;
      seen.add(p.words);
      problems.push(p);
    }
  }
  const fails = translated.length * 2 > answered.length || generated.length * 2 > answered.length;
  return {
    ...base,
    fails,
    edit: !fails && editing.length * 2 > answered.length,
    translatedRuns: translated.length,
    generatedRuns: generated.length,
    runs: answered.length,
    verdicts: answered.map((r) => r.verdict),
    carriedOver: [...new Set(translated.map((r) => r.carried_over).filter(Boolean))],
    generatedPatterns: [...new Set(generated.map((r) => r.generated_pattern).filter(Boolean))],
    back_translation: answered[0].back_translation,
    problems,
    rewrites,
  };
}

/**
 * Human-readable lines, section by section: the note, then per sentence FAIL (carried
 * over, or written by a language model), edit (an editor would change it) or pass, with how
 * many runs found it carried over and how many generated; the sentence and its
 * back-translation; for a FAIL what gives it away (✗ carried over, ◆ generated); for a FAIL
 * or an edit the words that are off and each distinct rewrite with its back-translation.
 * Ends with the counts, of sentences or, for `--labels`, of labels.
 * @param {ReturnType<typeof aggregateRuns>[]} results
 * @param {string} [unit]
 */
export function formatCopyReport(results, unit = 'sentences') {
  const lines = [];
  let lastSection = null;
  let failing = 0;
  let edits = 0;
  let errors = 0;
  for (const r of results) {
    if (r.section !== lastSection) {
      if (lastSection !== null) lines.push('');
      lines.push(`== ${r.section}`);
      if (r.note) lines.push(`   note: ${r.note}`);
      lastSection = r.section;
    }
    if (r.error) {
      errors++;
      lines.push(`   ERROR  ${r.sentence}`);
      lines.push(`          ${r.error}`);
      continue;
    }
    if (r.fails) failing++;
    if (r.edit) edits++;
    const status = r.fails ? 'FAIL' : r.edit ? 'edit' : 'pass';
    lines.push(`   ${status}  [${r.translatedRuns}/${r.runs} carried over · ${r.generatedRuns}/${r.runs} generated]  ${r.sentence}`);
    lines.push(`          EN: ${r.back_translation}`);
    if (!r.fails && !r.edit) continue;
    for (const c of r.carriedOver ?? []) lines.push(`          ✗ ${c}`);
    for (const g of r.generatedPatterns ?? []) lines.push(`          ◆ ${g}`);
    for (const p of r.problems) lines.push(`          ! „${p.words}" — ${p.why}`);
    for (const w of r.rewrites) {
      lines.push(`          → ${w.text}${r.runs > 1 ? `  (${w.count}×)` : ''}`);
      if (w.back_translation) lines.push(`            EN: ${w.back_translation}`);
    }
  }
  lines.push('');
  lines.push(
    `${failing} of ${results.length} ${unit} fail (carried over from another language, or written by a language model), ${edits} an editor would change${errors ? `, ${errors} could not be judged` : ''}.`,
  );
  return lines.join('\n');
}

/**
 * What one `claude -p --output-format json` call cost and was sent, from its JSON result:
 * its price, its turns (a reply the schema refused is asked again, on the same context) and
 * its tokens, so that a dear call can be traced to what it carried.
 * @param {any} data the CLI's parsed JSON result
 * @param {number} ms the call's wall time
 * @param {string} what the sentence, or the screen, it judged
 */
export function callUsage(data, ms, what) {
  const u = (data && data.usage) || {};
  const n = (v) => Number(v) || 0;
  return {
    what,
    costUsd: n(data && data.total_cost_usd),
    turns: n(data && data.num_turns),
    inputTokens: n(u.input_tokens),
    cacheWriteTokens: n(u.cache_creation_input_tokens),
    cacheReadTokens: n(u.cache_read_input_tokens),
    outputTokens: n(u.output_tokens),
    ms,
  };
}

/** The calls of one run that cost more than `factor` times the run's median call. */
export function dearCalls(calls, factor = 5) {
  const costs = calls.map((c) => c.costUsd).filter((c) => c > 0).sort((a, b) => a - b);
  if (costs.length < 3) return [];
  const mid = Math.floor(costs.length / 2);
  const median = costs.length % 2 ? costs[mid] : (costs[mid - 1] + costs[mid]) / 2;
  return calls.filter((c) => c.costUsd > factor * median).map((c) => ({ ...c, timesMedian: Math.round((c.costUsd / median) * 10) / 10 }));
}
