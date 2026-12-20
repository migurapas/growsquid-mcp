// Look-alike Unicode "fonts" for Instagram, LinkedIn and other plain text fields.
const SCRIPT_EX = { B: 'ℬ', E: 'ℰ', F: 'ℱ', H: 'ℋ', I: 'ℐ', L: 'ℒ', M: 'ℳ', R: 'ℛ', e: 'ℯ', g: 'ℊ', o: 'ℴ' };
const FRAKTUR_EX = { C: 'ℭ', H: 'ℌ', I: 'ℑ', R: 'ℜ', Z: 'ℨ' };
const DOUBLE_EX = { C: 'ℂ', H: 'ℍ', N: 'ℕ', P: 'ℙ', Q: 'ℚ', R: 'ℝ', Z: 'ℤ' };

export const STYLES = {
  bold: { upper: 0x1d5d4, lower: 0x1d5ee, digit: 0x1d7ec },
  italic: { upper: 0x1d608, lower: 0x1d622 },
  bolditalic: { upper: 0x1d63c, lower: 0x1d656 },
  serifbold: { upper: 0x1d400, lower: 0x1d41a, digit: 0x1d7ce },
  script: { upper: 0x1d49c, lower: 0x1d4b6, exceptions: SCRIPT_EX },
  boldscript: { upper: 0x1d4d0, lower: 0x1d4ea },
  gothic: { upper: 0x1d504, lower: 0x1d51e, exceptions: FRAKTUR_EX },
  outline: { upper: 0x1d538, lower: 0x1d552, digit: 0x1d7d8, exceptions: DOUBLE_EX },
  typewriter: { upper: 0x1d670, lower: 0x1d68a, digit: 0x1d7f6 },
  underline: { combine: '\u0332' },
  strikethrough: { combine: '\u0336' },
};

const UMLAUT = { ä: 'a', ö: 'o', ü: 'u', Ä: 'A', Ö: 'O', Ü: 'U' };

function styleChar(ch, s) {
  if (s.combine) return /\s/.test(ch) ? ch : ch + s.combine;
  if (UMLAUT[ch]) return styleChar(UMLAUT[ch], s) + '\u0308';
  if (s.exceptions && ch in s.exceptions) return s.exceptions[ch];
  const c = ch.charCodeAt(0);
  if (ch >= 'A' && ch <= 'Z' && s.upper) return String.fromCodePoint(s.upper + c - 65);
  if (ch >= 'a' && ch <= 'z' && s.lower) return String.fromCodePoint(s.lower + c - 97);
  if (ch >= '0' && ch <= '9' && s.digit) return String.fromCodePoint(s.digit + c - 48);
  return ch;
}

export function applyStyle(text, style) {
  const s = STYLES[style];
  if (!s) throw new Error(`Unknown style "${style}". Use one of: ${Object.keys(STYLES).join(', ')}`);
  return Array.from(text.normalize('NFC')).map((ch) => styleChar(ch, s)).join('');
}
