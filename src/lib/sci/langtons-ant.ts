// Langton's ant and turmites on a square grid that grows as needed. Pure maths, no DOM.
// Each cell has a colour 0..m-1. An ant turns by the rule letter for its cell's colour (R right, L left, N straight, U about-turn),
// the cell moves to the next colour, and the ant steps forward. The whole step is reversible, so the ant can also run backwards.

export const DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0]; // 0 up, 1 right, 2 down, 3 left (y grows downward)
const TURN: Record<string, number> = { N: 0, R: 1, U: 2, L: 3 };
export const MAX_COLOURS = 24, MAX_SIDE = 4096, MARGIN = 48;

export function parseRule(s: string): { turns: number[]; error?: string; text: string } {
  const text = s.toUpperCase().replace(/\s+/g, '');
  if (text.length < 2) return { turns: [], text, error: 'Type at least two letters, for example RL.' };
  if (text.length > MAX_COLOURS) return { turns: [], text, error: `At most ${MAX_COLOURS} letters.` };
  const bad = [...text].find((c) => !(c in TURN)); if (bad) return { turns: [], text, error: `"${bad}" is not a turn. Use R (right), L (left), N (straight on) or U (about-turn).` };
  return { turns: [...text].map((c) => TURN[c]), text };
}

export type AntStart = { x: number; y: number; d: number }; // x, y relative to the middle of the board

export class World {
  side = 256; cells = new Uint8Array(this.side * this.side);
  ax: number[] = []; ay: number[] = []; ad: number[] = [];
  readonly turns: Uint8Array; readonly m: number; readonly starts: AntStart[];
  steps = 0; coloured = 0; full = false;
  minX = 0; maxX = 0; minY = 0; maxY = 0;
  hist = new Int32Array(2 * 8192); // ring of ant 0 positions, by step number
  histFrom = 0;
  readonly scatter: { r: number; density: number; seed: number } | null;
  constructor(turns: number[], starts: AntStart[] = [{ x: 0, y: 0, d: 0 }], scatter: { r: number; density: number; seed: number } | null = null) {
    this.turns = Uint8Array.from(turns); this.m = turns.length; this.starts = starts.map((s) => ({ ...s })); this.scatter = scatter;
    this.reset();
  }
  reset() {
    this.side = 256; this.cells = new Uint8Array(this.side * this.side); this.steps = 0; this.coloured = 0; this.full = false;
    const c = this.side >> 1; this.ax = this.starts.map((s) => c + s.x); this.ay = this.starts.map((s) => c + s.y); this.ad = this.starts.map((s) => s.d & 3);
    if (this.scatter) { // a random starting mess: each cell in the square gets colour 1 with the given probability
      const { r, density, seed } = this.scatter; let a = seed >>> 0;
      for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); if ((((t ^ (t >>> 14)) >>> 0) / 4294967296) < density) { this.cells[(c + y) * this.side + c + x] = 1; this.coloured++; } }
    }
    this.resetBox(); this.histFrom = 0; this.record();
  }
  private resetBox() { this.minX = Math.min(...this.ax); this.maxX = Math.max(...this.ax); this.minY = Math.min(...this.ay); this.maxY = Math.max(...this.ay); }
  private record() { this.hist[(this.steps & 8191) * 2] = this.ax[0]; this.hist[(this.steps & 8191) * 2 + 1] = this.ay[0]; }
  private grow(): boolean {
    if (this.side * 2 > MAX_SIDE) { this.full = true; return false; }
    const s = this.side, S = s * 2, off = s >> 1, nc = new Uint8Array(S * S);
    for (let y = 0; y < s; y++) nc.set(this.cells.subarray(y * s, y * s + s), (y + off) * S + off);
    this.cells = nc; this.side = S;
    this.ax = this.ax.map((v) => v + off); this.ay = this.ay.map((v) => v + off);
    this.minX += off; this.maxX += off; this.minY += off; this.maxY += off; return true;
  }
  private needRoom(): boolean {
    for (;;) {
      let ok = true; for (let a = 0; a < this.ax.length; a++) if (this.ax[a] < MARGIN || this.ay[a] < MARGIN || this.ax[a] >= this.side - MARGIN || this.ay[a] >= this.side - MARGIN) ok = false;
      if (ok) return true; if (!this.grow()) return false;
    }
  }
  /** Run forward `n` steps (stops early at the edge of the largest board). Returns steps done. */
  run(n: number): number {
    let done = 0; const nA = this.ax.length, m = this.m, turns = this.turns;
    while (done < n) {
      if (!this.needRoom()) break;
      const c = Math.min(n - done, MARGIN - 4), N = this.side, cells = this.cells;
      for (let s = 0; s < c; s++) {
        for (let a = 0; a < nA; a++) {
          let x = this.ax[a], y = this.ay[a], d = this.ad[a]; const i = y * N + x, st = cells[i];
          d = (d + turns[st]) & 3; const nx = st + 1 === m ? 0 : st + 1; cells[i] = nx;
          if (st === 0) this.coloured++; else if (nx === 0) this.coloured--;
          x += DX[d]; y += DY[d]; this.ax[a] = x; this.ay[a] = y; this.ad[a] = d;
          if (x < this.minX) this.minX = x; else if (x > this.maxX) this.maxX = x; if (y < this.minY) this.minY = y; else if (y > this.maxY) this.maxY = y;
        }
        this.steps++; this.record();
      }
      done += c;
    }
    return done;
  }
  /** Run backward `n` steps (never below step 0). Returns steps undone. */
  back(n: number): number {
    const k = Math.min(n, this.steps), N = this.side, cells = this.cells, m = this.m, turns = this.turns; this.histFrom = this.steps - k;
    for (let s = 0; s < k; s++) {
      for (let a = this.ax.length - 1; a >= 0; a--) {
        let d = this.ad[a]; const x = this.ax[a] - DX[d], y = this.ay[a] - DY[d], i = y * N + x, st = cells[i], pv = st === 0 ? m - 1 : st - 1;
        cells[i] = pv; if (st === 0) this.coloured++; else if (pv === 0) this.coloured--;
        d = (d - turns[pv] + 4) & 3; this.ax[a] = x; this.ay[a] = y; this.ad[a] = d;
      }
      this.steps--;
    }
    this.record(); if (this.steps === 0) this.resetBox();
    return k;
  }
  /** Fingerprint of the coloured cells by position relative to the start (unchanged when the board grows). */
  hash(): number { let h = 2166136261; const c = this.cells, N = this.side, o = N >> 1; for (let i = 0; i < c.length; i++) if (c[i]) { const x = (i % N) - o, y = Math.floor(i / N) - o; h = Math.imul(h ^ ((x * 7919 + y * 104729 + c[i]) | 0), 16777619) >>> 0; } return h; }
  /** Position of ant 0 at step t (only the last 8192 steps are kept). */
  pos(t: number): [number, number] { return [this.hist[(t & 8191) * 2], this.hist[(t & 8191) * 2 + 1]]; }
  /** Look for a highway: the ant repeating the same shift every P steps. Returns period, shift per period and the first step of the pattern. */
  highway(maxP = 1500): { period: number; dx: number; dy: number; since: number } | null {
    if (this.ax.length !== 1) return null;
    const t = this.steps, have = Math.min(t - this.histFrom, 8190);
    for (let P = 2; P <= maxP; P++) {
      if (3 * P + 1 > have) break;
      const [x0, y0] = this.pos(t), [x1, y1] = this.pos(t - P), dx = x0 - x1, dy = y0 - y1;
      if (dx === 0 && dy === 0) continue;
      let ok = true; for (let k = 1; k <= 2 * P && ok; k++) { const [a, b] = this.pos(t - k), [c, e] = this.pos(t - k - P); if (a - c !== dx || b - e !== dy) ok = false; }
      if (!ok) continue;
      let k = 2 * P; while (k + P < have - 1) { const [a, b] = this.pos(t - k - 1), [c, e] = this.pos(t - k - 1 - P); if (a - c !== dx || b - e !== dy) break; k++; }
      return { period: P, dx, dy, since: t - k - P };
    }
    return null;
  }
  box() { return { x0: this.minX, x1: this.maxX, y0: this.minY, y1: this.maxY }; }
}
/** Ants for the presets: n ants in a row, 8 cells apart, alternating facing. */
export function rowOfAnts(n: number): AntStart[] { return Array.from({ length: n }, (_, i) => ({ x: Math.round((i - (n - 1) / 2) * 8), y: 0, d: i % 2 ? 2 : 0 })); }
