import { describe, expect, test } from 'vitest';

import { decodeEntities, formatPage, htmlToOutline, pageStem, parsePageTextArgs, readHead } from './pageTextLib.mjs';

describe('parsePageTextArgs', () => {
  test('reads the base without its trailing slash, the pages and the out folder', () => {
    expect(parsePageTextArgs(['--base', 'http://localhost:5302/', '--pages', '/, /pricing/', '--out', 'x'])).toEqual({
      base: 'http://localhost:5302',
      pages: ['/', '/pricing/'],
      out: 'x',
    });
    expect(parsePageTextArgs(['--base', 'http://localhost:5302', '--pages', '/']).out).toBeNull();
  });

  test('refuses a missing base or pages, a relative page, a non-URL base and an unknown argument', () => {
    expect(parsePageTextArgs(['--pages', '/']).error).toMatch(/--base is required/);
    expect(parsePageTextArgs(['--base', 'http://a']).error).toMatch(/--pages is required/);
    expect(parsePageTextArgs(['--base', 'http://a', '--pages', 'pricing/']).error).toMatch(/starting with \//);
    expect(parsePageTextArgs(['--base', 'localhost:5302', '--pages', '/']).error).toMatch(/http\(s\) URL/);
    expect(parsePageTextArgs(['--base', 'http://a', '--pages', '/', '--slices']).error).toMatch(/unknown argument/);
    expect(parsePageTextArgs(['--base', '--pages', '/']).error).toMatch(/--base needs a value/);
  });
});

describe('a tag whose attribute holds angle brackets', () => {
  test('is read to its real end, and its label keeps them', () => {
    const html = '<body><button data-copy=\'{"ref": "<tag>"}\' aria-label="Copy <tag>">Copy</button><nav aria-label="a > b">x</nav></body>';
    const { text } = htmlToOutline(html);
    expect(text).toMatch(/^Copy$/m);
    expect(text).not.toContain('">');
    expect(text).toContain('a > b');
  });
});

describe('decodeEntities', () => {
  test('decodes named and numeric entities and leaves unknown ones', () => {
    expect(decodeEntities('a&nbsp;b &amp; &#39;c&#x27; &#233;&foo;')).toBe("a b & 'c' é&foo;");
    expect(decodeEntities('&copy; 2026 &middot; Read on &rarr;')).toBe('© 2026 · Read on →');
  });
});

describe('htmlToOutline', () => {
  const html = `<!doctype html><html><head><title>Pricing – Wordbill</title>
    <meta name="description" content="One price &amp; no lock-in."><style>.x{}</style></head>
    <body><header class="site-header top"><nav aria-label="Main"><a href="/pricing/">Pricing</a></nav></header>
    <main><section id="price" class="price"><h1>One price per translator</h1>
    <p>$12&nbsp;a <strong>month</strong>.<br>Cancel any time.</p>
    <!-- a comment --><script>console.log('x')</script>
    <img src="a.webp" alt="An invoice with its word count"><img src="deco.webp" alt="">
    <astro-island uid="1" component-url="/src/components/ContactForm.tsx" client="load"><form><label>Name</label><button>Send</button></form></astro-island>
    <a href="/contact/" aria-label="Write to us"><svg><path/></svg></a>
    </section></main><footer><p>Wordbill Ltd.</p></footer></body></html>`;
  const out = htmlToOutline(html, { islandTag: 'astro-island' });

  test('reads the title and the meta description', () => {
    expect(out.title).toBe('Pricing – Wordbill');
    expect(out.description).toBe('One price & no lock-in.');
  });

  test('prints landmarks, headings, links, blocks and alt text in rendered order', () => {
    expect(out.text.split('\n')).toEqual([
      '«header .site-header»',
      '«nav @Main»',
      'Pricing → /pricing/',
      '«main»',
      '«section #price .price»',
      '#h1 One price per translator',
      '$12 a month.',
      'Cancel any time.',
      '[img: An invoice with its word count]',
      '[island ContactForm]',
      '«form»',
      'Name',
      'Send',
      '[/island]',
      'Write to us → /contact/',
      '«footer»',
      'Wordbill Ltd.',
    ]);
  });

  test('drops scripts, styles, svgs and comments', () => {
    expect(out.text).not.toMatch(/console|\.x\{|comment|<path/);
  });

  test('marks islands only under the framework preset that names an island tag', () => {
    const plain = htmlToOutline(html).text.split('\n');
    expect(plain).not.toContain('[island ContactForm]');
    expect(plain).toContain('Name');
    const other = htmlToOutline('<body><my-island component-url="/c/Wizard.jsx"><p>Step 1</p></my-island></body>', { islandTag: 'my-island' });
    expect(other.text.split('\n')).toEqual(['[island Wizard]', 'Step 1', '[/island]']);
  });
});

describe('readHead', () => {
  test('reads the description, the tab icon and the share picture, whatever the order and quotes of their attributes', () => {
    const head = `<html><head><meta data-x content='Bill by the word &amp; get paid.' name=description>
      <link rel="stylesheet" href="/a.css"><link href="/icon.svg" type="image/svg+xml" rel="shortcut icon">
      <meta property="og:image" content="https://wordbill.example/share/index.jpg"></head><body></body></html>`;
    expect(readHead(head)).toEqual({
      description: 'Bill by the word & get paid.',
      icon: '/icon.svg',
      sharePicture: 'https://wordbill.example/share/index.jpg',
    });
  });

  test('names none that is missing, empty, commented out or outside the head, and takes no touch icon for the tab icon', () => {
    const html = `<head><meta name="description" content=" "><!-- <link rel="icon" href="/old.svg"> -->
      <link rel="apple-touch-icon" href="/touch.png"></head><body><meta property="og:image" content="/x.png"></body>`;
    expect(readHead(html)).toEqual({ description: '', icon: '', sharePicture: '' });
  });

  test('falls back to the Twitter card\'s picture', () => {
    expect(readHead('<head><meta name="twitter:image" content="/card.png"></head>').sharePicture).toBe('/card.png');
  });
});

describe('formatPage and pageStem', () => {
  test('heads a page with its path and status, and names its file as mock-shots does', () => {
    expect(formatPage('/pricing/', 200, { title: 'T', description: 'D', icon: '/i.svg', sharePicture: '/s.jpg', text: 'x' })).toBe(
      '## /pricing/ · 200\nTITLE T\nDESCRIPTION D\nTAB ICON /i.svg\nSHARE PICTURE /s.jpg\n\nx\n',
    );
    expect(formatPage('/', 200, { title: 'T', description: '', icon: '', sharePicture: '', text: 'x' })).toBe(
      '## / · 200\nTITLE T\nDESCRIPTION (none)\nTAB ICON (none)\nSHARE PICTURE (none)\n\nx\n',
    );
    expect(pageStem('/')).toBe('index');
    expect(pageStem('/features/invoices/')).toBe('features-invoices');
  });
});
