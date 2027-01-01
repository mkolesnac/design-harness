// Pure helpers for text messages. No I/O here; sending is in src/notify.ts.

// GSM 03.38 basic character set (without the escape character).
const GSM_BASIC =
  '@£$¥èéùìòÇ\nØø\rÅåΔ_ΦΓΛΩΠΨΣΘΞÆæßÉ !"#¤%&\'()*+,-./0123456789:;<=>?' +
  '¡ABCDEFGHIJKLMNOPQRSTUVWXYZÄÖÑÜ§¿abcdefghijklmnopqrstuvwxyzäöñüà';

// Extension table: each of these takes two characters' worth of space.
const GSM_EXTENDED = '^{}\\[~]|€\f';

// Characters that commonly arrive from Word or phones and would force UCS-2.
const REPLACEMENTS: [RegExp, string][] = [
  [/[\u2018\u2019\u201A\u2032]/g, "'"],
  [/[\u201C\u201D\u201E\u2033]/g, '"'],
  [/[\u2013\u2014\u2212]/g, '-'],
  [/\u2026/g, '...'],
  [/[\u00A0\u2007\u202F]/g, ' '],
];

export function normaliseForGsm(text: string): string {
  return REPLACEMENTS.reduce((t, [re, to]) => t.replace(re, to), text);
}

export interface SegmentCount {
  encoding: 'GSM-7' | 'UCS-2';
  length: number;
  segments: number;
}

/**
 * How many message parts a text needs. We're charged per part, and so are practices.
 * GSM-7: 160 in one part, 153 per part when split. UCS-2: 70 in one part, 67 per part when split.
 */
export function countSegments(text: string): SegmentCount {
  let gsmLength = 0;
  for (const ch of text) {
    if (GSM_BASIC.includes(ch)) gsmLength += 1;
    else if (GSM_EXTENDED.includes(ch)) gsmLength += 2;
    else {
      const length = text.length; // UTF-16 code units, which is what UCS-2 parts count
      return { encoding: 'UCS-2', length, segments: length <= 70 ? 1 : Math.ceil(length / 67) };
    }
  }
  return { encoding: 'GSM-7', length: gsmLength, segments: gsmLength <= 160 ? 1 : Math.ceil(gsmLength / 153) };
}

/** Returns +447xxxxxxxxx, or null if this isn't a UK mobile number. */
export function normaliseUkMobile(input: string): string | null {
  const s = input.replace(/[\s().-]/g, '');
  const m = s.match(/^(?:\+44|0044|44)0?7(\d{9})$/) ?? s.match(/^07(\d{9})$/);
  return m ? `+447${m[1]}` : null;
}

/** Alphanumeric sender IDs: 1 to 11 letters, digits or spaces, with at least one letter. */
export function isValidSenderId(s: string): boolean {
  return /^(?=.*[A-Za-z])[A-Za-z0-9 ]{1,11}$/.test(s);
}

export function renderTemplate(body: string, vars: Record<string, string>): string {
  return body.replace(/\{(\w+)\}/g, (whole, key: string) => vars[key] ?? whole);
}
