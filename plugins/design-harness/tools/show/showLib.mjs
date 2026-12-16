// Pure half of `design-harness show` (`show.mjs`), tested by `show.test.mjs`.

/**
 * The arguments: `<file>[::<label>] …`, or `--drop <file> …`. Returns
 * `{ files: [{ path, label }], drop }` or `{ error }`.
 */
export function parseShowArgs(argv) {
  const files = [];
  let drop = false;
  for (const arg of argv) {
    if (arg === '--drop') drop = true;
    else if (arg.startsWith('--')) return { error: `unknown option ${arg}` };
    else {
      const at = arg.lastIndexOf('::');
      const path = at > 0 ? arg.slice(0, at) : arg;
      const label = at > 0 ? arg.slice(at + 2).trim() : '';
      if (!path) return { error: `no file in "${arg}"` };
      files.push({ path, label });
    }
  }
  if (files.length === 0) return { error: 'name at least one file' };
  if (drop && files.some((f) => f.label)) return { error: '--drop takes files, not labels' };
  return { files, drop };
}

/**
 * The markdown link line for one file, its target the absolute path in one piece: in
 * angle brackets where the path holds a space or a bracket, which would end a bare one.
 */
export function linkLine(absPath, label) {
  const text = (label || absPath.split('/').pop()).replace(/([[\]])/g, '\\$1');
  const target = /[\s()<>]/.test(absPath) ? `<${absPath.replace(/>/g, '%3E')}>` : absPath;
  return `[${text}](${target})`;
}

/**
 * Why nothing is opened, or null where the pictures are opened: no one sees a window in
 * a cloud session or an unattended one (`claude -p`: a trial, a dry run), and
 * `DESIGN_HARNESS_NO_OPEN=1` turns it off for a maintainer's own checks.
 */
export function whyNotOpened(env) {
  if (env.CLAUDE_CODE_REMOTE === 'true') return 'a cloud session';
  if (env.CLAUDE_CODE_SESSION_ATTENDED === '0') return 'an unattended session';
  if (env.DESIGN_HARNESS_NO_OPEN === '1') return 'DESIGN_HARNESS_NO_OPEN=1';
  return null;
}

/**
 * Whether `show` opens the file: a picture only. A page would open in the owner's own
 * browser, which a run never uses (`docs/engine/steps.md` → 2 and 4); it gets its link line.
 */
export function isPicture(path) {
  return /\.(png|jpe?g|webp|gif)$/i.test(path);
}

/** The command that opens a file in the system's default app for its kind. */
export function openerCommand(platform, absPath) {
  if (platform === 'darwin') return { cmd: 'open', args: [absPath] };
  if (platform === 'win32') return { cmd: 'cmd', args: ['/c', 'start', '""', absPath] };
  return { cmd: 'xdg-open', args: [absPath] };
}
