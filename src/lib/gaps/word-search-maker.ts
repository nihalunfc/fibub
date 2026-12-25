// Pure logic for the word search maker (#T1495). Seeded so the same words and seed give the same puzzle.
export type Rng = () => number;
export type Placed = { word: string; r: number; c: number; dr: number; dc: number };
export type Puzzle = { size: number; grid: string[][]; placed: Placed[]; unplaced: string[] };
export type Dirs = { across: boolean; down: boolean; diagonal: boolean; backwards: boolean };

export function mulberry32(seed: number): Rng {
  let a = seed >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

/** Letters only, upper case, accents folded, no repeats. Words under 2 letters are dropped. */
export function cleanWords(text: string): string[] {
  const out: string[] = [], seen = new Set<string>();
  for (const raw of text.split(/\r?\n|,|;/)) {
    const w = raw.normalize('NFD').replace(/[̀-ͯ]/g, '').toUpperCase().replace(/[^A-Z]/g, '');
    if (w.length >= 2 && !seen.has(w)) { seen.add(w); out.push(w); }
  }
  return out;
}

export function directions(d: Dirs): [number, number][] {
  const base: [number, number][] = [];
  if (d.across) base.push([0, 1]);
  if (d.down) base.push([1, 0]);
  if (d.diagonal) base.push([1, 1], [-1, 1]);
  const all = base.slice();
  if (d.backwards) for (const [a, b] of base) all.push([-a, -b]);
  return all;
}

// A few words we do not want to appear by accident in the filler. Deliberately short: this is a minimal guard, not a filter for typed words.
const AVOID = ['ASS', 'SEX', 'TIT', 'DAMN', 'CRAP', 'SHIT', 'FUCK', 'CUNT', 'COCK', 'DICK', 'PISS', 'BITCH', 'WHORE', 'SLUT', 'NAZI', 'RAPE', 'PORN', 'ANAL', 'ARSE', 'BUM', 'FAG', 'GAY'];

const LINE8: [number, number][] = [[0, 1], [1, 0], [1, 1], [-1, 1], [0, -1], [-1, 0], [-1, -1], [1, -1]];

function canPlace(grid: string[][], size: number, w: string, r: number, c: number, dr: number, dc: number): boolean {
  const er = r + dr * (w.length - 1), ec = c + dc * (w.length - 1);
  if (er < 0 || ec < 0 || er >= size || ec >= size) return false;
  for (let i = 0; i < w.length; i++) { const v = grid[r + dr * i][c + dc * i]; if (v !== '' && v !== w[i]) return false; }
  return true;
}

export function generate(wordsIn: string[], size: number, d: Dirs, seed: number): Puzzle {
  const rng = mulberry32(seed);
  const dirs = directions(d);
  const grid: string[][] = Array.from({ length: size }, () => Array(size).fill(''));
  const locked: boolean[][] = Array.from({ length: size }, () => Array(size).fill(false));
  const placed: Placed[] = [], unplaced: string[] = [];
  const words = wordsIn.slice().sort((a, b) => b.length - a.length);
  for (const w of words) {
    const options: [number, number, number, number][] = [];
    if (w.length <= size) for (const [dr, dc] of dirs) for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (canPlace(grid, size, w, r, c, dr, dc)) options.push([r, c, dr, dc]);
    if (!options.length) { unplaced.push(w); continue; }
    // prefer spots that cross an existing word a little, but pick at random among all
    const [r, c, dr, dc] = options[Math.floor(rng() * options.length)];
    for (let i = 0; i < w.length; i++) { grid[r + dr * i][c + dc * i] = w[i]; locked[r + dr * i][c + dc * i] = true; }
    placed.push({ word: w, r, c, dr, dc });
  }
  const letters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) if (!locked[r][c]) grid[r][c] = letters[Math.floor(rng() * 26)];
  // minimal guard: re-roll filler letters that spell something on the avoid list
  for (let pass = 0; pass < 40; pass++) {
    const bad = findAvoid(grid, size, locked); if (!bad.length) break;
    for (const [r, c] of bad) grid[r][c] = letters[Math.floor(rng() * 26)];
  }
  return { size, grid, placed, unplaced };
}

/** Filler cells that are part of an avoided word (only runs that include at least one filler cell). */
export function findAvoid(grid: string[][], size: number, locked: boolean[][]): [number, number][] {
  const hits: [number, number][] = [];
  for (let r = 0; r < size; r++) for (let c = 0; c < size; c++) for (const [dr, dc] of LINE8) for (const bad of AVOID) {
    const er = r + dr * (bad.length - 1), ec = c + dc * (bad.length - 1);
    if (er < 0 || ec < 0 || er >= size || ec >= size) continue;
    let ok = true; for (let i = 0; i < bad.length; i++) if (grid[r + dr * i][c + dc * i] !== bad[i]) { ok = false; break; }
    if (!ok) continue;
    for (let i = 0; i < bad.length; i++) { const rr = r + dr * i, cc = c + dc * i; if (!locked[rr][cc]) hits.push([rr, cc]); }
  }
  return hits;
}

/** Reads every placed word back out of the grid (used to check the puzzle and to draw the answer key). */
export function cellsOf(p: Placed): [number, number][] { return Array.from({ length: p.word.length }, (_, i) => [p.r + p.dr * i, p.c + p.dc * i] as [number, number]); }
export function readBack(pz: Puzzle, p: Placed): string { return cellsOf(p).map(([r, c]) => pz.grid[r][c]).join(''); }
