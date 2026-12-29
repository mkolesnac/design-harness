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
 * a record to surfaces of those kinds.
 */
export const RECORDS = {
  product: { path: 'PRODUCT.md', want: 'file', absent: 'error' },
  design: { path: 'DESIGN.md', want: 'file', absent: 'warn' },
  calibration: { path: 'calibration', want: 'dir', absent: 'warn', kinds: ['ui'] },
  copyExamples: { path: 'copy-examples', want: 'dir', absent: 'none', kinds: ['ui'] },
};

/** Every key `recordPaths` takes. */
export const RECORD_PATH_KEYS = Object.keys(RECORDS);

/**
 * The kinds of surface: a product's app, or another web surface people use; a repository's
 * README. A marketing website is none: each one is whole in its own folder (docs/settings.md →
 * „Websites").
 */
export const KINDS = ['ui', 'readme'];

/** The command that works on a surface of each kind, and sets one up that has no records yet. */
export const IMPROVE_COMMANDS = { ui: '/design-harness:improve-app', readme: '/design-harness:improve-readme' };

/** The line in the `CLAUDE.md` of a website `/design-harness:create-site` made, by which `setup` tells it. */
export const SITE_MARK = '<!-- design-harness:site -->';

export const DEFAULTS = {
  /** A surface's URL when the settings file gives none; {port} is the run's free port. */
  url: 'http://localhost:{port}',
  /** The viewports, by kind of surface, and a website's (`--site`). `judging` is one of `default`. */
  viewports: {
    site: { default: ['1366x768', '390x844'], judging: '1366x768', wide: ['1920x1080', '3840x2160'], owner: [] },
    ui: { default: ['1440x900', '390x844'], judging: '1440x900', wide: [], owner: [] },
    readme: { default: ['1280x800', '390x844'], judging: '1280x800', wide: [], owner: [] },
  },
  /** The page's ground when DESIGN.md's frontmatter names no canvas colour. */
  canvasHex: '#ffffff',
  /** The DESIGN.md frontmatter colour tokens read as the canvas, first found wins. */
  canvasTokens: ['canvas', 'background', 'surface', 'paper', 'ground'],
  calibration: {
    verdictFolders: ['approved', 'references', 'too-quiet', 'too-loud', 'too-analogue', 'wireframe-like'],
  },
  copy: {
    model: 'claude-opus-5-5',
    maxRequests: 150,
  },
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
