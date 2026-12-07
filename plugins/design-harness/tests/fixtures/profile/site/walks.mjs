/**
 * The site's interactive sequences, for `design-harness site-walks` (the module
 * `surfaces.web.walks` names; the shape is documented in
 * tools/site-walks/siteWalksLib.mjs): the estimate tool from its first question
 * to its result and the result's send form, the header's menus, and the footer
 * signup. The same walks as the fixture site's own `tests/fixtures/site/walks.mjs`,
 * which the site-walks tests pass with `--definitions`.
 */
/** The send form under the estimate's result, from empty to the point of sending. */
const sendForm = [
  { scrollTo: { self: true } },
  { wait: 300 },
  { shot: { state: 'empty', what: 'Send form: empty' } },
  { click: 'button[type=submit]' },
  { wait: 400 },
  { scrollTo: '.field-error' },
  { shot: { state: 'validation', what: 'Send form: sent without an email (the field error)' } },
  { fill: { selector: 'input[type=email]', value: 'test@example.com' } },
  { click: 'button[type=submit]' },
  { wait: 400 },
  { scrollTo: '.field-error' },
  { shot: { state: 'no-consent', what: 'Send form: an email without consent' } },
  { check: 'input[type=checkbox]' },
  { shot: { state: 'filled', what: 'Send form: filled, with consent' } },
  {
    sends: [
      { click: 'button[type=submit]' },
      { wait: 200 },
      { shot: { state: 'sending', what: 'Send form: sending' } },
      { wait: 900 },
      { scrollTo: '.estimate-send__status' },
      { shot: { state: 'after-send', what: 'Send form: after sending (locally the switched-off message)' } },
    ],
  },
  { unjudged: { state: 'sent', why: 'sending is switched off on a local copy; the sent state exists only on production' } },
];

/** The footer signup, empty and filled. */
const signup = [
  { scrollTo: { self: true } },
  { wait: 300 },
  { shot: { state: 'empty', what: 'Footer signup: empty' } },
  { fill: { label: 'Monthly notes on billing translation work', value: 'test@example.com' } },
  { check: 'input[type=checkbox]' },
  { shot: { state: 'filled', what: 'Footer signup: filled' } },
];

export default {
  profiles: {
    solo: { label: 'a solo translator with a few clients, one extra ticked per list', rules: [{ heading: 'clients', option: '^1 to 5' }], choiceDefault: null, tick: 1 },
    agency: { label: 'a small agency with many clients, every extra ticked', rules: [{ heading: 'clients', option: 'more than 20' }], tick: 'all' },
    bare: { label: 'the first answer, nothing ticked', rules: [], tick: 0 },
  },
  defaultProfiles: ['solo', 'agency'],
  fullSuffix: ' (full page)',
  walks: [
    {
      name: 'estimate',
      perProfile: true,
      steps: [
        { goto: '/estimate/' },
        {
          wizard: {
            heading: '.estimate__question',
            count: '.estimate__progress',
            done: '.estimate-result',
            screens: [
              {
                type: 'choice',
                when: 'button.estimate__choice',
                options: 'button.estimate__choice',
                shot: { state: 'choice', what: 'Question: {heading}', full: true },
              },
              {
                type: 'ticks',
                when: '.estimate__rows button[aria-pressed]',
                rows: '.estimate__rows button[aria-pressed]',
                next: { role: 'button', nameRe: '^(Continue|Show my estimate|None of these yet)$' },
                shot: { state: 'ticks', what: 'Tick list: {heading}', full: true },
                ticked: { state: 'ticked', what: 'Ticked {n}: {heading}' },
              },
            ],
            back: {
              after: 'ticks',
              from: 1,
              button: { role: 'button', name: '← Back' },
              forward: { role: 'button', nameRe: '^(Continue|None of these yet)$' },
              shot: { state: 'back', what: 'Back to the previous list (are the ticks kept?): {previous}' },
            },
          },
        },
        { wait: 500 },
        { shot: { state: 'result', what: 'Result: {text}', textOf: '.estimate-result__verdict', full: true } },
        { open: 'details.estimate-result__fold' },
        { wait: 300 },
        { shot: { state: 'result-open', what: 'Result with its lists open', full: true } },
        { noteUrl: 'result link' },
        { reload: true },
        { waitFor: { selector: '.estimate-result', timeout: 10000, orNote: '{run} result reloaded · the result did not render after a reload' } },
        { wait: 300 },
        { shot: { state: 'result-reloaded', what: 'Result after a reload' } },
        {
          fresh: [
            { waitFor: { selector: '.estimate-result', timeout: 10000, orNote: '{run} result forwarded · the result did not render in a fresh browser' } },
            { wait: 300 },
            { shot: { state: 'result-forwarded', what: 'Result opened from its link in a fresh browser (forwarded)', full: true } },
          ],
        },
        { media: 'print', steps: [{ wait: 300 }, { shot: { state: 'result-print', what: 'Result as printed (full page)', full: 'only' } }] },
        { within: 'form.estimate-send', prefix: 'estimate-send', steps: sendForm },
      ],
    },
    {
      name: 'nav',
      steps: [
        { goto: '/' },
        { shot: { state: 'closed', what: 'Header closed' } },
        {
          forEach: 'header details[data-nav-menu]',
          visibleOnly: true,
          label: 'summary',
          steps: [{ click: 'summary' }, { wait: 300 }, { shot: { state: 'open', what: 'Menu „{label}" open' } }, { click: 'summary' }, { wait: 200 }],
        },
      ],
    },
    {
      name: 'signup',
      steps: [
        { goto: '/' },
        { ifPresent: 'footer form', then: [{ within: 'footer form', prefix: 'signup-home', steps: signup }], else: [{ note: 'signup · the home page footer has no form, step skipped' }] },
        { goto: '/pricing/' },
        { ifPresent: 'footer form', then: [{ within: 'footer form', prefix: 'signup-pricing', steps: signup }], else: [{ note: 'signup · the pricing footer has no form, step skipped' }] },
      ],
    },
  ],
};
