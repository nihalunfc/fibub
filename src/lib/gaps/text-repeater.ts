// Pure logic for the text repeater and the blank-text characters.
export const MAX_COUNT = 10000;
export const MAX_CHARS = 5 * 1024 * 1024; // 5 million characters in the result

export type SepKind = 'none' | 'space' | 'newline' | 'comma' | 'custom';
export function separator(kind: SepKind, custom = ''): string {
  switch (kind) {
    case 'none': return '';
    case 'space': return ' ';
    case 'newline': return '\n';
    case 'comma': return ', ';
    default: return custom.replace(/\\n/g, '\n').replace(/\\t/g, '\t');
  }
}

export type Result = { text: string; times: number; capped: boolean };
/** Repeat text `count` times (1 to 10,000) joined by sep. numbered adds "1. ", "2. " ... in front of each copy. Stops before the result passes 5 MB. */
export function repeatText(text: string, count: number, sep = '', numbered = false): Result {
  const n = Math.max(0, Math.min(MAX_COUNT, Math.floor(count) || 0));
  const parts: string[] = [];
  let len = 0, capped = n < Math.floor(count) && count > MAX_COUNT;
  for (let i = 0; i < n; i++) {
    const piece = (numbered ? `${i + 1}. ` : '') + text;
    const add = piece.length + (i ? sep.length : 0);
    if (len + add > MAX_CHARS) { capped = true; break; }
    parts.push(piece); len += add;
  }
  return { text: parts.join(sep), times: parts.length, capped };
}

/** Invisible characters that look blank. */
export const BLANKS: { id: string; name: string; code: string; char: string; where: string }[] = [
  { id: 'hangul', name: 'Hangul filler', code: 'U+3164', char: 'ㅤ', where: 'Often accepted in game names and profile names on many apps. Some sites trim it or show a box.' },
  { id: 'braille', name: 'Braille blank', code: 'U+2800', char: '⠀', where: 'Looks like a wide space, and is accepted in many bios and captions. Some fonts show a faint dot grid.' },
  { id: 'zwsp', name: 'Zero-width space', code: 'U+200B', char: '​', where: 'Takes no room at all. Good for line breaks in text, but many apps remove it or call a name empty.' },
];
export function blankText(id: string, n = 1): string {
  const b = BLANKS.find((x) => x.id === id);
  return b ? b.char.repeat(Math.max(1, Math.min(1000, n))) : '';
}
export function sizeLabel(chars: number): string {
  return chars < 1024 ? `${chars} characters` : chars < 1048576 ? `${(chars / 1024).toFixed(1)} KB` : `${(chars / 1048576).toFixed(2)} MB`;
}
