// Maze generator logic: seeded PRNG, two generators, solver. Plain TypeScript, no DOM.
export const N = 1, E = 2, S = 4, W = 8; // wall bits: a set bit means a wall on that side
export type Algo = 'backtracker' | 'prim';
export type Maze = { w: number; h: number; walls: number[]; start: number; end: number; seed: string; algo: Algo };

export const PRESETS: Record<string, { w: number; h: number; algo: Algo }> = {
  easy: { w: 10, h: 10, algo: 'backtracker' },
  medium: { w: 20, h: 20, algo: 'backtracker' },
  hard: { w: 35, h: 35, algo: 'prim' },
  expert: { w: 50, h: 50, algo: 'prim' },
};

/** Small fast seeded generator: returns numbers from 0 up to but not including 1. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6D2B79F5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** Turn any typed seed into a 32-bit number (FNV-1a). */
export function seedNumber(seed: string): number {
  let h = 2166136261;
  for (let i = 0; i < seed.length; i++) { h ^= seed.charCodeAt(i); h = Math.imul(h, 16777619); }
  return h >>> 0;
}

const DX = { [N]: 0, [E]: 1, [S]: 0, [W]: -1 } as Record<number, number>;
const DY = { [N]: -1, [E]: 0, [S]: 1, [W]: 0 } as Record<number, number>;
const OPP = { [N]: S, [E]: W, [S]: N, [W]: E } as Record<number, number>;
const DIRS = [N, E, S, W];

export function generate(w: number, h: number, algo: Algo, seed: string): Maze {
  w = Math.max(2, Math.min(100, Math.floor(w))); h = Math.max(2, Math.min(100, Math.floor(h)));
  const rnd = mulberry32(seedNumber(seed));
  const walls = new Array(w * h).fill(15);
  const seen = new Array(w * h).fill(false);
  const nbr = (c: number, d: number) => {
    const x = (c % w) + DX[d], y = Math.floor(c / w) + DY[d];
    return x < 0 || y < 0 || x >= w || y >= h ? -1 : y * w + x;
  };
  const carve = (c: number, d: number, n: number) => { walls[c] &= ~d; walls[n] &= ~OPP[d]; };
  if (algo === 'prim') {
    // Randomised Prim: grow from cell 0, always joining a random frontier cell to the maze.
    const frontier: [number, number][] = []; // [cell in maze, direction]
    const add = (c: number) => { seen[c] = true; for (const d of DIRS) { const n = nbr(c, d); if (n >= 0 && !seen[n]) frontier.push([c, d]); } };
    add(0);
    while (frontier.length) {
      const i = Math.floor(rnd() * frontier.length);
      const [c, d] = frontier[i];
      frontier[i] = frontier[frontier.length - 1]; frontier.pop();
      const n = nbr(c, d);
      if (seen[n]) continue;
      carve(c, d, n); add(n);
    }
  } else {
    // Recursive backtracker (depth-first with an explicit stack): long winding corridors.
    const stack = [0];
    seen[0] = true;
    while (stack.length) {
      const c = stack[stack.length - 1];
      const open = DIRS.filter((d) => { const n = nbr(c, d); return n >= 0 && !seen[n]; });
      if (!open.length) { stack.pop(); continue; }
      const d = open[Math.floor(rnd() * open.length)];
      const n = nbr(c, d);
      carve(c, d, n); seen[n] = true; stack.push(n);
    }
  }
  return { w, h, walls, start: 0, end: w * h - 1, seed, algo };
}

/** Cells you can step to from c (no wall between). */
export function openNeighbours(m: Maze, c: number): number[] {
  const out: number[] = [];
  for (const d of DIRS) {
    if (m.walls[c] & d) continue;
    const x = (c % m.w) + DX[d], y = Math.floor(c / m.w) + DY[d];
    if (x >= 0 && y >= 0 && x < m.w && y < m.h) out.push(y * m.w + x);
  }
  return out;
}

/** Number of open passages (each shared side counted once). A perfect maze has cells - 1. */
export function passages(m: Maze): number {
  let n = 0;
  for (let c = 0; c < m.walls.length; c++) { if (!(m.walls[c] & E) && (c % m.w) < m.w - 1) n++; if (!(m.walls[c] & S) && Math.floor(c / m.w) < m.h - 1) n++; }
  return n;
}

/** Shortest path from start to end by breadth-first search, as a list of cell numbers. */
export function solve(m: Maze): number[] {
  const prev = new Array(m.walls.length).fill(-2);
  prev[m.start] = -1;
  const queue = [m.start];
  for (let i = 0; i < queue.length; i++) {
    const c = queue[i];
    if (c === m.end) break;
    for (const n of openNeighbours(m, c)) if (prev[n] === -2) { prev[n] = c; queue.push(n); }
  }
  if (prev[m.end] === -2) return [];
  const path: number[] = [];
  for (let c = m.end; c !== -1; c = prev[c]) path.push(c);
  return path.reverse();
}

/** How many cells can be reached from the start. */
export function reachable(m: Maze): number {
  const seen = new Set([m.start]);
  const stack = [m.start];
  while (stack.length) for (const n of openNeighbours(m, stack.pop() as number)) if (!seen.has(n)) { seen.add(n); stack.push(n); }
  return seen.size;
}

/** A short random seed from a 0-to-1 rng. */
export function randomSeed(rnd: () => number): string {
  let s = '';
  for (let i = 0; i < 6; i++) s += 'abcdefghjkmnpqrstuvwxyz23456789'[Math.floor(rnd() * 31)];
  return s;
}
