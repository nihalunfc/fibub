// #T1477 Chess clock: pure logic. Side 0 is the player at the bottom (White), side 1 the top (Black). No DOM.
export type Mode = 'none' | 'fischer' | 'bronstein' | 'delay';
export type Cfg = { ms: [number, number]; inc: [number, number]; mode: Mode };
export type St = {
  cfg: Cfg;
  left: [number, number]; // time left at the start of the running turn
  moves: [number, number];
  turn: -1 | 0 | 1; // whose clock runs; -1 = not started yet
  running: boolean;
  turnStart: number; // Date.now() when this turn began (or resumed)
  flagged: -1 | 0 | 1;
  paused: number; // ms of the current turn already used when paused
};

export const PRESETS: { label: string; min: number; inc: number }[] = [
  { label: '1+0', min: 1, inc: 0 }, { label: '3+2', min: 3, inc: 2 }, { label: '5+0', min: 5, inc: 0 },
  { label: '10+5', min: 10, inc: 5 }, { label: '15+10', min: 15, inc: 10 }, { label: '30+0', min: 30, inc: 0 },
  { label: '90+30', min: 90, inc: 30 },
];

export function newGame(cfg: Cfg): St {
  return { cfg, left: [cfg.ms[0], cfg.ms[1]], moves: [0, 0], turn: -1, running: false, turnStart: 0, flagged: -1, paused: 0 };
}
const other = (s: 0 | 1): 0 | 1 => (s === 0 ? 1 : 0);

// Time spent so far in the running turn, minus any free delay.
function spent(st: St, now: number, side: 0 | 1): number {
  if (!st.running || st.turn !== side) return 0;
  const used = Math.max(0, now - st.turnStart);
  return st.cfg.mode === 'delay' ? Math.max(0, used - st.cfg.inc[side]) : used;
}
export function remaining(st: St, now: number, side: 0 | 1): number {
  if (st.flagged === side) return 0;
  return Math.max(0, st.left[side] - spent(st, now, side));
}
// Which side (if any) has run out of time right now.
export function flagCheck(st: St, now: number): -1 | 0 | 1 {
  if (st.flagged >= 0) return st.flagged;
  for (const s of [0, 1] as const) if (st.turn === s && st.running && remaining(st, now, s) <= 0) return s;
  return -1;
}
// The player on `side` presses their own half: their move is done and the other clock starts.
export function tap(st: St, side: 0 | 1, now: number): St {
  if (st.flagged >= 0) return st;
  if (st.turn === -1) {
    return { ...st, turn: other(side), running: true, turnStart: now, moves: [...st.moves] as [number, number] };
  }
  if (!st.running || st.turn !== side) return st;
  const f = flagCheck(st, now);
  if (f >= 0) return { ...st, left: setAt(st.left, side, 0), flagged: f, running: false };
  const used = Math.max(0, now - st.turnStart);
  let left = st.left[side] - spent(st, now, side);
  const inc = st.cfg.inc[side];
  if (st.cfg.mode === 'fischer') left += inc;
  else if (st.cfg.mode === 'bronstein') left += Math.min(inc, used);
  const moves: [number, number] = [...st.moves] as [number, number];
  moves[side]++;
  return { ...st, left: setAt(st.left, side, left), moves, turn: other(side), turnStart: now };
}
function setAt(a: [number, number], i: 0 | 1, v: number): [number, number] {
  const r: [number, number] = [a[0], a[1]]; r[i] = v; return r;
}
export function pause(st: St, now: number): St {
  if (!st.running || st.turn < 0) return st;
  return { ...st, running: false, paused: Math.max(0, now - st.turnStart) };
}
// Resuming gives the turn back the time it had already used, so a delay is not given twice.
export function resume(st: St, now: number): St {
  if (st.running || st.turn < 0 || st.flagged >= 0) return st;
  return { ...st, running: true, turnStart: now - st.paused, paused: 0 };
}

// Time as text: m:ss, h:mm:ss, and tenths under 20 seconds.
export function fmt(ms: number): string {
  const t = Math.max(0, ms);
  const p = (n: number) => String(n).padStart(2, '0');
  if (t < 20000) return '0:' + p(Math.floor(t / 1000)) + '.' + (Math.floor(t / 100) % 10);
  const s = Math.ceil(t / 1000);
  const h = Math.floor(s / 3600), m = Math.floor((s % 3600) / 60), sec = s % 60;
  return h > 0 ? h + ':' + p(m) + ':' + p(sec) : m + ':' + p(sec);
}
