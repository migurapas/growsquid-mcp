// Estimates how wide a title and description are in Google results (Arial), without a browser.
// Character widths in em for Arial, close enough for a length check. Google: title about 600px at 20px,
// description about 920px at 14px on desktop.
const NARROW = "ijlI|.,:;'!`ftr[](){} ";
const WIDE = 'mwMW@%';
const CAPS = 'ABCDEFGHJKLNOPQRSTUVXYZ&';

function emWidth(ch) {
  if (NARROW.includes(ch)) return 0.28;
  if (WIDE.includes(ch)) return 0.86;
  if (CAPS.includes(ch)) return 0.68;
  if (/[0-9]/.test(ch)) return 0.556;
  if (/[a-z]/.test(ch)) return 0.53;
  return 0.6;
}

const px = (text, size) => Math.round(Array.from(text).reduce((s, ch) => s + emWidth(ch), 0) * size);

export function snippetReport(title = '', description = '') {
  const t = px(title, 20);
  const d = px(description, 14);
  const verdict = (v, max) => (v > max ? 'too long, Google will likely cut it' : v < max * 0.55 ? 'short, there is room for more' : 'good length');
  return [
    `Title: ${Array.from(title).length} characters, about ${t} of 600 px: ${verdict(t, 600)}.`,
    `Description: ${Array.from(description).length} characters, about ${d} of 920 px: ${verdict(d, 920)}.`,
    'Pixel widths are estimates. For an exact visual preview use https://growsquid.com/tools/google-snippet-preview',
  ].join('\n');
}
