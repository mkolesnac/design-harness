import { existsSync, mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { inflateSync } from 'node:zlib';

import { afterEach, describe, expect, test } from 'vitest';

import {
  DEFAULT_MODEL,
  base64Decode,
  batchArgs,
  isUrl,
  parseSize,
  pngFake,
  runGenerateImage,
  sniffedType,
  svgFake,
  urlFileName,
} from './generate-image.mjs';

// The 4x1 RGBA PNG (clear, partial, near-opaque and opaque pixels) the engine's own tests answer with.
const PNG_B64 = 'iVBORw0KGgoAAAANSUhEUgAAAAQAAAABCAYAAAD5PA/NAAAAGklEQVR4nGP4////f7mAigYGBgaG/////wMAUdQJXhk2RAEAAAAASUVORK5CYII=';
const PNG = Buffer.from(PNG_B64, 'base64');

const dirs = [];
afterEach(() => {
  for (const d of dirs.splice(0)) rmSync(d, { recursive: true, force: true });
});
function tempDir() {
  const d = mkdtempSync(join(tmpdir(), 'dh-generate-image-'));
  dirs.push(d);
  return d;
}

/** A fetch that records every request and answers from `respond(url, init)`. */
function stubFetch(respond) {
  const seen = [];
  const fetch = async (url, init = {}) => {
    const body = init.body === undefined ? Buffer.alloc(0) : Buffer.from(init.body);
    seen.push({ url, method: init.method ?? 'GET', headers: init.headers ?? {}, body });
    return respond(url, init);
  };
  return { fetch, seen };
}
const imageResponse = () => new Response(JSON.stringify({ data: [{ b64_json: PNG_B64 }] }), { status: 200 });

async function run(args, { env = { OPENAI_API_KEY: 'sk-test' }, cwd = tempDir(), fetch, sleep } = {}) {
  let stdout = '';
  let stderr = '';
  const stub = fetch ?? stubFetch(() => imageResponse());
  const code = await runGenerateImage(args, {
    cwd,
    env,
    out: (t) => (stdout += t),
    err: (t) => (stderr += t),
    fetch: stub.fetch,
    sleep,
  });
  return { code, stdout, stderr, cwd, seen: stub.seen };
}

describe('argument errors', () => {
  test('refuse before any request and write nothing', async () => {
    const cases = [
      [[], ['--prompt', 'p', '--out', 'a.png'], 'generate-image: OPENAI_API_KEY is not set; use the harness-native image tool instead.\n'],
      [undefined, ['--prompt', 'p'], 'generate-image: --prompt (or --prompt-file) and --out are required.\n'],
      [undefined, ['--out', 'a.png'], 'generate-image: --prompt (or --prompt-file) and --out are required.\n'],
      [undefined, ['--prompt', '--out', 'a.png'], 'generate-image: --prompt (or --prompt-file) and --out are required.\n'],
      [undefined, ['--prompt-file', 'nope.txt', '--out', 'a.png'], "Error: ENOENT: no such file or directory, open 'nope.txt'\n"],
      [undefined, ['--prompt', 'p', '--out', 'a.png', '--ref', 'gone.png'], "Error: ENOENT: no such file or directory, open 'gone.png'\n"],
    ];
    for (const [env, args, message] of cases) {
      const r = await run(args, env ? { env: {} } : {});
      expect([r.code, r.stdout, r.stderr]).toEqual([1, '', message]);
      expect(r.seen).toEqual([]);
      expect(readdirSync(r.cwd)).toEqual([]);
    }
  });

  test('an invalid --background fails before the key is even looked at', async () => {
    for (const flags of [
      ['--background'],
      ['--background', 'white'],
      ['--background', 'transparent', '--out', 'cutout.jpg'],
      ['--background', 'opaque', '--out', 'hero.webp'],
      ['--background', 'auto', '--out', 'hero.svg'],
    ]) {
      const r = await run(flags, { env: {} });
      expect(r.code).toBe(1);
      expect(r.stderr).toContain('--background');
      expect(r.stderr).not.toContain('OPENAI_API_KEY');
    }
    expect((await run(['--background', 'white'], { env: {} })).stderr).toBe('generate-image: --background must be transparent, opaque, or auto.\n');
    expect((await run(['--prompt', 'p', '--background', 'auto', '--out', 'a.jpg'])).stderr).toBe('generate-image: --background requires a .png --out path.\n');
  });
});

describe('the fake mode (DESIGN_HARNESS_IMAGE_FAKE)', () => {
  const env = { DESIGN_HARNESS_IMAGE_FAKE: '1' };

  test('draws a synthetic PNG at the asked size, with no request and no key, even for a URL ref', async () => {
    const r = await run(['--prompt', 'A calm invoice list', '--out', 'comp.png', '--size', '64x48', '--ref', 'https://refs.example.test/a.webp'], { env });
    expect(r).toMatchObject({ code: 0, stderr: '', stdout: 'IMAGE: comp.png (64x48, fake synthetic comp, $0.00, no API call)\n' });
    expect(r.seen).toEqual([]);
    const png = readFileSync(join(r.cwd, 'comp.png'));
    expect(png.readUInt32BE(16)).toBe(64);
    expect(png.readUInt32BE(20)).toBe(48);
    expect(png.toString('latin1')).toContain('Comment\0SYNTHETIC COMP: A calm invoice list');
    expect(existsSync(join(r.cwd, 'comp.png.json'))).toBe(false);
  });

  test('reads a prompt file, defaults the size, and falls back to it for an unreadable one', async () => {
    const cwd = tempDir();
    writeFileSync(join(cwd, 'p.txt'), 'From a file\n');
    expect((await run(['--prompt-file', 'p.txt', '--out', 'a.png'], { env, cwd })).stdout).toBe('IMAGE: a.png (1536x1024, fake synthetic comp, $0.00, no API call)\n');
    expect((await run(['--prompt', 'p', '--out', 'b.png', '--size', '12xx'], { env, cwd })).stdout).toContain('(1536x1024,');
  });

  test('a cutout has real alpha; the default stays RGB', () => {
    const png = pngFake('cutout', 16, 16, true);
    expect(png[25]).toBe(6);
    expect(pngFake('comp', 16, 16)[25]).toBe(2);
    let offset = 8;
    let raw = Buffer.alloc(0);
    while (offset + 12 <= png.length) {
      const size = png.readUInt32BE(offset);
      if (png.toString('latin1', offset + 4, offset + 8) === 'IDAT') raw = inflateSync(png.subarray(offset + 8, offset + 8 + size));
      offset += size + 12;
    }
    expect(raw[4]).toBe(0);
    expect(raw[8 * (16 * 4 + 1) + 1 + 8 * 4 + 3]).toBe(255);
  });

  test('a .svg out is an SVG with the prompt wrapped and escaped', async () => {
    const r = await run(['--prompt', 'Fish & <chips> for the whole table tonight', '--out', 'c.svg', '--size', '400x300'], { env });
    expect(r.code).toBe(0);
    const svg = readFileSync(join(r.cwd, 'c.svg'), 'utf8');
    expect(svg).toBe(svgFake('Fish & <chips> for the whole table tonight', 400, 300));
    expect(svg).toContain('width="400" height="300" viewBox="0 0 400 300"');
    expect(svg).toContain('Fish &amp; &lt;chips&gt;');
    expect(svg).toContain('>SYNTHETIC COMP</text>');
  });

  test('a write into a missing folder fails as the engine words it', async () => {
    const r = await run(['--prompt', 'p', '--out', 'nodir/a.png'], { env });
    expect([r.code, r.stdout, r.stderr]).toEqual([1, '', "Error: ENOENT: no such file or directory, open 'nodir/a.png'\n"]);
  });
});

describe('a call to the API (stubbed)', () => {
  async function roundTrip({ edit = false, model = null, background = null } = {}) {
    const cwd = tempDir();
    writeFileSync(join(cwd, 'ref.png'), pngFake('reference', 16, 16));
    const args = ['--prompt', 'Comp regression', '--out', 'comp.png', '--quality', 'high'];
    if (edit) args.push('--ref', 'ref.png');
    if (model) args.push('--model', model);
    if (background) args.push('--background', background);
    const r = await run(args, { cwd });
    expect(r.code).toBe(0);
    expect(r.seen).toHaveLength(1);
    const [req] = r.seen;
    const usedModel = model ?? DEFAULT_MODEL;
    expect(req.method).toBe('POST');
    expect(req.headers.Authorization).toBe('Bearer sk-test');
    const body = req.body.toString('latin1');
    if (edit) {
      expect(req.url).toBe('https://api.openai.com/v1/images/edits');
      const boundary = /^multipart\/form-data; boundary=(----design-harness[0-9a-f]+)$/.exec(req.headers['Content-Type'])[1];
      const field = (n, v) => `--${boundary}\r\nContent-Disposition: form-data; name="${n}"\r\n\r\n${v}\r\n`;
      let expected = field('model', usedModel) + field('prompt', 'Comp regression') + field('size', '1536x1024') + field('quality', 'high') + field('n', '1');
      if (background) expected += field('background', background) + field('output_format', 'png');
      expected += `--${boundary}\r\nContent-Disposition: form-data; name="image[]"; filename="ref.png"\r\nContent-Type: image/png\r\n\r\n`;
      expect(body.startsWith(expected)).toBe(true);
      expect(body.endsWith(`\r\n--${boundary}--\r\n`)).toBe(true);
    } else {
      expect(req.url).toBe('https://api.openai.com/v1/images/generations');
      expect(req.headers['content-type']).toBe('application/json');
      const expected = { model: usedModel, prompt: 'Comp regression', size: '1536x1024', quality: 'high', n: 1 };
      if (background) Object.assign(expected, { background, output_format: 'png' });
      expect(body).toBe(JSON.stringify(expected));
    }
    const sidecar = JSON.parse(readFileSync(join(cwd, 'comp.png.json'), 'utf8'));
    expect(Object.keys(sidecar)).toEqual(['prompt', 'createdAt', 'tool', 'model', ...(background ? ['background', 'outputFormat'] : []), ...(edit ? ['refs'] : [])]);
    expect(sidecar).toMatchObject({ prompt: 'Comp regression', tool: 'design-harness generate-image', model: usedModel });
    if (edit) expect(sidecar.refs).toEqual(['ref.png']);
    // The prompt is embedded before IEND; every image chunk is kept.
    const image = readFileSync(join(cwd, 'comp.png'));
    expect(image.subarray(0, PNG.length - 12).equals(PNG.subarray(0, PNG.length - 12))).toBe(true);
    expect(image.toString('latin1')).toContain('tEXtdesign-harness:prompt\0Comp regression');
    expect(r.stderr).toBe('');
    expect(r.stdout).toBe(`IMAGE: comp.png (1536x1024, high, ${usedModel}, billed to your OpenAI key); prompt embedded + sidecar at comp.png.json\n`);
  }

  test('a generation sends the JSON request', () => roundTrip());
  test('an edit sends the multipart request', () => roundTrip({ edit: true }));
  test('a model override is sent and recorded', () => roundTrip({ model: 'gpt-image-2' }));
  test('a transparent generation asks for PNG output', () => roundTrip({ background: 'transparent' }));
  test('a transparent edit with a model override', () => roundTrip({ edit: true, model: 'gpt-image-2.5-sunburst', background: 'transparent' }));
  test('an opaque background is explicit', () => roundTrip({ background: 'opaque' }));

  test('URL refs are downloaded, typed by their bytes, and recorded as given', async () => {
    const cwd = tempDir();
    writeFileSync(join(cwd, 'local.png'), pngFake('local', 8, 8));
    const webp = Buffer.concat([Buffer.from('RIFF\x10\0\0\0WEBPVP8 ', 'latin1'), Buffer.alloc(8)]);
    const routes = {
      'https://x.test/cards/world.webp?v=2': webp,
      'https://x.test/cards/world-hero.png': pngFake('hero', 8, 8),
      'https://x.test/cards/blob': Buffer.from([0xff, 0xd8, 0xff, 0xe0, 1, 2, 3]),
      'https://x.test/cards/mislabeled.webp': pngFake('mislabeled', 8, 8),
    };
    const stub = stubFetch((url, init) => {
      if (init.method === 'POST') return imageResponse();
      if (url === 'https://x.test/cards/moved') return new Response(null, { status: 302, headers: { location: '/cards/blob' } });
      return routes[url] ? new Response(routes[url]) : new Response('not found', { status: 404 });
    });
    const refs = [...Object.keys(routes), 'local.png', 'https://x.test/cards/moved'];
    const r = await run(['--prompt', 'Comp with cards', '--out', 'comp.png', ...refs.flatMap((ref) => ['--ref', ref])], { cwd, fetch: stub });
    expect(r.code, r.stderr).toBe(0);
    expect(r.seen.map((q) => `${q.method} ${q.url}`)).toEqual([
      'GET https://x.test/cards/world.webp?v=2',
      'GET https://x.test/cards/world-hero.png',
      'GET https://x.test/cards/blob',
      'GET https://x.test/cards/mislabeled.webp',
      'GET https://x.test/cards/moved',
      'GET https://x.test/cards/blob',
      'POST https://api.openai.com/v1/images/edits',
    ]);
    const body = r.seen.at(-1).body.toString('latin1');
    expect(body).toContain('name="image[]"; filename="world.webp"\r\nContent-Type: image/webp\r\n\r\nRIFF');
    expect(body).toContain('name="image[]"; filename="world-hero.png"\r\nContent-Type: image/png\r\n');
    expect(body).toContain('name="image[]"; filename="blob"\r\nContent-Type: image/jpeg\r\n');
    expect(body).toContain('name="image[]"; filename="mislabeled.webp"\r\nContent-Type: image/png\r\n');
    expect(body).toContain('name="image[]"; filename="local.png"\r\nContent-Type: image/png\r\n');
    expect(body).toContain('name="image[]"; filename="moved"\r\nContent-Type: image/jpeg\r\n');
    expect(JSON.parse(readFileSync(join(cwd, 'comp.png.json'), 'utf8')).refs).toEqual(refs);
  });

  test('a failed URL ref names the URL and writes nothing', async () => {
    const stub = stubFetch((url) => {
      if (url.endsWith('page.html')) return new Response('<html>blocked</html>', { headers: { 'content-type': 'text/html' } });
      if (url.endsWith('wall.webp')) return new Response('<html>sign in</html>', { headers: { 'content-type': 'image/webp' } });
      if (url.endsWith('down.png')) throw new TypeError('fetch failed');
      return new Response('not found', { status: 404 });
    });
    const cwd = tempDir();
    for (const [url, reason] of [
      ['https://x.test/gone.webp', 'HTTP 404'],
      ['https://x.test/page.html', 'the response is not a png, webp, or jpeg image'],
      ['https://x.test/wall.webp', 'the response is not a png, webp, or jpeg image'],
      ['http://127.0.0.1:9/down.png', 'the request failed'],
    ]) {
      const r = await run(['--prompt', 'p', '--out', 'comp.png', '--ref', url], { cwd, fetch: stub });
      expect([r.code, r.stdout, r.stderr]).toEqual([1, '', `generate-image: could not download --ref ${url}: ${reason}; nothing was generated.\n`]);
    }
    expect(stub.seen.every((q) => q.method === 'GET')).toBe(true);
    expect(readdirSync(cwd)).toEqual([]);
  });

  test('a write that fails still reports the image, with only the sidecar named', async () => {
    const r = await run(['--prompt', 'p', '--out', 'nodir/x.png']);
    expect(r.code).toBe(0);
    expect(r.stderr).toBe('generate-image: failed to embed prompt in the image\n');
    expect(r.stdout).toBe(`IMAGE: nodir/x.png (1536x1024, medium, ${DEFAULT_MODEL}, billed to your OpenAI key); sidecar at nodir/x.png.json\n`);
  });
});

describe('an API error', () => {
  test('prints the status and the first 300 characters of the body, and writes nothing', async () => {
    const message = JSON.stringify({ error: { message: `Bad request ${'é'.repeat(400)}`, type: 'invalid_request_error' } });
    const stub = stubFetch(() => new Response(message, { status: 400 }));
    const r = await run(['--prompt', 'p', '--out', 'x.png'], { fetch: stub });
    expect([r.code, r.stdout]).toEqual([1, '']);
    expect(r.stderr).toBe(`generate-image: API error 400: ${Array.from(message).slice(0, 300).join('')}\n`);
    expect(readdirSync(r.cwd)).toEqual([]);
  });

    test('a picture whose body passes 10 MiB is kept', async () => {
    const text = `{"data":[{"b64_json":"${PNG_B64}"}],"pad":"${'x'.repeat(12 * 1024 * 1024)}"}`;
    const r = await run(['--prompt', 'p', '--out', 'x.png'], { fetch: stubFetch(() => new Response(text)) });
    expect([r.code, r.stderr]).toEqual([0, '']);
    expect(r.stdout).toMatch(/^IMAGE: x\.png /);
  });

  test('a 200 with no image, or a body past 64 MiB, is "no image in response"', async () => {
    for (const text of ['{"data":[]}', 'not json', `{"data":[{"b64_json":"${PNG_B64}"}],"pad":"${'x'.repeat(64 * 1024 * 1024)}"}`]) {
      const r = await run(['--prompt', 'p', '--out', 'x.png'], { fetch: stubFetch(() => new Response(text)) });
      expect([r.code, r.stdout, r.stderr]).toEqual([1, '', 'generate-image: no image in response\n']);
    }
  });

  test('a failed connection is a fetch failure', async () => {
    const stub = stubFetch(() => {
      throw new TypeError('fetch failed', { cause: new Error('getaddrinfo ENOTFOUND api.openai.com') });
    });
    const r = await run(['--prompt', 'p', '--out', 'x.png'], { fetch: stub });
    expect([r.code, r.stderr]).toEqual([1, 'TypeError: fetch failed: getaddrinfo ENOTFOUND api.openai.com\n']);
  });
});

describe('a batch (--batch)', () => {
  const names = (n) => Array.from({ length: n }, (_, i) => `p${i + 1}.png`);
  function batchDir(list) {
    const cwd = tempDir();
    writeFileSync(join(cwd, 'batch.json'), typeof list === 'string' ? list : JSON.stringify(list));
    return cwd;
  }

  test('makes every picture, five at a time, each as a call of its own would', async () => {
    const cwd = batchDir(names(12).map((out) => ({ prompt: `Invoice ${out}`, out, size: '1024x1536', quality: 'high' })));
    let inFlight = 0;
    let most = 0;
    const stub = stubFetch(async () => {
      most = Math.max(most, ++inFlight);
      await new Promise((done) => setTimeout(done, 5));
      inFlight--;
      return imageResponse();
    });
    const r = await run(['--batch', 'batch.json'], { cwd, fetch: stub });
    expect([r.code, r.stderr, most]).toEqual([0, '', 5]);
    expect(r.stdout.trim().split('\n').map((l) => l.slice(0, l.indexOf(')') + 1)).sort()).toEqual(
      names(12).map((out) => `IMAGE: ${out} (1024x1536, high, ${DEFAULT_MODEL}, billed to your OpenAI key)`).sort(),
    );
    expect(JSON.parse(readFileSync(join(cwd, 'p7.png.json'), 'utf8')).prompt).toBe('Invoice p7.png');
    expect(JSON.parse(stub.seen[0].body)).toEqual({ model: DEFAULT_MODEL, prompt: 'Invoice p1.png', size: '1024x1536', quality: 'high', n: 1 });
  });

  test('one that fails stops none of the others and is named', async () => {
    const cwd = batchDir(names(3).map((out) => ({ prompt: out, out })));
    const stub = stubFetch((_, init) => (init.body.includes('p2.png') ? new Response('refused', { status: 400 }) : imageResponse()));
    const r = await run(['--batch', 'batch.json'], { cwd, fetch: stub });
    expect(r.code).toBe(1);
    expect(r.stderr).toBe('p2.png: generate-image: API error 400: refused\ngenerate-image: 1 of 3 pictures failed: p2.png\n');
    expect(r.stdout.match(/^IMAGE: /gm)).toHaveLength(2);
    expect(stub.seen).toHaveLength(3);
  });

  test('one too many at once is asked for again, silently; an empty account is not', async () => {
    const waits = [];
    const sleep = async (ms) => waits.push(ms);
    const cwd = batchDir([{ prompt: 'p', out: 'a.png' }]);
    let n = 0;
    const later = stubFetch(() => (n++ < 2 ? new Response('rate_limit_exceeded', { status: 429 }) : imageResponse()));
    const r = await run(['--batch', 'batch.json'], { cwd, fetch: later, sleep });
    expect([r.code, r.stderr, waits.length]).toEqual([0, '', 2]);
    const never = stubFetch(() => new Response('rate_limit_exceeded', { status: 429 }));
    expect((await run(['--batch', 'batch.json'], { cwd, fetch: never, sleep })).code).toBe(1);
    expect(never.seen).toHaveLength(5);
    const empty = stubFetch(() => new Response('insufficient_quota', { status: 429 }));
    expect((await run(['--batch', 'batch.json'], { cwd, fetch: empty, sleep })).code).toBe(1);
    expect(empty.seen).toHaveLength(1);
  });

  test('is checked whole before anything is requested', async () => {
    const ok = { prompt: 'p', out: 'a.png' };
    for (const [list, why] of [
      ['not json', 'JSON'],
      [[], 'a list with one object per picture'],
      [[ok, 'x'], 'picture 2: not an object'],
      [[ok, { prompt: 'p' }], 'picture 2: no "out"'],
      [[{ out: 'a.png' }], 'picture 1: no "prompt" or "prompt-file"'],
      [[ok, ok], 'picture 2: "out" a.png is an earlier picture\'s too'],
      [[{ ...ok, sise: '1x1' }], 'picture 1: unknown key "sise"'],
      [[{ ...ok, prompt: '--out' }], 'picture 1: "prompt" must be text'],
    ]) {
      const r = await run(['--batch', 'batch.json'], { cwd: batchDir(list) });
      expect([r.code, r.seen]).toEqual([1, []]);
      expect(r.stderr).toContain(why);
      expect(r.stderr).toContain('nothing was generated');
    }
    expect((await run(['--batch', 'gone.json'])).stderr).toContain('ENOENT');
    expect((await run(['--batch', 'batch.json', '--size', '1x1'])).stderr).toBe('generate-image: --batch takes one JSON file and no other flag.\n');
  });

  test('references are given as one or as a list', () => {
    expect(batchArgs('[{"prompt-file":"p.txt","out":"a.png","ref":["x.png","y.png"]},{"prompt":"p","out":"b.png","ref":"z.png"}]')).toEqual([
      ['--prompt-file', 'p.txt', '--out', 'a.png', '--ref', 'x.png', '--ref', 'y.png'],
      ['--prompt', 'p', '--out', 'b.png', '--ref', 'z.png'],
    ]);
  });
});

describe('helpers', () => {
  test('URL file names, sniffed types and what counts as a URL', () => {
    expect(urlFileName('https://x.test/cards/a-hero.webp?v=1#f')).toBe('a-hero.webp');
    expect(urlFileName('https://x.test/')).toBe('ref');
    expect(urlFileName('https://x.test')).toBe('ref');
    expect(sniffedType(Buffer.from('<html>'))).toBeNull();
    expect(sniffedType(Buffer.from('RIFF\x10\0\0\0WEBPVP8 ', 'latin1'))).toBe('image/webp');
    expect(isUrl('http://a') && isUrl('https://a') && !isUrl('refs/a.png') && !isUrl('ftp://a')).toBe(true);
  });

  test('base64 takes both alphabets and skips anything else', () => {
    expect(base64Decode(PNG_B64).equals(PNG)).toBe(true);
    expect(base64Decode('-_8\n=').equals(Buffer.from('+/8', 'base64'))).toBe(true);
  });

  test('sizes', () => {
    expect(parseSize('1024x768')).toEqual([1024, 768]);
    expect(parseSize('1024')).toEqual([1536, 1024]);
    expect(parseSize('-1x5')).toEqual([1536, 1024]);
  });
});
