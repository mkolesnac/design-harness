/**
 * The dispatcher's tool table: one row per `design-harness <name>` command
 * that runs a program shipped in the plugin. A new tool is one new row.
 *
 *   name     the command name (today's script name: mock-shots, crop, …)
 *   run      how the program is started:
 *              'node' — `node <path> [args]` with the dispatcher's own Node
 *              'sh'   — `sh <path> [args]` (a shell script)
 *              'exec' — the file itself, which must be executable
 *   path     the program, relative to the plugin root
 *   summary  one line for `design-harness help`
 *   missing  optional: what to print when `path` is not in the plugin
 *
 * The program runs in the caller's working directory with the caller's
 * arguments and stdio; DESIGN_HARNESS_PLUGIN_ROOT is set to the plugin root.
 * Its exit code is the dispatcher's.
 */
export const TOOLS = [
  {
    name: 'context',
    run: 'node',
    path: 'tools/context/context.mjs',
    summary: "a surface's PRODUCT.md and DESIGN.md for an agent at a run's start, where they resolved from, and what the machine offers for pictures",
  },
  {
    name: 'concept-seed',
    run: 'node',
    path: 'tools/concept-seed/concept-seed.mjs',
    summary: "the deal: which of an agent's best three candidate structures for a site's page is drawn, reproducible from its key",
  },
  {
    name: 'critique-storage',
    run: 'node',
    path: 'tools/critique-storage/critique-storage.mjs',
    summary: "a run's dated critique snapshots, kept under .design-harness/critique/",
  },
  {
    name: 'generate-image',
    run: 'node',
    path: 'tools/generate-image/generate-image.mjs',
    summary: "a picture, or a batch of them at once, from OpenAI's image API, billed to the user's key, its prompt embedded",
  },
  {
    name: 'static-server',
    run: 'node',
    path: 'tools/static-server/static-server.mjs',
    summary: 'serve a folder of local pages over HTTP until stopped (prints its URL)',
  },
  {
    name: 'md-preview',
    run: 'node',
    path: 'tools/md-preview/md-preview.mjs',
    summary: "show a Markdown file as GitHub shows it on a repository's page (rendered by GitHub), captured in light and dark mode, or served for the owner",
  },
  {
    name: 'doc-rules',
    run: 'node',
    path: 'tools/doc-rules/doc-rules.mjs',
    summary: 'check a Markdown doc for people against the mechanical rules: quotes and dash asides, diagrams, image descriptions, links and jump links, dark versions, heading levels, picture size',
  },
  {
    name: 'readme-pictures',
    run: 'node',
    path: 'tools/readme-pictures/readme-pictures.mjs',
    summary: "make a README picture in GitHub's light and dark mode from one source in the README's colours (a drawn SVG, or a terminal session), and print its <picture>",
  },
  {
    name: 'mock-shots',
    run: 'node',
    path: 'tools/mock-shots/mock-shots.mjs',
    summary: 'screenshot mocks or a running site at the surface viewports: first screen, full page, slices, elements, filmstrips, a comparison sheet',
  },
  {
    name: 'login',
    run: 'node',
    path: 'tools/login/login.mjs',
    summary: "sign in to a ui surface once (as the account given, or by the owner in a browser) and save the browser state for this tree, which the browser tools load",
  },
  {
    name: 'app-shots',
    run: 'node',
    path: 'tools/app-shots/app-shots.mjs',
    summary: 'capture routes state by state at the surface\'s judging viewport, the dev chrome hidden',
  },
  {
    name: 'app-reel',
    run: 'node',
    path: 'tools/app-reel/app-reel.mjs',
    summary: "a hero video from the app itself: a scripted task recorded frame by frame in the real product, then set in a styled window, zoomed and cross-faded into a wide and a tall MP4 (needs ffmpeg)",
  },
  {
    name: 'interaction-check',
    run: 'node',
    path: 'tools/interaction-check/interaction-check.mjs',
    summary: 'use an interactive element of a page with the mouse, a finger, the keyboard and less motion asked for, and say what did not answer and what is not calm about it',
  },
  {
    name: 'measure',
    run: 'node',
    path: 'tools/measure/measure.mjs',
    summary: 'measure boxes, computed styles, text lines and sideways overflow on pages, at viewports or swept across widths',
  },
  {
    name: 'load-speed',
    run: 'node',
    path: 'tools/load-speed/load-speed.mjs',
    summary: "how fast a site's built pages load on a slow phone: when the main content is there, how far the page jumps, what is downloaded",
  },
  {
    name: 'crop',
    run: 'node',
    path: 'tools/crop/crop.mjs',
    summary: 'cut a region out of a picture (CSS px with --scale), or flatten a transparent one on a colour',
  },
  {
    name: 'page-mock',
    run: 'node',
    path: 'tools/page-mock/page-mock.mjs',
    summary: 'a static copy of a served page with elements swapped for candidate fragments',
  },
  {
    name: 'page-text',
    run: 'node',
    path: 'tools/page-text/page-text.mjs',
    summary: "a served page's words in rendered order: headings, links, landmarks, alt text, islands",
  },
  {
    name: 'link-check',
    run: 'node',
    path: 'tools/link-check/link-check.mjs',
    summary: 'follow every link of a running site: pages, pictures and files that do not answer, jump links that land nowhere, and (--external) addresses on other sites',
  },
  {
    name: 'page-set',
    run: 'node',
    path: 'tools/page-set/page-set.mjs',
    summary: 'the reading folders of a whole-page reading: one to three full pages cut into screens, in every order, keyed outside',
  },
  {
    name: 'option-sheet',
    run: 'node',
    path: 'tools/option-sheet/option-sheet.mjs',
    summary: "put a choice's pictures on one image, each option under its own head, each screen in proportion to the others, for the owner",
  },
  {
    name: 'show',
    run: 'node',
    path: 'tools/show/show.mjs',
    summary: "open a sheet or a picture on the owner's screen, and print its link line to paste before the question",
  },
  {
    name: 'lightest-pixel',
    run: 'node',
    path: 'tools/lightest-pixel/lightest-pixel.mjs',
    summary: "the lightest pixel of a region and its contrast against the surface's canvas colour (--stats, --grid)",
  },
  {
    name: 'contrast',
    run: 'node',
    path: 'tools/contrast/contrast.mjs',
    summary: 'WCAG contrast of hex colour pairs against the text, large/UI and ground floors, whether two strong hues clash, and whether the ground is too loud for running text',
  },
  {
    name: 'glare',
    run: 'node',
    path: 'tools/glare/glare.mjs',
    summary: 'how much of a screen is in loud colour, and its loud hues (--screen: a full-page capture, screen by screen)',
  },
  {
    name: 'depth',
    run: 'node',
    path: 'tools/depth/depth.mjs',
    summary: "a map of what is near and what is far in a picture (fal.ai's Depth Anything v2, billed to the user's key), for a picture drawn with depth",
  },
  {
    name: 'vision',
    run: 'node',
    path: 'tools/vision/vision.mjs',
    summary: 'a screenshot in lightness alone and as colour-blind eyes see it (protan, deutan, tritan), one picture per view',
  },
  {
    name: 'detect-overlay',
    run: 'node',
    path: 'tools/detect-overlay/detect-overlay.mjs',
    summary: "the detector (Impeccable's in-page script, carried in the plugin) on the pages of a running site: findings and overlay screenshots",
  },
  {
    name: 'site-walks',
    run: 'node',
    path: 'tools/site-walks/site-walks.mjs',
    summary: "find and walk each page's forms, step-by-step flows, header menus and disclosures, shooting every screen; never sends",
  },
  {
    name: 'blind-read',
    run: 'node',
    path: 'tools/blind-read/blind-read.mjs',
    summary: 'blind readings of pictures by `claude -p` readers that see only the question (shipped or your own) and the pictures',
  },
  {
    name: 'find-path',
    run: 'node',
    path: 'tools/find-path/find-path.mjs',
    summary: 'whether someone who has never seen the app finds where a thing is done: a blind reader names each press from a picture, and no press saves',
  },
  {
    name: 'blind-set',
    run: 'node',
    path: 'tools/blind-set/blind-set.mjs',
    summary: "sets of pictures to rank blind: ours, the craft bar's crops and drawn anchors, shuffled under neutral names, keyed outside (no design run uses it any more)",
  },
  {
    name: 'evaluate-copy',
    run: 'node',
    path: 'tools/evaluate-copy/evaluate-copy.mjs',
    summary: 'a blind native reading of copy, sentence by sentence or a screen\'s labels as a set (carried over from another language? written by a language model? how would a native write it?)',
  },
  {
    name: 'craft-bar',
    run: 'node',
    path: 'tools/craft-bar/craft-bar.mjs',
    summary: "the plugin's list of reference sites (list), how far a surface's reference sites go (ambition), and the computer's store of their captures: snapshot what is fresh, save what a run took, status",
  },
  {
    name: 'sellers',
    run: 'node',
    path: 'tools/sellers/sellers.mjs',
    summary: "the homepages of sellers like the project's, kept in the project with what an agent noted on each: list those still fresh, save what a run took",
  },
  {
    name: 'openai-usage',
    run: 'node',
    path: 'tools/openai-usage/openai-usage.mjs',
    summary: "what the project's OpenAI calls spent, from the ledger: Impeccable's generated images by day (and evaluator runs an older ledger holds)",
  },
  {
    name: 'image',
    run: 'node',
    path: 'tools/image/image.mjs',
    summary: "generate pictures through fal.ai in a style of the surface's image-styles record: styles, generate, adopt, train, animate, finish",
  },
  {
    name: 'prepare-web',
    run: 'node',
    path: 'tools/prepare-web/prepare-web.mjs',
    summary: "an approved picture as the WebP a page serves, its paper stretched to white for mix-blend-mode: multiply",
  },
  {
    name: 'footage',
    run: 'node',
    path: 'tools/footage/footage.mjs',
    summary: "a video section's loop from footage: one stretch closed with no jump, a wide and a tall cut under their budgets, posters and frames (needs ffmpeg)",
  },
  {
    name: 'composite-masked',
    run: 'node',
    path: 'tools/composite-masked/composite-masked.mjs',
    summary: 'put clips back into their still, let through only where the animated thing moves (needs ffmpeg)',
  },
  {
    name: 'nbsp-diff',
    run: 'node',
    path: 'tools/nbsp-diff/nbsp-diff.mjs',
    summary: "which changed files of the surface's source (srcGlob) lost non-breaking spaces against a git ref",
  },
  {
    name: 'sync-check',
    run: 'node',
    path: 'tools/sync-check/sync-check.mjs',
    summary: 'whether the app changed since each marketing site was last checked against it, and the repository since its README was; and the record a catch-up leaves',
  },
  {
    name: 'run',
    run: 'node',
    path: 'tools/run/run.mjs',
    summary: "save a creation's work after each step, so a later session can go on with it, and keep a Mac awake meanwhile: start, save, list, resume, pause, finish, discard; and merge any run's branch into the main tree's",
  },
  {
    name: 'discard',
    run: 'node',
    path: 'tools/discard/discard.mjs',
    summary: "take a site or a README away for a new one in its place: its tracked files, its own records and its settings entry deleted in one commit, the files that publish it kept (--dry-run lists what goes)",
  },
  {
    name: 'wait-files',
    run: 'node',
    path: 'tools/wait-files/wait-files.mjs',
    summary: 'wait in one plain command, at most 270 seconds, until one of the named files exists: how a deputy waits on the agents it started',
  },
];
