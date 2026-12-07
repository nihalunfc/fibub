// Sudoku logic: parse, check, solve, count, hint, generate. Plain TypeScript, no DOM.
// A grid is an array of 81 numbers, 0 = empty, row by row.
export type Grid = number[];

export function parseGrid(s: string): Grid | null {
  const t = s.replace(/\s+/g, '');
  if (t.length !== 81 || !/^[0-9.\-_]+$/.test(t)) return null;
  return [...t].map((c) => (c >= '1' && c <= '9' ? Number(c) : 0));
}
export const gridToString = (g: Grid): string => g.map((v) => (v ? String(v) : '.')).join('');

const ROW = (i: number) => Math.floor(i / 9);
const COL = (i: number) => i % 9;
const BOX = (i: number) => Math.floor(ROW(i) / 3) * 3 + Math.floor(COL(i) / 3);
const UNITS: number[][] = [];
for (let r = 0; r < 9; r++) UNITS.push(Array.from({ length: 9 }, (_, c) => r * 9 + c));
for (let c = 0; c < 9; c++) UNITS.push(Array.from({ length: 9 }, (_, r) => r * 9 + c));
for (let b = 0; b < 9; b++) UNITS.push(Array.from({ length: 9 }, (_, k) => (Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)));
const PEERS: number[][] = Array.from({ length: 81 }, (_, i) => {
  const s = new Set<number>();
  for (const u of UNITS) if (u.includes(i)) for (const j of u) if (j !== i) s.add(j);
  return [...s];
});

/** Cells that break the rules: a digit that appears twice in a row, column or box. */
export function conflicts(g: Grid): number[] {
  const bad = new Set<number>();
  for (const u of UNITS) {
    const seen = new Map<number, number>();
    for (const i of u) {
      const v = g[i];
      if (!v) continue;
      if (seen.has(v)) { bad.add(i); bad.add(seen.get(v)!); } else seen.set(v, i);
    }
  }
  return [...bad].sort((a, b) => a - b);
}

/** Bit mask (bits 1..9) of the digits still allowed in a cell. */
function candMask(g: Grid, i: number): number {
  let used = 0;
  for (const j of PEERS[i]) if (g[j]) used |= 1 << g[j];
  return 0x3fe & ~used;
}
const bitCount = (m: number) => { let c = 0; while (m) { c += m & 1; m >>= 1; } return c; };
export const candidates = (g: Grid, i: number): number[] => {
  if (g[i]) return [];
  const m = candMask(g, i);
  return [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => m & (1 << d));
};

/** Backtracking with naked-single propagation and fewest-candidates-first. Finds up to `limit` solutions. */
export function solveAll(start: Grid, limit = 2): Grid[] {
  if (start.length !== 81 || conflicts(start).length) return [];
  const found: Grid[] = [];
  const g = start.slice();
  const rec = (): void => {
    if (found.length >= limit) return;
    const filled: number[] = [];
    // propagate naked singles
    for (;;) {
      let best = -1, bestMask = 0, bestN = 10, progress = false;
      for (let i = 0; i < 81; i++) {
        if (g[i]) continue;
        const m = candMask(g, i);
        const n = bitCount(m);
        if (n === 0) { for (const f of filled) g[f] = 0; return; }
        if (n === 1) { g[i] = 31 - Math.clz32(m); filled.push(i); progress = true; continue; }
        if (n < bestN) { bestN = n; best = i; bestMask = m; }
      }
      if (progress) continue;
      if (best === -1) { found.push(g.slice()); for (const f of filled) g[f] = 0; return; }
      for (let d = 1; d <= 9 && found.length < limit; d++) {
        if (!(bestMask & (1 << d))) continue;
        g[best] = d; rec(); g[best] = 0;
      }
      for (const f of filled) g[f] = 0;
      return;
    }
  };
  rec();
  return found;
}
export const solve = (g: Grid): Grid | null => solveAll(g, 1)[0] ?? null;
/** 0, 1 or 2 (2 means two or more). */
export const countSolutions = (g: Grid): number => solveAll(g, 2).length;

export type Hint =
  | { kind: 'naked'; cell: number; digit: number; text: string }
  | { kind: 'hidden'; cell: number; digit: number; text: string }
  | { kind: 'guess'; text: string }
  | { kind: 'none'; text: string };
const where = (i: number) => 'row ' + (ROW(i) + 1) + ', column ' + (COL(i) + 1);
const UNIT_NAME = (u: number) => (u < 9 ? 'row ' + (u + 1) : u < 18 ? 'column ' + (u - 8) : 'box ' + (u - 17));

/** The next logical step: a naked single, then a hidden single, otherwise "guess needed". */
export function hint(g: Grid): Hint {
  if (conflicts(g).length) return { kind: 'none', text: 'Some numbers clash. Fix the highlighted cells first.' };
  if (g.every((v) => v)) return { kind: 'none', text: 'The grid is full.' };
  for (let i = 0; i < 81; i++) {
    if (g[i]) continue;
    const c = candidates(g, i);
    if (c.length === 0) return { kind: 'none', text: 'The cell in ' + where(i) + ' has no number that fits, so an earlier entry is wrong.' };
    if (c.length === 1) return { kind: 'naked', cell: i, digit: c[0], text: 'Naked single: the cell in ' + where(i) + ' must be ' + c[0] + ', because every other number already appears in its row, column or box.' };
  }
  for (let u = 0; u < 27; u++) {
    for (let d = 1; d <= 9; d++) {
      if (UNITS[u].some((i) => g[i] === d)) continue;
      const spots = UNITS[u].filter((i) => !g[i] && candidates(g, i).includes(d));
      if (spots.length === 1) return { kind: 'hidden', cell: spots[0], digit: d, text: 'Hidden single: in ' + UNIT_NAME(u) + ', the number ' + d + ' can only go in ' + where(spots[0]) + ', because every other empty cell there is blocked.' };
    }
  }
  return { kind: 'guess', text: 'No naked or hidden single is left. This puzzle needs a guess or a more advanced technique.' };
}

/** Wrong entries: clashes, plus (if the puzzle has one solution) entries that differ from it. */
export function findMistakes(current: Grid, givens: Grid): { clashes: number[]; wrong: number[]; solvable: boolean } {
  const clashes = conflicts(current);
  const sols = solveAll(givens, 2);
  const wrong: number[] = [];
  if (sols.length === 1) for (let i = 0; i < 81; i++) if (current[i] && !givens[i] && current[i] !== sols[0][i]) wrong.push(i);
  return { clashes, wrong, solvable: sols.length > 0 };
}

export type Level = 'easy' | 'medium' | 'hard';
const TARGET: Record<Level, number> = { easy: 40, medium: 32, hard: 25 };
const rnd = (n: number, rand: () => number) => Math.floor(rand() * n);
function shuffle<T>(a: T[], rand: () => number): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1, rand); [a[i], a[j]] = [a[j], a[i]]; }
  return a;
}
export function randomSolved(rand: () => number = Math.random): Grid {
  const g: Grid = new Array(81).fill(0);
  // seed the diagonal boxes in random order, then let the solver finish
  for (const b of [0, 4, 8]) {
    const d = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
    for (let k = 0; k < 9; k++) g[(Math.floor(b / 3) * 3 + Math.floor(k / 3)) * 9 + (b % 3) * 3 + (k % 3)] = d[k];
  }
  // randomise the rest by trying digits in random order via a shuffled relabelling of the first solution
  const s = solve(g)!;
  const map = shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9], rand);
  return s.map((v) => map[v - 1]);
}
/** A new puzzle with exactly one solution. Removes clues one at a time while keeping it unique. */
export function generate(level: Level, rand: () => number = Math.random): { puzzle: Grid; solution: Grid } {
  const solution = randomSolved(rand);
  const puzzle = solution.slice();
  let clues = 81;
  for (const i of shuffle(Array.from({ length: 81 }, (_, k) => k), rand)) {
    if (clues <= TARGET[level]) break;
    const keep = puzzle[i];
    puzzle[i] = 0;
    if (countSolutions(puzzle) !== 1) puzzle[i] = keep; else clues--;
  }
  return { puzzle, solution };
}
