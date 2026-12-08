// Pure logic for the bingo cards tool (#T1494). Every function takes an `rng` (returns 0 <= x < 1) so tests can seed it.
export type Rng = () => number;
export const FREE = 'FREE';

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
/** Random numbers from the browser's crypto source (falls back to Math.random only where crypto is missing). */
export function cryptoRng(): Rng {
  const c: any = (globalThis as any).crypto;
  if (!c?.getRandomValues) return Math.random;
  const buf = new Uint32Array(2);
  return () => { c.getRandomValues(buf); return (buf[0] * 2097152 + (buf[1] >>> 11)) / 9007199254740992; };
}
export function shuffle<T>(arr: T[], rng: Rng): T[] {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
const range = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => lo + i);

/** 75-ball card: 5 columns B I N G O drawing from 1-15, 16-30, 31-45, 46-60, 61-75; centre is free. Returns rows of 5. */
export function card75(rng: Rng): (number | string)[][] {
  const cols = [0, 1, 2, 3, 4].map((c) => shuffle(range(c * 15 + 1, c * 15 + 15), rng).slice(0, 5));
  const rows: (number | string)[][] = [0, 1, 2, 3, 4].map((r) => cols.map((col) => col[r]));
  rows[2][2] = FREE;
  return rows;
}

/** UK 90-ball ticket: 3 rows x 9 columns, 15 numbers, 5 per row, 1 to 3 per column, columns 1-9, 10-19, ... 80-90, ascending down each column. Blanks are 0. */
export function ticket90(rng: Rng): number[][] {
  for (;;) {
    const counts = Array(9).fill(1); let left = 6;
    while (left > 0) { const c = Math.floor(rng() * 9); if (counts[c] < 3) { counts[c]++; left--; } }
    const rowsUsed: number[][] = counts.map((n) => shuffle([0, 1, 2], rng).slice(0, n).sort());
    const rowCount = [0, 0, 0]; for (const rs of rowsUsed) for (const r of rs) rowCount[r]++;
    if (rowCount.some((n) => n !== 5)) continue;
    const grid = [Array(9).fill(0), Array(9).fill(0), Array(9).fill(0)];
    for (let c = 0; c < 9; c++) {
      const lo = c === 0 ? 1 : c * 10, hi = c === 8 ? 90 : c * 10 + 9;
      const nums = shuffle(range(lo, hi), rng).slice(0, counts[c]).sort((a, b) => a - b);
      rowsUsed[c].forEach((r, i) => { grid[r][c] = nums[i]; });
    }
    return grid;
  }
}

/** Word bingo card of size x size from a list; odd sizes can have a free centre. Needs enough words. */
export function wordCard(words: string[], size: number, freeCentre: boolean, rng: Rng): string[][] {
  const cells = size * size - (freeCentre && size % 2 === 1 ? 1 : 0);
  if (words.length < cells) throw new Error(`Need at least ${cells} different words`);
  const pick = shuffle(words, rng).slice(0, cells); let k = 0;
  const mid = (size - 1) / 2;
  return Array.from({ length: size }, (_, r) => Array.from({ length: size }, (_, c) => (freeCentre && size % 2 === 1 && r === mid && c === mid ? FREE : pick[k++])));
}

export const cardKey = (card: (number | string)[][]): string => card.map((r) => r.join(',')).join('|');
export const cleanWords = (text: string): string[] => { const seen = new Set<string>(); const out: string[] = []; for (const w of text.split(/\r?\n|,/).map((s) => s.trim()).filter(Boolean)) { const k = w.toLowerCase(); if (!seen.has(k)) { seen.add(k); out.push(w); } } return out; };

/** N different cards. If there are not enough possible different cards, returns fewer and says how many were asked for. */
export function makeCards(kind: '75' | '90' | 'words', count: number, rng: Rng, opts: { words?: string[]; size?: number; free?: boolean } = {}): { cards: (number | string)[][][]; short: boolean } {
  const cards: (number | string)[][][] = []; const seen = new Set<string>(); let tries = 0;
  while (cards.length < count && tries < count * 50 + 200) {
    tries++;
    const c = kind === '75' ? card75(rng) : kind === '90' ? ticket90(rng) : wordCard(opts.words || [], opts.size || 5, !!opts.free, rng);
    // word cards that are the same words in another order are still different cards, but the same grid is not
    const k = cardKey(c); if (seen.has(k)) continue; seen.add(k); cards.push(c);
  }
  return { cards, short: cards.length < count };
}

/** Checks the rules of a 75-ball card (used by tests). */
export function valid75(card: (number | string)[][]): boolean {
  if (card.length !== 5 || card.some((r) => r.length !== 5) || card[2][2] !== FREE) return false;
  const all: number[] = [];
  for (let c = 0; c < 5; c++) for (let r = 0; r < 5; r++) { if (r === 2 && c === 2) continue; const v = card[r][c] as number; if (typeof v !== 'number' || v < c * 15 + 1 || v > c * 15 + 15) return false; all.push(v); }
  return new Set(all).size === 24;
}
/** Checks the rules of a UK 90-ball ticket. */
export function valid90(t: number[][]): boolean {
  if (t.length !== 3 || t.some((r) => r.length !== 9)) return false;
  if (t.some((r) => r.filter((v) => v > 0).length !== 5)) return false;
  for (let c = 0; c < 9; c++) {
    const lo = c === 0 ? 1 : c * 10, hi = c === 8 ? 90 : c * 10 + 9;
    const col = t.map((r) => r[c]).filter((v) => v > 0);
    if (col.length < 1 || col.length > 3 || col.some((v) => v < lo || v > hi)) return false;
    for (let i = 1; i < col.length; i++) if (col[i] <= col[i - 1]) return false;
  }
  return true;
}

/** The caller: draws each item once, in random order, and keeps the history. */
export class Caller {
  deck: string[]; called: string[] = [];
  constructor(items: string[], rng: Rng) { this.deck = shuffle(items, rng); }
  next(): string | null { const v = this.deck.pop(); if (v === undefined) return null; this.called.push(v); return v; }
  get left(): number { return this.deck.length; }
}
/** Caller items for each game: 75 balls have their letter (B1, N40), 90 balls plain numbers. */
export function ballItems(kind: '75' | '90'): string[] {
  if (kind === '90') return range(1, 90).map(String);
  return range(1, 75).map((n) => 'BINGO'[Math.floor((n - 1) / 15)] + n);
}
