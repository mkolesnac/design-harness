import { describe, expect, test } from 'vitest';

import {
  actCode,
  answerSchema,
  ANSWER_SCHEMA,
  buildReaderCall,
  checkAnswer,
  describeRequest,
  findings,
  openCode,
  parseArgs,
  parseRunResult,
  pressNote,
  readerQuestion,
  readsSource,
  reportLines,
  routeOf,
  shotCode,
  socketWarning,
  stepPrompt,
  trail,
  validateTasks,
  walkFile,
} from './findPathLib.mjs';

const REQUIRED = ['--base', 'http://localhost:5205/', '--tasks', 't.json', '--reader', 'r.md', '--out', 'o'];

const answer = (over = {}) => ({
  screen: 'The list of clients.',
  thinking: 'The agency is here.',
  confusing: 'not at all',
  confusing_why: '',
  cannot_answer: '',
  action: 'click',
  target: 'Atelier Morel',
  x: 10,
  y: 20,
  text: '',
  expect: 'its page',
  ...over,
});
const step = (n, route, over = {}, more = {}) => ({ n, route, picture: `/o/t1/0${n}.png`, answer: answer(over), result: {}, note: null, ...more });
const walk = (steps, over = {}) => ({ name: 't1', task: 'One agency now pays more per word.', steps, end: 'here', detail: '', sockets: [], ...over });

describe('parseArgs', () => {
  test('defaults, the base without its slash, and several --reads', () => {
    const opts = parseArgs([...REQUIRED, '--reads', '/rpc/get_*,/api/search', '--reads', '/x'], { viewport: '1440x900' });
    expect(opts).toMatchObject({ base: 'http://localhost:5205', viewport: '1440x900', maxSteps: 12, concurrency: 3, reads: ['/rpc/get_*', '/api/search', '/x'] });
  });

  test.each([
    [REQUIRED.slice(2), '--base is required'],
    [['--base', 'localhost:1', ...REQUIRED.slice(2)], '--base needs the app URL'],
    [REQUIRED.filter((a) => !['--tasks', 't.json'].includes(a)), '--tasks'],
    [REQUIRED.filter((a) => !['--reader', 'r.md'].includes(a)), '--reader'],
    [REQUIRED.filter((a) => !['--out', 'o'].includes(a)), '--out'],
    [[...REQUIRED, '--viewport', '1366'], 'bad viewport'],
    [[...REQUIRED, '--max-steps', '0'], '--max-steps'],
    [[...REQUIRED, '--max-steps', '31'], '--max-steps'],
    [[...REQUIRED, '--concurrency', 'two'], '--concurrency'],
    [[...REQUIRED, '--reads', 'rpc/x'], 'starting with "/"'],
    [[...REQUIRED, '--reads'], '--reads needs a value'],
    [[...REQUIRED, '--older'], 'unknown argument'],
  ])('refuses %j', (argv, message) => {
    expect(parseArgs(argv).error).toContain(message);
  });
});

describe('validateTasks', () => {
  test('starts at the home route unless told', () => {
    expect(validateTasks([{ name: 't1', task: ' Bill a job. ' }, { name: 't2', task: 'x', start: '/clients' }]).tasks).toEqual([
      { name: 't1', task: 'Bill a job.', start: '/', prepare: [] },
      { name: 't2', task: 'x', start: '/clients', prepare: [] },
    ]);
  });

  test.each([
    [{}, 'JSON array'],
    [[], 'JSON array'],
    [[{ name: 'Change the rate', task: 'x' }], 'neutral folder name'],
    [[{ name: 't1', task: 'x' }, { name: 't1', task: 'y' }], 'given twice'],
    [[{ name: 't1', task: ' ' }], "in their words"],
    [[{ name: 't1', task: 'x', start: 'clients' }], 'starting with "/"'],
    [[{ name: 't1', task: 'x', place: '/clients' }], 'unknown key "place"'],
  ])('refuses %j', (json, message) => {
    expect(validateTasks(json).error).toContain(message);
  });
});

describe('the reader', () => {
  test('is given who they are, the language and the size, and is told to stop at the place', () => {
    const q = readerQuestion({ reader: 'You are a translator.\n', language: 'English', width: 1366, height: 768 });
    expect(q.startsWith('You are a translator.\n\n')).toBe(true);
    expect(q).toContain('The screens are in English.');
    expect(q).toContain('1366 wide and 768 high');
    expect(q).toContain('Choose "here" as soon as');
  });

  test('is called with the Read tool alone, in the picture\'s folder, no settings and no MCP server', () => {
    const { args, input } = buildReaderCall({ model: 'm', effort: 'high', question: 'Q', prompt: 'P', picture: '/o/t1/01.png' });
    const after = (flag) => args[args.indexOf(flag) + 1];
    expect(after('--tools')).toBe('Read');
    expect(after('--add-dir')).toBe('/o/t1');
    expect(after('--setting-sources')).toBe('');
    expect(args).toContain('--strict-mcp-config');
    expect(args).not.toContain('--mcp-config');
    expect(after('--system-prompt')).toBe('Q');
    expect(after('--effort')).toBe('high');
    expect(JSON.parse(after('--json-schema'))).toEqual(ANSWER_SCHEMA);
    expect(input).toBe('P');
  });

  test('is told its own earlier steps and never a route', () => {
    const first = stepPrompt({ task: 'T', steps: [], picture: '/o/t1/01.png' });
    expect(first).toContain('you have just opened the app');
    const next = stepPrompt({ task: 'T', steps: [step(1, '/clients/42', { action: 'type', target: 'Search', text: 'morel' }, { note: 'nothing on the screen changed' })], picture: '/o/t1/02.png' });
    expect(next).toContain('You did: type "Search" typing "morel", expecting: its page What happened: nothing on the screen changed.');
    expect(next).not.toContain('/clients');
    expect(next).toContain('- /o/t1/02.png');
  });

  test('an answer out of shape is refused', () => {
    expect(checkAnswer(answer())).toEqual(answer());
    expect(() => checkAnswer(null)).toThrow('no answer');
    expect(() => checkAnswer(answer({ action: 'save' }))).toThrow('unknown: save');
    expect(() => checkAnswer(answer({ confusing: 'quite' }))).toThrow('rating');
    expect(() => checkAnswer(answer({ x: undefined }))).toThrow('no point');
    expect(checkAnswer(answer({ action: 'here', x: undefined })).action).toBe('here');
  });
});

describe('describeRequest: what is a save', () => {
  const post = (url, body = null, more = {}) => describeRequest({ method: 'POST', url, body, ...more }, []);
  const gql = (query, operationName) => JSON.stringify({ query, operationName });

  test.each(['GET', 'HEAD', 'options'])('%s reads', (method) => {
    expect(describeRequest({ method, url: 'http://h:1/a/b?x=1' }, [])).toEqual({ read: true, name: `${method.toUpperCase()} h:1/a/b` });
  });

  test.each(['POST', 'PUT', 'PATCH', 'DELETE'])('%s does not, its ids folded in its name', (method) => {
    expect(describeRequest({ method, url: 'https://api.example/rates/42/lines/0b7e0f5c-1111-4222-8333-944445555666?y' }, [])).toEqual({ read: false, name: `${method} api.example/rates/:id/lines/:id` });
  });

  test('a GraphQL query reads; a mutation, alone, after a fragment or in a batch, does not', () => {
    expect(post('http://h/graphql', gql('query Rates { rates { id } }', 'Rates'))).toEqual({ read: true, name: 'POST h/graphql Rates' });
    expect(post('http://h/graphql', gql('{ rates { id } }')).read).toBe(true);
    expect(post('http://h/graphql', gql('mutation Save { save }', 'Save')).read).toBe(false);
    expect(post('http://h/graphql', gql('fragment R on Rate { id }\nmutation Save { save { ...R } }', 'Save')).read).toBe(false);
    expect(post('http://h/graphql', gql('# mutation below\nquery Q { a }', 'Q')).read).toBe(true);
    expect(post('http://h/graphql', `[${gql('query A { a }', 'A')},${gql('mutation B { b }', 'B')}]`)).toMatchObject({ read: false, name: 'POST h/graphql A+B' });
    expect(post('http://h/graphql', '{"extensions":{"persistedQuery":{}}}').read).toBe(false);
  });

  test('a path --reads names reads, the whole path matched', () => {
    const reads = [readsSource('/rpc/get_*')];
    const call = (url) => describeRequest({ method: 'POST', url }, reads).read;
    expect(call('http://h/rpc/get_rates?x')).toBe(true);
    expect(call('http://h/rpc/save_rate')).toBe(false);
    expect(call('http://h/v1/rpc/get_rates')).toBe(false);
    expect(new RegExp(readsSource('/a.b')).test('/aXb')).toBe(false);
  });

  test('a server action is named apart from its page', () => {
    expect(post('http://h/clients', '[]', { action: 'abc' }).name).toBe('POST h/clients action abc');
  });

  test('it runs on its own: the sandbox has none of this module', () => {
    const alone = new Function(`return (${describeRequest.toString()})`)();
    expect(alone({ method: 'PUT', url: 'http://h/a/1' }, [])).toEqual({ read: false, name: 'PUT h/a/:id' });
  });
});

describe('the code that runs in the browser', () => {
  test.each([
    ['open', openCode({ url: 'http://h/"x', width: 1, height: 2, hideCss: '.a{}', readSources: ['^/r$'] })],
    ['shot', shotCode('/o/a "b".png')],
    ['click', actCode({ answer: answer({ target: 'Say "hi"\n`${x}`' }), base: 'http://h' })],
    ['type', actCode({ answer: answer({ action: 'type', text: "it's `x`" }), base: 'http://h' })],
    ['scroll', actCode({ answer: answer({ action: 'scroll_down', x: undefined, y: undefined }), base: 'http://h' })],
  ])('%s is one async function, whatever words the reader gives', (_, code) => {
    expect(typeof new Function(`return (${code})`)()).toBe('function');
  });

  test('its result is read from what run-code prints, and an error is thrown', () => {
    expect(parseRunResult('### Result\n"{\\"url\\":\\"http://h/\\"}"\n### Ran Playwright code')).toEqual({ url: 'http://h/' });
    expect(() => parseRunResult('### Error\nTimeoutError: gone')).toThrow('TimeoutError: gone');
  });
});

describe('what the reader is told came of a press', () => {
  test.each([
    [{ dialogs: ['Delete it?'] }, false, 'click', 'a box asked "Delete it?", and you pressed Cancel'],
    [{ dialogs: [] }, true, 'click', 'nothing on the screen changed'],
    [{}, true, 'scroll_down', 'nothing moved'],
    [{}, false, 'click', null],
  ])('%j', (result, samePicture, action, note) => {
    expect(pressNote({ result, samePicture, action })).toBe(note);
  });
});

describe('the report', () => {
  test('a walk that got there says so, and that it says little', () => {
    const w = walk([step(1, '/invoices?x=1'), step(2, '/clients'), step(3, '/clients', { action: 'here', target: 'Rate per word' })]);
    expect(trail(w.steps)).toEqual(['/invoices', '/clients']);
    expect(findings(w)).toEqual([]);
    const lines = reportLines(w);
    expect(lines[0]).toBe('t1 · said „here" at /clients: "Rate per word"');
    expect(lines[1]).toBe('  routes: /invoices > /clients');
    expect(lines[2]).toContain('says little by itself');
  });

  test('very confusing steps and a reader who gave up are findings; „slightly" is none', () => {
    const w = walk([step(1, '/', { confusing: 'slightly', confusing_why: 'two menus' }), step(2, '/help', { confusing: 'very', confusing_why: 'no rates here', action: 'give_up' })], { end: 'give_up' });
    expect(findings(w).map((f) => f.what)).toEqual(['very confusing: no rates here', 'gave up at /help']);
    expect(reportLines(w).join('\n')).toContain('finding · step 2 · /help · very confusing: no rates here · /o/t1/02.png');
    expect(reportLines(w).join('\n')).not.toContain('two menus');
  });

  test.each([
    [{ end: 'saves', detail: 'POST h/api/rates' }, 'pressed "Atelier Morel" at /a, which saves (stopped: POST h/api/rates)', 0],
    [{ end: 'limit' }, 'still looking after 1 steps, at /a', 1],
    [{ end: 'left', detail: 'https://elsewhere.example/' }, 'left the app for https://elsewhere.example/', 1],
    [{ end: 'signed-out' }, 'the sign-in page', 1],
    [{ end: 'failed', detail: 'no browser' }, 'the walk failed: no browser', 0],
  ])('%j', (over, words, count) => {
    const w = walk([step(1, '/a')], over);
    expect(reportLines(w)[0]).toContain(words);
    expect(findings(w)).toHaveLength(count);
  });

  test('a WebSocket the app sent over is one warning for the run', () => {
    const w = (sockets) => walk([step(1, '/a')], { sockets });
    expect(socketWarning([w([]), w([])])).toBe(null);
    expect(socketWarning([w(['wss://h/live']), w(['wss://h/live'])])).toContain('talks over wss://h/live, which');
  });

  test('a walk that failed before its first step still reports', () => {
    expect(reportLines(walk([], { end: 'failed', detail: 'x' }))).toEqual(['t1 · the walk failed: x', '  routes: (none)']);
  });

  test('the file holds every step with its picture', () => {
    const text = walkFile(walk([step(1, '/a', { cannot_answer: 'which rate' }, { byPoint: true, note: 'nothing on the screen changed' }), step(2, '/b', { action: 'here' })]));
    expect(text).toContain('![step 1](t1/01.png)');
    expect(text).toContain('(pressed at the point: no element with these words)');
    expect(text).toContain('**Could not answer:** which rate');
    expect(text).toContain('## 2. /b');
  });

  test('a route is the path under the base', () => {
    expect(routeOf('http://h:1/a?b', 'http://h:1')).toBe('/a?b');
    expect(routeOf('http://h:1', 'http://h:1')).toBe('/');
  });
});

describe('a walk that finishes its task', () => {
  test('--finish takes 25 steps unless told otherwise', () => {
    expect(parseArgs([...REQUIRED, '--finish'])).toMatchObject({ finish: true, maxSteps: 25 });
    expect(parseArgs([...REQUIRED, '--finish', '--max-steps', '10'])).toMatchObject({ finish: true, maxSteps: 10 });
    expect(parseArgs(REQUIRED)).toMatchObject({ finish: false, maxSteps: 12 });
  });

  test('the reader is asked to finish the task and say what it is unsure of', () => {
    const q = readerQuestion({ reader: 'You are a translator.', language: 'English', width: 1366, height: 768, finish: true });
    expect(q).toContain('Choose "done" only once the screen shows you that the thing is done');
    expect(q).toContain('give a realistic one');
    expect(q).not.toContain('you need not do it');
    const schema = answerSchema(true);
    expect(schema.properties.action.enum).toContain('done');
    expect(schema.properties.action.enum).not.toContain('here');
    expect(schema.required).toContain('unsure');
    expect(ANSWER_SCHEMA.required).not.toContain('unsure');
    const { args } = buildReaderCall({ model: 'm', question: 'Q', prompt: 'P', picture: '/o/t1/01.png', finish: true });
    expect(JSON.parse(args[args.indexOf('--json-schema') + 1])).toEqual(schema);
  });

  test('its answers end on „done", never „here"', () => {
    expect(checkAnswer(answer({ action: 'done', unsure: '', x: undefined }), true).action).toBe('done');
    expect(() => checkAnswer(answer({ action: 'here', x: undefined }), true)).toThrow('unknown: here');
    expect(() => checkAnswer(answer({ action: 'done', x: undefined }))).toThrow('unknown: done');
  });

  test('its page opens with no guard, and the prepare steps run before the first picture', () => {
    const code = openCode({ url: 'http://h/', width: 1, height: 2, guard: false, prepare: [{ click: { text: 'Fresh "workspace"' } }, { waitFor: 'Overview' }] });
    expect(code).toContain('if (false) await page.context().route');
    expect(code).toContain('Fresh \\"workspace\\"');
    expect(typeof new Function(`return (${code})`)()).toBe('function');
    expect(openCode({ url: 'http://h/', width: 1, height: 2 })).toContain('if (true) await page.context().route');
  });

  test('what it cannot answer is a finding, what it is unsure of is not', () => {
    const steps = [step(1, '/a', { cannot_answer: 'the pack size', unsure: 'whether it saved' }), step(2, '/a', { action: 'done', x: undefined })];
    const done = walk(steps, { end: 'done', finish: true });
    expect(findings(done).map((f) => f.what)).toEqual(['cannot answer: the pack size']);
    expect(findings(walk(steps)).map((f) => f.what)).toEqual([]);
    expect(reportLines(done)[0]).toContain('said „done" at /a');
    expect(reportLines(done).join('\n')).toContain('check what the app saved');
    expect(walkFile(done)).toContain('- **Unsure:** whether it saved');
  });
});

describe('a task\'s prepare steps', () => {
  const task = (prepare) => [{ name: 't1', task: 'Add a client.', prepare }];
  test('are kept when each is a known step', () => {
    const steps = [{ click: { role: 'button', name: 'Workspace' } }, { fill: { placeholder: 'Search', value: 'Fresh' } }, { press: 'Enter' }, { waitFor: 'Overview' }, { wait: 300 }];
    expect(validateTasks(task(steps)).tasks[0].prepare).toEqual(steps);
    expect(validateTasks([{ name: 't1', task: 'Add a client.' }]).tasks[0].prepare).toEqual([]);
  });
  test.each([
    ['not a list', { click: { text: 'x' } }, 'a list of steps'],
    ['an unknown step', [{ hover: { text: 'x' } }], 'one of click'],
    ['a click with no target', [{ click: {} }], 'click needs'],
    ['a fill with no value', [{ fill: { label: 'Name' } }], 'fill needs'],
    ['a wait too long', [{ wait: 60_000 }], 'wait is milliseconds'],
  ])('refuse %s', (_, prepare, words) => {
    expect(validateTasks(task(prepare)).error).toContain(words);
  });
});
