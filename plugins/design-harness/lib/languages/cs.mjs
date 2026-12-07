/**
 * Czech language preset. This file and the test fixtures of this preset are
 * the only places in the plugin where Czech appears.
 *
 * Every value is plain data, so `design-harness config show` can print it; a
 * tool builds its RegExp from `pattern` and `flags`. An nbsp rule's pattern
 * matches the plain space that should be a non-breaking space (U+00A0).
 */
export default {
  code: 'cs',
  name: 'Czech',
  /** Marks a transcription of lettering must keep exactly as drawn, letter by letter. */
  diacritics: ['ř', 'í', 'á', 'ú', 'ů', 'ě', 'š', 'č', 'ž', 'ý', 'é', 'ň', 'ť', 'ď'],
  /** How a face may draw a mark, for the transcription question (or null). */
  transcriptionNote: 'many serif faces draw the caron of ď and ť as a short stroke beside the letter',
  nbspRules: [
    {
      id: 'one-letter-word',
      what: 'after a one-letter preposition or conjunction (k, s, v, z, o, u, a, i)',
      pattern: '(?<=(?:^|[\\s\\u00a0(\\[„"\'])[ksvzouaiKSVZOUAI]) (?=\\S)',
      flags: 'gu',
    },
    {
      id: 'digit-groups',
      what: 'between the thousands groups of a number',
      pattern: '(?<=\\d) (?=\\d{3}(?!\\d))',
      flags: 'gu',
    },
    {
      id: 'number-unit',
      what: 'between a number and its unit or currency',
      pattern: '(?<=\\d) (?=(?:%|Kč|€|ms|min|h|s|kB|MB|GB|TB|km|kg|g|m|cm|mm|ks)(?![\\p{L}\\d]))',
      flags: 'gu',
    },
    {
      id: 'date',
      what: 'inside a date written with dots (1. 1. 2026)',
      pattern: '(?<=\\d\\.) (?=\\d)',
      flags: 'gu',
    },
  ],
  /**
   * Titles and abbreviations whose full stop does not end a sentence, beyond the
   * copy evaluator's own (Dr, Mr, Prof …).
   */
  abbreviations: ['MUDr', 'MDDr', 'MVDr', 'RNDr', 'PharmDr', 'PhDr', 'JUDr', 'Ing', 'Mgr', 'Bc', 'doc', 'např', 'tzv', 'tj', 'resp', 'odst', 'písm', 'č'],
  /** The font subset a face must carry to set the language. */
  glyphSubset: 'latin-ext',
  /** Letters a face must carry; many faces lack ě ř ů ť ď ň. */
  requiredGlyphs: 'áčďéěíňóřšťúůýžÁČĎÉĚÍŇÓŘŠŤÚŮÝŽ',
  /**
   * Route names that mean the sign-in page, for `design-harness setup`'s `signIn`
   * (compared without case, accents, hyphens or underscores).
   */
  signInWords: ['přihlášení', 'přihlásit', 'přihlásit-se', 'prihlaseni'],
  /** Frequent words of the language, by which `setup` tells the language of a surface's records. */
  commonWords: ['je', 'se', 'na', 'že', 'pro', 'který', 'která', 'které', 'jsou', 'není', 'nebo', 'jak', 'také', 'když'],
  /**
   * The walker's send words (`design-harness site-walks`): a button whose label has a
   * word beginning with one of these (case and accents ignored; a phrase matches its
   * words in order) would send data off the page, and is never pressed. Stems, so
   * one covers a verb's forms (odeslat, odešlete, odeslání).
   */
  sendWords: [
    'odesl', 'odešl', 'posl', 'pošl', 'zasl', 'zašl', 'přihlás', 'odhlás', 'registr', 'zaregistr',
    'objedn', 'koup', 'kup', 'zakoup', 'zaplat', 'platb', 'rezerv', 'zarezerv', 'odebír', 'odběr',
    'požád', 'popt', 'potvrd', 'ulož', 'smaz', 'nahr', 'zveřejn', 'daruj', 'darov', 'pozv', 'kontaktuj',
    'vytvořit účet',
  ],
  /** The walker's back words: a button labelled with one goes back a step and is never taken as the way forward. */
  backWords: ['zpět', 'zpátky', 'předchozí'],
  /**
   * The values the walker types into a form's fields: a name, an e-mail at
   * example.com, a phone number, a number, a company, a short sentence, and a word
   * or two for any other text field.
   */
  fillValues: {
    name: 'Jana Nováková',
    email: 'jana.novakova@example.com',
    phone: '+420 601 123 456',
    number: '12',
    company: 'Příklad s.r.o.',
    sentence: 'Krátká poznámka, aby byl formulář vidět vyplněný.',
    text: 'Ukázka',
  },
  /**
   * Words in a field's label or placeholder that say which value it takes, beyond
   * the English ones the walker knows (name, email, phone, company, message …).
   */
  fieldWords: {
    name: ['jméno', 'příjmení'],
    email: ['e-mail', 'mail'],
    phone: ['telefon', 'mobil'],
    company: ['firma', 'společnost', 'organizace'],
    sentence: ['zpráva', 'poznámka', 'dotaz', 'popis', 'vzkaz'],
  },
};
