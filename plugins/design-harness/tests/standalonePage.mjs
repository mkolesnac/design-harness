/**
 * A built page as one folder that says nothing of how it was made, for `calibrate.mjs`: `index.html`
 * and every file it loads in `a/`, named by its content and addressed by a relative path. The two
 * sides of a comparison build a page in unlike ways (a site's build, a folder of plain files), and
 * both are shown in this one form. It looks and works as the page does:
 *
 * - a stylesheet or a font from another host is fetched and kept beside the page, since the private
 *   page a cloud session publishes loads nothing from elsewhere;
 * - a module is bundled into one plain script;
 * - comments, the generator's name, a framework's marks and the words an image tool leaves inside a
 *   picture are gone;
 * - a link to another page of the site goes nowhere (`#not-built`), and a form sends nothing.
 *
 * `postcss` and `rolldown` come with `vitest`, the one development dependency.
 */
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, extname, join, relative, resolve } from 'node:path';
import postcss from 'postcss';
import { rolldown } from 'rolldown';
import { minifySync } from 'rolldown/utils';

const ELSEWHERE = /^(https?:)?\/\//;
const NO_FILE = /^(data:|blob:|https?:|\/\/|mailto:|tel:|javascript:|#)/;
const FONT_TYPES = { 'font/woff2': '.woff2', 'font/woff': '.woff', 'font/ttf': '.ttf' };
const LOADED_BY_SCRIPTS = /\.(png|jpe?g|webp|avif|svg|mp4|webm|woff2?|json|glb|gif|gpx|geojson|csv|txt)$/i;
/** A browser's name: a font service answers it with the format a browser takes. */
const BROWSER = { 'user-agent': 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/144.0 Safari/537.36' };

/** A text without the names that say what built it. */
export const unnamed = (text) => text
  .replace(/data-astro-cid-/g, 'data-c-')
  .replace(/\bastro-(?=[a-z0-9]{8}\b)/g, 'c-')
  .replace(/\s?data-astro-[\w-]+(?:="[^"]*")?/g, '')
  .replace(/--tw-/g, '--v-')
  .replace(/\bastro:/g, 'page:')
  .replace(/\bastro-/g, 'c-')
  .replace(/\bhome-?[1-9](?![0-9])/g, 'page')
  .replace(/\bdesign-harness\b/g, 'page');

/** A PNG, JPEG or WebP without the words written inside it. */
export function bare(b) {
  if (b.length > 8 && b.readUInt32BE(0) === 0x89504e47) {
    const kept = [b.subarray(0, 8)];
    for (let i = 8; i < b.length;) {
      const end = i + 12 + b.readUInt32BE(i);
      if (!['tEXt', 'iTXt', 'zTXt', 'eXIf', 'caBX', 'tIME'].includes(b.toString('latin1', i + 4, i + 8))) kept.push(b.subarray(i, end));
      i = end;
    }
    return Buffer.concat(kept);
  }
  if (b[0] === 0xff && b[1] === 0xd8) {
    const kept = [b.subarray(0, 2)];
    let i = 2;
    while (i < b.length && b[i] === 0xff && b[i + 1] !== 0xda) {
      const size = b.readUInt16BE(i + 2) + 2;
      if (![0xfe, 0xe1, 0xeb, 0xed].includes(b[i + 1])) kept.push(b.subarray(i, i + size));
      i += size;
    }
    return Buffer.concat([...kept, b.subarray(i)]);
  }
  if (b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 12) === 'WEBP') {
    const kept = [];
    for (let i = 12; i + 8 <= b.length;) {
      const size = b.readUInt32LE(i + 4);
      const end = i + 8 + size + (size & 1);
      if (!['EXIF', 'XMP '].includes(b.toString('latin1', i, i + 4))) kept.push(Buffer.from(b.subarray(i, end)));
      i = end;
    }
    const extended = kept.find((c) => c.toString('latin1', 0, 4) === 'VP8X');
    if (extended) extended[8] &= ~0x0c; // it no longer says that it holds them
    const body = Buffer.concat(kept);
    const head = Buffer.alloc(12);
    head.write('RIFF', 0);
    head.writeUInt32LE(body.length + 4, 4);
    head.write('WEBP', 8);
    return Buffer.concat([head, body]);
  }
  return b;
}

/** `text` with every match of `re` replaced by what `fn`, which may wait, makes of it. */
async function swap(text, re, fn) {
  let out = '';
  let at = 0;
  for (const m of [...text.matchAll(re)]) {
    out += text.slice(at, m.index) + (await fn(m));
    at = m.index + m[0].length;
  }
  return out + text.slice(at);
}

const filesUnder = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => {
  if (e.name.startsWith('.') || e.name === 'node_modules') return [];
  return e.isDirectory() ? filesUnder(join(dir, e.name)) : [join(dir, e.name)];
});
const attribute = (tag, name) => tag.match(new RegExp(`\\s${name}=["']?([^"'\\s>]+)`))?.[1];

/**
 * Writes the page to the folder `out`, emptied first. `root` is the folder an address starting with
 * `/` is found in; `last` is HTML to stand last in the page. Returns what the page names and nothing
 * holds: each is a picture, a font or a script the page does without.
 */
export async function standalone({ page, root, out, last = '', fetch: get = globalThis.fetch }) {
  const dir = dirname(resolve(page));
  const site = resolve(root);
  const missing = new Set();
  const made = new Map();
  rmSync(out, { recursive: true, force: true });
  mkdirSync(join(out, 'a'), { recursive: true });

  const find = (address, base) => {
    if (!address || NO_FILE.test(address)) return null;
    let path = address.replace(/&amp;/g, '&').split(/[?#]/)[0];
    try {
      path = decodeURIComponent(path);
    } catch { /* it is no encoded address: taken as written */ }
    if (!path) return null;
    const file = path.startsWith('/') ? join(site, path) : resolve(base, path);
    return existsSync(file) && statSync(file).isFile() ? file : null;
  };
  const put = (content, ext) => {
    const bytes = Buffer.from(content);
    const mark = bytes.toString('latin1', 0, 4);
    const name = createHash('sha1').update(bytes).digest('hex').slice(0, 10) + ({ wOF2: '.woff2', wOFF: '.woff' }[mark] ?? ext);
    writeFileSync(join(out, 'a', name), bytes);
    return name;
  };
  const asset = (file) => {
    if (!made.has(file)) {
      const ext = extname(file).toLowerCase();
      const content = ext === '.svg'
        ? unnamed(readFileSync(file, 'utf8').replace(/<!--[\s\S]*?-->/g, '').replace(/<metadata[\s\S]*?<\/metadata>/g, ''))
        : bare(readFileSync(file));
      made.set(file, put(content, ext));
    }
    return made.get(file);
  };
  const web = async (address) => {
    const url = address.replace(/^\/\//, 'https://').replace(/&amp;/g, '&');
    const answer = await get(url, { headers: BROWSER });
    if (!answer.ok) throw new Error(`${url} answered ${answer.status}`);
    return answer;
  };

  /** A stylesheet's text, its imports put in. `to` is the way from where it will stand to `a/`. */
  async function css(text, base, to) {
    const tree = postcss.parse(text);
    tree.walkComments((c) => { c.remove(); });
    tree.walkDecls((d) => {
      if (d.value.includes('/*')) d.value = d.value.replace(/\/\*[\s\S]*?\*\//g, '');
      delete d.raws.value;
      if (d.raws.important) d.raws.important = ' !important';
    });
    const whole = await swap(tree.toString(), /@import\s+(?:url\()?\s*["']?([^"')]+)["']?\s*\)?([^;]*);/g, async ([all, address]) => {
      if (ELSEWHERE.test(address)) return css(await (await web(address)).text(), address, to);
      const file = find(address, base);
      if (file) return css(readFileSync(file, 'utf8'), dirname(file), to);
      missing.add(address);
      return all;
    });
    return unnamed(await swap(whole, /url\(\s*(?:"([^"]*)"|'([^']*)'|([^"')\s]+))\s*\)/g, async ([all, a, b, c]) => {
      let address = a ?? b ?? c;
      if (/^data:|^#/.test(address)) return all;
      if (/^https?:/.test(base) && !/^https?:/.test(address)) address = new URL(address, base).href;
      if (ELSEWHERE.test(address)) {
        if (!made.has(address)) {
          const answer = await web(address);
          const ext = FONT_TYPES[answer.headers.get('content-type')] || extname(new URL(address, 'https://x').pathname) || '.bin';
          made.set(address, put(Buffer.from(await answer.arrayBuffer()), ext));
        }
        return `url("${to}${made.get(address)}")`;
      }
      const file = find(address, base);
      if (file) return `url("${to}${asset(file)}")`;
      missing.add(address);
      return all;
    }));
  }

  const loadable = filesUnder(site).filter((f) => LOADED_BY_SCRIPTS.test(f));
  /** A script's text, the files it names by a whole address moved with it. */
  const script = (text) => {
    let moved = minifySync('x.js', text, { module: false, compress: false, mangle: false, codegen: { removeWhitespace: true, legalComments: 'none' } }).code;
    for (const file of loadable) {
      const near = relative(dir, file);
      for (const name of new Set([`/${relative(site, file)}`, `./${near}`, near])) {
        for (const q of ['"', "'", '`']) if (moved.includes(q + name + q)) moved = moved.split(q + name + q).join(`"a/${asset(file)}"`);
      }
    }
    return unnamed(moved);
  };
  const bundled = async (file) => {
    const bundle = await rolldown({ input: file, logLevel: 'silent' });
    return (await bundle.generate({ format: 'iife', codeSplitting: false, minify: false, comments: false })).output[0].code;
  };

  let html = readFileSync(page, 'utf8')
    .replace(/<!--(?!\[if)[\s\S]*?-->/g, '')
    .replace(/<meta[^>]*name=["']?generator["']?[^>]*>/gi, '')
    .replace(/<link\b[^>]*rel=["']?(?:preload|modulepreload|preconnect|dns-prefetch|prefetch|canonical|manifest|sitemap)["']?[^>]*>/gi, '')
    .replace(/<meta[^>]*(?:property|name)=["'](?:og|twitter):[^>]*>/gi, '');

  // Styles and scripts are set aside while the page's own tags are gone through.
  const aside = [];
  const hold = (text) => `\u0001${aside.push(text) - 1}\u0002`;
  html = await swap(html, /<style\b([^>]*)>([\s\S]*?)<\/style>/g, async (m) => hold(`<style>${await css(m[2], dir, 'a/')}</style>`));
  html = await swap(html, /<script\b([^>]*)>([\s\S]*?)<\/script>/g, async ([all, tag, text]) => {
    const src = attribute(tag, 'src');
    const type = attribute(tag, 'type');
    const isModule = type === 'module';
    if (type && !isModule && !/javascript/.test(type)) return hold(unnamed(all));
    const when = isModule || /\bdefer\b/.test(tag) ? ' defer' : /\basync\b/.test(tag) ? ' async' : '';
    if (src) {
      if (ELSEWHERE.test(src)) return hold(`<script src="a/${put(unnamed(await (await web(src)).text()), '.js')}"${when}></script>`);
      const file = find(src, dir);
      if (!file) {
        missing.add(src);
        return '';
      }
      return hold(`<script src="a/${put(script(isModule ? await bundled(file) : readFileSync(file, 'utf8')), '.js')}"${when}></script>`);
    }
    if (!text.trim()) return '';
    if (!isModule) return hold(`<script>${script(text).replace(/<\/script/g, '<\\/script')}</script>`);
    const written = join(dir, '.inline-module.mjs');
    writeFileSync(written, text);
    try {
      return hold(`<script src="a/${put(script(await bundled(written)), '.js')}" defer></script>`);
    } finally {
      rmSync(written);
    }
  });

  html = await swap(html, /<link\b[^>]*>/gi, async ([tag]) => {
    const href = attribute(tag, 'href');
    const file = find(href, dir);
    if (/stylesheet/.test(tag)) {
      const media = tag.match(/media=["']([^"']+)/)?.[1];
      let text;
      if (ELSEWHERE.test(href)) text = await css(await (await web(href)).text(), href.replace(/^\/\//, 'https://').replace(/&amp;/g, '&'), '');
      else if (file) text = await css(readFileSync(file, 'utf8'), dirname(file), '');
      else {
        missing.add(href);
        return '';
      }
      return `<link rel="stylesheet" href="a/${put(text, '.css')}"${media && media !== 'print' ? ` media="${media}"` : ''}>`;
    }
    if (/icon/.test(tag) && !href?.startsWith('data:')) return file ? `<link rel="icon" href="a/${asset(file)}">` : '';
    return tag;
  });
  const moved = (address) => {
    const file = find(address, dir);
    if (!file) missing.add(address);
    return file ? `a/${asset(file)}` : address;
  };
  html = await swap(html, /\s(srcset|imagesrcset)=(?:"([^"]*)"|'([^']*)')/g, async ([all, name, a, b]) => {
    const list = (a ?? b).trim();
    if (/data:/.test(list)) return all;
    return ` ${name}="${list.split(/,\s+/).map((one) => {
      const [address, ...size] = one.trim().split(/\s+/);
      return [moved(address), ...size].join(' ');
    }).join(', ')}"`;
  });
  html = await swap(html, /<(?:img|source|video|audio|image|input|use|object|embed|iframe)\b[^>]*>/g, ([tag]) =>
    swap(tag, /\s(src|poster|href|xlink:href|data)=(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g, async ([all, name, a, b, c]) => {
      const address = a ?? b ?? c;
      if (!address || /^(data:|#|blob:)/.test(address)) return all;
      return ` ${name}="${moved(address)}"`;
    }));
  html = await swap(html, /\sstyle=(?:"([^"]*url\([^"]*)"|'([^']*url\([^']*)')/g, async ([, a, b]) => {
    const style = (a ?? b).replace(/&quot;|&#34;/g, '"').replace(/&#39;/g, "'");
    const done = await swap(style, /url\(\s*["']?([^"')]+)["']?\s*\)/g, async ([all, address]) => (/^(data:|#)/.test(address) ? all : `url(${moved(address)})`));
    return ` style="${done.replace(/"/g, '&quot;')}"`;
  });
  html = await swap(html, /\s(data-[\w-]+)="([^"\s]+\.(?:png|jpe?g|webp|avif|mp4|webm|svg|json|gpx))"/g, async ([all, name, address]) => {
    const file = find(address, dir);
    return file ? ` ${name}="a/${asset(file)}"` : all;
  });
  html = await swap(html, /(<(?:a|area)\b[^>]*?\shref=)(?:"([^"]*)"|'([^']*)'|([^\s>"']+))/g, async ([, start, a, b, c]) => {
    const address = a ?? b ?? c ?? '';
    if (/^(mailto:|tel:|https?:|#.)/.test(address)) return `${start}"${address}"`;
    const part = address.match(/^(?:\.?\/?|(?:\.\/)?index\.html|\/?home-\d+\/?)#(.+)$/);
    if (part) return `${start}"#${part[1]}"`;
    return `${start}"${/^(#|\/|\.\/|(?:\.\/)?index\.html|\/?home-\d+\/?|)$/.test(address) ? '#top' : '#not-built'}"`;
  });
  html = unnamed(html.replace(/(<form\b[^>]*?)\saction=(?:"[^"]*"|'[^']*'|[^\s>]+)/g, '$1'))
    .replace(/\u0001(\d+)\u0002/g, (_, i) => aside[i]);
  const end = html.toLowerCase().lastIndexOf('</body>');
  html = end < 0 ? html + last : html.slice(0, end) + last + html.slice(end);
  writeFileSync(join(out, 'index.html'), html);
  return [...missing];
}
