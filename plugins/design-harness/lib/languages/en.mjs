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
};
