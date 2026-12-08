// Emoji helpers: search, skin tones, code points and HTML entities. Pure TypeScript, no DOM.
export type Row = [string, string, string, number, number];

export const TONES: { id: number; name: string; mod: string }[] = [
  { id: 0, name: 'Default', mod: '' },
  { id: 1, name: 'Light', mod: '\u{1F3FB}' },
  { id: 2, name: 'Medium-light', mod: '\u{1F3FC}' },
  { id: 3, name: 'Medium', mod: '\u{1F3FD}' },
  { id: 4, name: 'Medium-dark', mod: '\u{1F3FE}' },
  { id: 5, name: 'Dark', mod: '\u{1F3FF}' },
];

// Put the tone modifier right after the first symbol (the hand, face or person); the variation selector is dropped.
export function withTone(emoji: string, tone: number): string {
  const mod = TONES[tone]?.mod || '';
  if (!mod) return emoji;
  const cps = [...emoji].filter((c) => c !== '️');
  return cps[0] + mod + cps.slice(1).join('');
}

export function codePoints(emoji: string): string {
  return [...emoji].map((c) => 'U+' + (c.codePointAt(0) as number).toString(16).toUpperCase().padStart(4, '0')).join(' ');
}

export function htmlEntity(emoji: string): string {
  return [...emoji].map((c) => '&#x' + (c.codePointAt(0) as number).toString(16).toUpperCase() + ';').join('');
}

// Every word typed must appear at the start of a word in the name or keywords; names match before keywords.
export function search(rows: Row[], query: string, cat = -1): Row[] {
  const words = query.toLowerCase().split(/[\s,]+/).filter(Boolean);
  const list = cat >= 0 ? rows.filter((r) => r[3] === cat) : rows;
  if (!words.length) return list;
  const scored: [number, Row][] = [];
  for (const r of list) {
    const nameWords = r[1].toLowerCase().split(/[^a-z0-9]+/);
    const keyWords = r[2].toLowerCase().split(/[^a-z0-9]+/);
    let score = 0, all = true;
    for (const w of words) {
      if (nameWords.some((n) => n === w)) score += 3;
      else if (nameWords.some((n) => n.startsWith(w))) score += 2;
      else if (keyWords.some((k) => k.startsWith(w))) score += 1;
      else { all = false; break; }
    }
    if (all) scored.push([score, r]);
  }
  return scored.sort((a, b) => b[0] - a[0]).map((s) => s[1]);
}
