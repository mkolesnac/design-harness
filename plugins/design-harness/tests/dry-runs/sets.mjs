/**
 * What each set of the dry runs reads: `scenarios.md` → „The sets", as paths, for
 * the ledger (`ledger.mjs`) to tell which sets a change walks. A set whose every file is
 * as it was when the set last passed is not walked again: the same text gives the same
 * walk.
 *
 * Paths are relative to the plugin root; one ending in `/` stands for every file under
 * it. `scenarios.md` counts only its shared part (all before „## Set 1") and the set's
 * own runs, as the walker reads it. A list holds what the set's runs follow and no more: a
 * passage one of these docs names in a doc outside the list is read there alone, by the
 * walker, and a change to it alone walks no set. A list may hold more than the prose names, never
 * less: `ledger.test.mjs` fails where „The sets" names a file its set's list does not hold.
 */

export const SCENARIOS = 'tests/dry-runs/scenarios.md';

const FIXTURE = 'tests/fixtures/profile/';
const fixture = (...paths) => paths.map((p) => `${FIXTURE}${p}`);

/** Every set's: who conducts a command and does its jobs, the steps, how an improve run starts. */
const COMMON = [
  SCENARIOS,
  'agents/dry-run-walker.md',
  'docs/engine/conduct.md',
  'docs/engine/deputy.md',
  'docs/engine/steps.md',
  'docs/engine/improve.md',
  ...fixture('design-harness.json'),
];

/** The numbers 3 and 4 were the runs of a command that is gone; a number is not given again. */
export const SETS = {
  1: {
    name: 'A creation begins, stops and ends',
    reads: [
      ...COMMON,
      'skills/create-site/SKILL.md',
      'skills/create-readme/SKILL.md',
      'docs/site/create.md',
      'docs/site/describe.md',
      'docs/engine/create.md',
      'docs/engine/saved-run.md',
      'docs/engine/setup.md',
      'docs/readme/setup.md',
      'docs/site/app-pictures.md',
      'docs/site/last-pass.md',
      'docs/settings.md',
      'setup/templates/',
      'setup/scaffold/',
      'tools/discard/',
      'tools/new-site/',
      'lib/defaults.mjs',
      ...fixture('docs/product-facts.md', 'site/', 'app/PRODUCT.md', 'app/CLAUDE.md', 'README.md'),
    ],
  },
  2: {
    name: 'The homepage and the pages',
    reads: [
      ...COMMON,
      'skills/create-site/SKILL.md',
      'docs/site/create.md',
      'docs/site/describe.md',
      'docs/site/homepages.md',
      'docs/site/homepage-build.md',
      'agents/page-builder.md',
      'docs/engine/saved-run.md',
      'docs/site/last-pass.md',
      'setup/scaffold/',
      ...fixture('docs/product-facts.md'),
    ],
  },
  5: {
    name: 'An app improved, and the lessons',
    reads: [
      ...COMMON,
      'skills/improve-app/SKILL.md',
      'skills/lessons/SKILL.md',
      'docs/ui/',
      'docs/engine/setup.md',
      'docs/engine/assessments.md',
      'docs/engine/fixes.md',
      'docs/engine/refuse.md',
      'docs/engine/methods.md',
      'setup/templates/ui-PRODUCT.template.md',
      'setup/templates/everyday.template.md',
      ...fixture('app/', 'docs/product-facts.md', 'docs/design/copy-examples/interface/'),
    ],
  },
  6: {
    name: 'The README',
    reads: [
      ...COMMON,
      'skills/create-readme/SKILL.md',
      'skills/improve-readme/SKILL.md',
      'docs/engine/create.md',
      'docs/engine/saved-run.md',
      'docs/engine/setup.md',
      'docs/engine/assessments.md',
      'docs/readme/',
      'setup/templates/readme-PRODUCT.template.md',
      'setup/templates/readme-DESIGN.template.md',
      'setup/templates/readme-everyday.template.md',
      ...fixture('README.md', 'CLAUDE.md', 'docs/readme/', 'docs/product-facts.md', 'app/PRODUCT.md'),
    ],
  },
  7: {
    name: 'A new app, and a new look for one',
    reads: [
      ...COMMON,
      'skills/create-app/SKILL.md',
      'docs/engine/create.md',
      'docs/engine/saved-run.md',
      'docs/engine/setup.md',
      'docs/engine/assessments.md',
      'docs/engine/refuse.md',
      'docs/engine/fixes.md',
      'docs/ui/create.md',
      'docs/ui/new-look.md',
      'docs/ui/new-look-screens.md',
      'docs/ui/setup.md',
      'docs/ui/core.md',
      'docs/settings.md',
      'setup/templates/ui-PRODUCT.template.md',
      'setup/templates/everyday.template.md',
      ...fixture('docs/product-facts.md', 'app/PRODUCT.md', 'site/src/styles/global.css'),
    ],
  },
};
