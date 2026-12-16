/**
 * What each set of the dry runs reads: `scenarios.md` → „The sets", as paths, for
 * the ledger (`ledger.mjs`) to tell which sets a change walks. A set whose every file is
 * as it was when the set last passed is not walked again: the same text gives the same
 * walk.
 *
 * Paths are relative to the plugin root; one ending in `/` stands for every file under
 * it. `scenarios.md` counts only its shared part (all before „## Set 1") and the set's
 * own runs, as the walker reads it. A list may hold more than the prose names — a folder
 * where the prose names some of its files, a file a set's runs reach that its prose
 * leaves to the walker (each said where it is) — never less: `ledger.test.mjs` fails where
 * „The sets" names a file its set's list does not hold.
 */

export const SCENARIOS = 'tests/dry-runs/scenarios.md';

const COMMON = [
  SCENARIOS,
  'agents/dry-run-walker.md',
  'docs/engine/steps.md',
  'docs/engine/saved-run.md',
  'skills/improve/SKILL.md',
  'skills/lessons/SKILL.md',
  'tests/fixtures/profile/design-harness.json',
  // The Intent sections the engine and the procedure's docs cite.
  'skills/fortify/SKILL.md',
  'skills/evaluate/SKILL.md',
  'skills/journey/SKILL.md',
  'skills/organize/SKILL.md',
];

const SITE = [
  'docs/site/run.md',
  'docs/site/core.md',
  'docs/site/records.md',
  'docs/site/pictures.md',
  'docs/site/interactive.md',
  'docs/site/app-pictures.md',
  'docs/site/verification.md',
  'docs/site/settle.md',
  'tests/fixtures/profile/site/',
  'tests/fixtures/profile/docs/',
  // What a run's material agent reads of the product's own words: the README, docs/ above
  // and the app's screens.
  'tests/fixtures/profile/README.md',
  'tests/fixtures/profile/app/src/routes/',
  // The files the site's instructions name.
  'tests/fixtures/profile/app/src/routes/invoices.html',
  'tests/fixtures/profile/app/src/routes/login.html',
  // What a site run reads of the app where it captures it for a picture's brief.
  'tests/fixtures/profile/app/PRODUCT.md',
  'tests/fixtures/profile/app/package.json',
  'tests/fixtures/profile/scripts/dev-url.mjs',
  'tests/fixtures/site/styles.css',
  'tests/fixtures/site/index.html',
  'tests/fixtures/site/pricing/index.html',
  'tests/fixtures/site/estimate/',
];

const UI = [
  'docs/ui/',
  'tests/fixtures/profile/app/',
  'tests/fixtures/profile/docs/product-facts.md',
  'tests/fixtures/profile/docs/support-replies.md',
  'tests/fixtures/profile/docs/design/copy-examples/interface/',
  'tests/fixtures/profile/scripts/dev-url.mjs',
  'tests/fixtures/site/login/',
  'tests/fixtures/site/invoices/',
];

const README = [
  'docs/readme/',
  'tests/fixtures/profile/docs/readme/',
  'tests/fixtures/profile/README.md',
  'tests/fixtures/profile/CLAUDE.md',
  // What a README run reads of the app where it captures the screenshot „Pictures" names.
  'tests/fixtures/profile/app/PRODUCT.md',
  'tests/fixtures/profile/app/package.json',
  'tests/fixtures/profile/scripts/dev-url.mjs',
  // The README's facts check, and N7's setup, which reads the product facts' first lines.
  'tests/fixtures/profile/site/package.json',
  'tests/fixtures/profile/docs/product-facts.md',
  'tests/fixtures/site/login/',
  'tests/fixtures/site/invoices/',
];

export const SETS = {
  1: {
    name: 'The look',
    reads: [
      ...COMMON,
      ...SITE,
      'docs/site/page.md',
      'docs/site/look.md',
      // N9's request goes on to the maintain route once its site is set up.
      'docs/site/maintain.md',
      'docs/site/voice.md',
      'docs/settings.md',
      'docs/engine/setup.md',
      'docs/site/setup.md',
      'docs/ui/setup.md',
      'docs/readme/setup.md',
      'setup/',
      // N1 and N6 start in a creation.
      'skills/create-site/SKILL.md',
      'docs/engine/create.md',
      // N1's owner names the fixture project's folder as the brief: its README and docs/.
      'tests/fixtures/profile/README.md',
    ],
  },
  2: {
    name: 'Page reworks and the candidate',
    // S2 (a) and S7 record their build by look.md → 3a.
    reads: [...COMMON, ...SITE, 'docs/site/page.md', 'docs/site/facts.md', 'docs/site/look.md'],
  },
  3: {
    name: 'Maintain',
    // S5, S9 and S15 capture the app's screens.
    reads: [...COMMON, ...SITE, 'docs/site/maintain.md', 'tests/fixtures/profile/app/'],
  },
  4: {
    name: 'The whole site',
    // S17 captures the app's screens.
    reads: [
      ...COMMON,
      ...SITE,
      'docs/site/page.md',
      'docs/site/look.md',
      'docs/site/maintain.md',
      'docs/site/whole-site.md',
      'tests/fixtures/profile/app/',
    ],
  },
  5: {
    name: 'Product UI',
    // N5 sets an app's records up, which may reach the voice digest's doc.
    reads: [
      ...COMMON,
      ...UI,
      'docs/settings.md',
      'docs/engine/setup.md',
      'docs/site/setup.md',
      'docs/ui/setup.md',
      'docs/readme/setup.md',
      'setup/templates/',
      'docs/site/voice.md',
      // N4 (f) to (i) and N10 (f) are syncs, walked to the site's own procedure.
      'docs/engine/sync.md',
      // N4 (s): whether the README is still to be made, and the doc that routes it.
      'docs/engine/create.md',
      'docs/readme/run.md',
      // N4 (b) is routed by the site's run.md: it reads the look's line and finds its page.
      'docs/site/run.md',
      'tests/fixtures/profile/site/IDENTITY.md',
      'tests/fixtures/profile/site/src/pages/',
      // N5's setup reads the project's README and CLAUDE.md, the product's name from the first.
      'tests/fixtures/profile/README.md',
      'tests/fixtures/profile/CLAUDE.md',
    ],
  },
  6: {
    name: 'README',
    // N7 sets the README up, reading the site's records for its voice and look;
    // N8 (b) adds a site to a README set up alone, through the site's interview and
    // its starter site, which may reach the voice digest's doc.
    reads: [
      ...COMMON,
      ...README,
      'docs/settings.md',
      'docs/engine/setup.md',
      'docs/site/setup.md',
      'docs/ui/setup.md',
      'docs/readme/setup.md',
      'setup/',
      'docs/site/voice.md',
      'docs/site/records.md',
      'tests/fixtures/profile/site/PRODUCT.md',
      'tests/fixtures/profile/site/DESIGN.md',
      // N8 (b) starts in a creation.
      'skills/create-site/SKILL.md',
      'docs/engine/create.md',
    ],
  },
  7: {
    name: 'The site and the README in step with the app',
    // docs/readme/, within README, holds the README's own part of a sync.
    reads: [
      ...COMMON,
      ...SITE,
      ...README,
      'docs/engine/sync.md',
      // „What a creation makes": whether a site or a README is still to be made.
      'docs/engine/create.md',
      'docs/site/sync.md',
      'docs/site/facts.md',
      'docs/settings.md',
      // Y1 starts design runs on the page route and the maintain route.
      'docs/site/page.md',
      'docs/site/maintain.md',
      'tools/sync-check/syncCheckLib.mjs',
      // Y5 (a) rewrites the README's everyday section.
      'docs/engine/setup.md',
      'setup/templates/readme-everyday.template.md',
      // Y2 (b) writes the facts as setup's S2 does, from its template.
      'docs/site/setup.md',
      'setup/templates/product-facts.template.md',
    ],
  },
  8: {
    name: 'A creation',
    // A creation starts setup, a README run and the site's runs on both the look and the
    // page route, so it reads the site reading and the README reading both.
    reads: [
      ...COMMON,
      ...SITE,
      ...README,
      'skills/create-site/SKILL.md',
      'skills/create-readme/SKILL.md',
      'docs/engine/create.md',
      'docs/settings.md',
      'docs/engine/setup.md',
      'docs/site/setup.md',
      'docs/ui/setup.md',
      'docs/readme/setup.md',
      'setup/',
      'docs/site/page.md',
      'docs/site/look.md',
      'docs/site/whole-site.md',
      'docs/site/voice.md',
    ],
  },
};
