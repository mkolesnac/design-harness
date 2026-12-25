/**
 * The plugin's defaults: every value that was a profile key in 1.0.0 and is no
 * setting in 2.0.0, the records layout a surface's records follow, and the web
 * frameworks `design-harness setup` recognises. `docs/settings.md` documents each
 * one; `config show` prints them as `defaults`.
 *
 * Plain data only, so `config show` can print it.
 */

/** The settings file's version this plugin reads and `setup` writes. */
export const SETTINGS_VERSION = 2;

/**
 * The records layout: each record's place under the surface's records folder,
 * whether it is a file or a folder, and how `config show` treats its absence:
 * `error` (the run cannot judge without it), `warn` (a fallback applies, named in
 * docs/settings.md), `none` (absent is normal until a run fills it). `kinds` limits
 * a record to surfaces of those kinds, `warnKinds` its warning to some of them.
 * `group` names the folder override that
 * moves a group of records together (`recordPaths.audience`).
 */
export const RECORDS = {
  product: { path: 'PRODUCT.md', want: 'file', absent: 'error' },
  design: { path: 'DESIGN.md', want: 'file', absent: 'warn' },
  identity: { path: 'IDENTITY.md', want: 'file', absent: 'warn', kinds: ['site'] },
  facts: { path: 'product-facts.md', want: 'file', absent: 'warn', kinds: ['site', 'ui'], warnKinds: ['site'] },
  personas: { path: 'audience/personas.md', want: 'file', absent: 'warn', group: 'audience', kinds: ['site'] },
  voice: { path: 'audience/voice.md', want: 'file', absent: 'none', group: 'audience', kinds: ['site', 'ui'] },
  reader: { path: 'audience/reader.md', want: 'file', absent: 'warn', group: 'audience', kinds: ['site'] },
  calibration: { path: 'calibration', want: 'dir', absent: 'warn', kinds: ['site', 'ui'] },
  copyExamples: { path: 'copy-examples', want: 'dir', absent: 'none', kinds: ['site', 'ui'] },
  imageStyles: { path: 'image-styles', want: 'dir', absent: 'none', kinds: ['site', 'ui'] },
};

/** Folder overrides: a `recordPaths` key that moves several records at once. */
export const RECORD_GROUPS = {
  audience: { folder: 'audience', records: ['personas', 'voice', 'reader'] },
};

/** Every key `recordPaths` takes. */
export const RECORD_PATH_KEYS = [...Object.keys(RECORDS), ...Object.keys(RECORD_GROUPS)];

/** The kinds of surface: a marketing site, any other web surface, a repository's README. */
export const KINDS = ['site', 'ui', 'readme'];

/** The command that works on a surface of each kind, and sets one up that has no records yet. */
export const IMPROVE_COMMANDS = { site: '/design-harness:improve-site', ui: '/design-harness:improve-app', readme: '/design-harness:improve-readme' };

export const DEFAULTS = {
  /** A surface's URL when the settings file gives none; {port} is the run's free port. */
  url: 'http://localhost:{port}',
  /** The viewports, by kind of surface. `judging` is one of `default`. */
  viewports: {
    site: { default: ['1366x768', '390x844'], judging: '1366x768', wide: ['1920x1080', '3840x2160'], owner: [] },
    ui: { default: ['1440x900', '390x844'], judging: '1440x900', wide: [], owner: [] },
    readme: { default: ['1280x800', '390x844'], judging: '1280x800', wide: [], owner: [] },
  },
  /** The page's ground when DESIGN.md's frontmatter names no canvas colour. */
  canvasHex: '#ffffff',
  /** The DESIGN.md frontmatter colour tokens read as the canvas, first found wins. */
  canvasTokens: ['canvas', 'background', 'surface', 'paper', 'ground'],
  /** The homepage's page name, and the capture sample of a review of the whole site. */
  indexPage: 'index',
  samplePages: ['index'],
  facts: {
    /** The product facts' stamp line; named groups `date` and, where a commit is named, `sha`. */
    stampPattern: 'Verified (?:against the code|by the owner): (?<date>\\d{4}-\\d{2}-\\d{2})(?:, at commit (?<sha>[0-9a-f]+))?',
    /** The line a catch-up writes for its site: what the site's pages were last checked against. */
    sitePattern: 'Site (?<site>\\S+) checked against these facts: (?<date>\\d{4}-\\d{2}-\\d{2})(?:, at commit (?<sha>[0-9a-f]+))?',
    /** The section of the facts the product's one paragraph is read from. */
    paragraphSection: '## In one paragraph',
    /** Where there is no `ui` surface to compare the stamp's commit with, a stamp this old is reported. */
    maxAgeDays: 60,
  },
  voice: { maxAgeMonths: 2 },
  calibration: {
    verdictFolders: ['approved', 'references', 'too-quiet', 'too-loud', 'too-analogue', 'wireframe-like', 'anchors'],
  },
  craftBar: {
    /** The heading PRODUCT.md lists the craft bar under (matched by its start). */
    section: 'The craft bar',
    maxAgeDays: 30,
    minCrops: 6,
    minCropSites: 2,
    /**
     * The reference sites a new site's craft bar is taken from (`design-harness craft-bar
     * list`): each looked at whole, tried as a visitor and approved by the plugin's owner.
     * They measure finish and are never a style to copy. `tone` is how strong the colour is
     * (`quiet`, `bold`), `reach` how far the look goes (`close` to what visitors know from
     * other sites, or its `own`); `css` hides a dialog that offers no refusal.
     * What it takes to change the list: `docs/maintaining.md` → „The list of reference sites".
     */
    collection: [
      { site: 'linear.app', sells: 'planning software', tone: 'quiet', reach: 'close' },
      { site: 'granola.ai', sells: 'a meeting notes app', tone: 'quiet', reach: 'close' },
      { site: 'withpanacea.com', sells: 'help with medical approvals', tone: 'quiet', reach: 'close' },
      { site: 'eightsend.com', sells: 'marketing software', tone: 'quiet', reach: 'close' },
      { site: 'oxide.computer', sells: 'servers with cloud software', tone: 'quiet', reach: 'own' },
      { site: 'daylightcomputer.com', sells: 'a paper-like tablet', tone: 'quiet', reach: 'own' },
      { site: 'stripe.com', sells: 'payments software', tone: 'bold', reach: 'close' },
      { site: 'clay.com', sells: 'sales software', tone: 'bold', reach: 'own', css: '#transcend-consent-manager{display:none!important}' },
      { site: 'play.date', sells: 'a handheld game console', tone: 'bold', reach: 'own' },
      { site: 'graza.co', sells: 'olive oil', tone: 'bold', reach: 'own' },
    ],
  },
  copy: {
    model: 'claude-opus-5-5',
    maxRequests: 150,
    readerSection: '## Users',
    voiceSection: '### Voice',
  },
  images: { clipCap: 2 },
  /** A video section's files (`design-harness footage`): each of a cut's WebM and MP4, in kilobytes. */
  video: { wideKB: 3000, tallKB: 1500 },
  /** PRODUCT.md's section of project-specific rules every run of the surface follows. */
  instructionsSection: 'Design-run instructions',
  readme: {
    /** The file a `readme` surface's run works on, in the surface's root (its case ignored). */
    file: 'README.md',
    /** The heading of PRODUCT.md that makes a records folder a README's (matched by its start, at level 2 or 3). */
    readerSection: 'Who reads the README',
    /** Where a run puts the pictures it makes, under the surface's records folder. */
    pictures: 'pictures',
    /** The largest picture file a README run commits, in kilobytes. */
    maxPictureKB: 500,
    /** The width of GitHub's README column on a repository's page at the judging viewport, in CSS pixels. */
    columnWidth: 830,
  },
  /**
   * The detector's rules switched off (`design-harness detect-overlay`): `off` on
   * every surface's pages, a taste check that calls a page's colours AI-made
   * (purple, violet or cyan gradients and accents, neon on a dark ground), which
   * a site's look may well hold; `offOnUi` besides on a `ui` surface's pages, taste
   * checks for marketing pages that called an app's plain, consistent screens defects.
   */
  detector: { off: ['ai-color-palette'], offOnUi: ['overused-font', 'monotonous-spacing'] },
  /** The package.json scripts `setup` takes as a surface's checks, in this order. */
  checkScripts: ['check', 'typecheck', 'lint', 'test', 'build'],
};

/**
 * The web frameworks `setup` recognises in a package.json's dependencies, most
 * specific first (a Remix or SvelteKit app depends on Vite too). `preset` names
 * lib/frameworks/<preset>.mjs; `pages` are the folders, under the surface's root,
 * that hold one file or folder per route, first found wins.
 */
export const WEB_FRAMEWORKS = [
  { name: 'astro', deps: ['astro'], preset: 'astro', pages: ['src/pages'] },
  { name: 'next', deps: ['next'], preset: 'none', pages: ['src/app', 'app', 'src/pages', 'pages'] },
  { name: 'nuxt', deps: ['nuxt'], preset: 'none', pages: ['pages', 'app/pages'] },
  { name: 'sveltekit', deps: ['@sveltejs/kit'], preset: 'none', pages: ['src/routes'] },
  { name: 'remix', deps: ['@remix-run/react', '@remix-run/dev', '@remix-run/node', '@react-router/dev'], preset: 'none', pages: ['app/routes'] },
  { name: 'vite', deps: ['vite'], preset: 'none', pages: ['src/routes', 'src/pages', 'src/app'] },
];

/** The folders searched for routes when the framework names none that exist. */
export const ROUTE_FOLDERS = ['src/pages', 'src/routes', 'src/app', 'app/routes', 'app', 'pages', 'routes'];

/** The framework of a package.json (its dependencies and devDependencies), or null. */
export function frameworkOf(pkg) {
  if (!pkg || typeof pkg !== 'object') return null;
  const deps = { ...(pkg.dependencies || {}), ...(pkg.devDependencies || {}) };
  return WEB_FRAMEWORKS.find((f) => f.deps.some((d) => d in deps)) ?? null;
}
