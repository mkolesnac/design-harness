/**
 * English language preset.
 *
 * Every value is plain data, so `design-harness config show` can print it; a
 * tool builds its RegExp from `pattern` and `flags`. An nbsp rule's pattern
 * matches the plain space that should be a non-breaking space (U+00A0).
 */
export default {
  code: 'en',
  name: 'English',
  /** Marks a transcription of lettering must keep exactly as drawn (none beyond ASCII letters). */
  diacritics: [],
  /** How a face may draw a mark, for the transcription question (or null). */
  transcriptionNote: null,
  nbspRules: [
    {
      id: 'number-unit',
      what: 'between a number and its unit',
      pattern: '(?<=\\d) (?=(?:ms|min|h|s|kB|MB|GB|TB|km|kg|g|m|cm|mm)(?![\\p{L}\\d]))',
      flags: 'gu',
    },
  ],
  /**
   * Titles and abbreviations whose full stop does not end a sentence, beyond the
   * copy evaluator's own (Dr, Mr, Prof …).
   */
  abbreviations: [],
  /** The font subset a face must carry to set the language. */
  glyphSubset: 'latin',
  /** Letters beyond ASCII a face must carry (none for English). */
  requiredGlyphs: '',
  /**
   * Route names that mean the sign-in page, for `design-harness setup`'s `signIn`
   * (compared without case, accents, hyphens or underscores).
   */
  signInWords: ['login', 'log-in', 'signin', 'sign-in', 'logon'],
  /** Frequent words of the language, by which `setup` tells the language of a surface's records. */
  commonWords: ['the', 'and', 'of', 'to', 'is', 'for', 'with', 'that', 'what', 'who', 'it', 'are'],
  /**
   * The walker's send words (`design-harness site-walks`): a button whose label has a
   * word beginning with one of these (case and accents ignored; a phrase matches its
   * words in order) would send data off the page, and is never pressed.
   */
  sendWords: [
    'send', 'submit', 'subscribe', 'sign up', 'signup', 'sign in', 'log in', 'login', 'sign out', 'log out',
    'register', 'join', 'request', 'book', 'reserve', 'pay', 'buy', 'order', 'checkout', 'check out',
    'purchase', 'donate', 'apply', 'confirm', 'post', 'publish', 'upload', 'save', 'delete', 'invite', 'create',
    'contact', 'enrol', 'enroll', 'get a quote',
  ],
  /** The walker's back words: a button labelled with one goes back a step and is never taken as the way forward. */
  backWords: ['back', 'previous', 'prev', 'go back'],
  /**
   * The values the walker types into a form's fields: a name, an e-mail at
   * example.com, a phone number, a number, a company, a short sentence, and a word
   * or two for any other text field.
   */
  fillValues: {
    name: 'Jane Doe',
    email: 'jane.doe@example.com',
    phone: '+1 555 0100',
    number: '12',
    company: 'Example Ltd',
    sentence: 'A short note, to see the form filled in.',
    text: 'Sample text',
  },
  /**
   * Words in a field's label or placeholder that say which value it takes, beyond
   * the English ones the walker knows (name, email, phone, company, message …).
   */
  fieldWords: { name: [], email: [], phone: [], company: [], sentence: [] },
};
