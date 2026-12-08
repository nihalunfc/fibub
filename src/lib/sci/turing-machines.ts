// Turing machines (no DOM): a rule-text parser, a fast engine with exact and translated-cycle detection, space-time diagrams, and presets.
export const BLANK = '_';
export type Machine = { states: string[]; symbols: string[]; start: number; halt: boolean[]; S: number; write: Int16Array; move: Int8Array; next: Int16Array; ruleCount: number; text: string };
const HALT_NAMES = new Set(['halt', 'h', 'accept', 'reject', 'qaccept', 'qreject', 'qhalt']);
export const isHaltName = (s: string) => HALT_NAMES.has(s.toLowerCase());

/** Rules, one per line: `state read write move next` (L, R or S). Optional `->` and commas are ignored. `*` reads any other symbol; writing `*` keeps the symbol. `start: name` picks the first state. `#` starts a comment. Halting states: halt, accept, reject, H. */
export function parseMachine(text: string, extraSymbols = ''): { machine?: Machine; errors: string[] } {
  const errors: string[] = [], rules: { st: string; rd: string; wr: string; mv: string; nx: string; line: number }[] = []; let start = '';
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.replace(/(#|\/\/).*$/, '').replace(/->|=>|,|;/g, ' ').trim(); if (!line) return;
    const sm = line.match(/^start\s*:?\s*(\S+)$/i); if (sm) { start = sm[1]; return; }
    const t = line.split(/\s+/); if (t.length !== 5) { errors.push(`Line ${i + 1}: expected 5 parts (state, symbol read, symbol written, move L, R or S, next state) but found ${t.length}.`); return; }
    const [st, rd, wr, mv, nx] = t;
    if ([rd, wr].some((s) => [...s].length !== 1)) { errors.push(`Line ${i + 1}: symbols must be single characters (use _ for blank).`); return; }
    if (!/^[LRSlrs]$/.test(mv)) { errors.push(`Line ${i + 1}: the move must be L, R or S (stay), not "${mv}".`); return; }
    rules.push({ st, rd, wr, mv: mv.toUpperCase(), nx, line: i + 1 });
  });
  if (!rules.length && !errors.length) errors.push('Type at least one rule, for example: A _ 1 R halt');
  if (errors.length) return { errors };
  const states: string[] = [], sidx = new Map<string, number>(), id = (s: string) => { let k = sidx.get(s); if (k === undefined) { k = states.length; states.push(s); sidx.set(s, k); } return k; };
  const symbols = [BLANK], yidx = new Map<string, number>([[BLANK, 0]]), sy = (c: string) => { let k = yidx.get(c); if (k === undefined) { k = symbols.length; symbols.push(c); yidx.set(c, k); } return k; };
  const first = start || rules[0].st; id(first);
  for (const r of rules) { id(r.st); id(r.nx); if (r.rd !== '*') sy(r.rd); if (r.wr !== '*') sy(r.wr); }
  for (const c of extraSymbols) sy(c);
  if (start && !rules.some((r) => r.st === start) && !isHaltName(start)) return { errors: [`The start state "${start}" has no rules.`] };
  const S = symbols.length, ns = states.length, write = new Int16Array(ns * S).fill(-1), move = new Int8Array(ns * S), next = new Int16Array(ns * S).fill(-1), seen = new Set<string>();
  for (const r of rules) { if (r.rd === '*') continue; const key = r.st + '\u0000' + r.rd; if (seen.has(key)) return { errors: [`Line ${r.line}: state ${r.st} already has a rule for symbol ${r.rd}. A Turing machine has at most one.`] }; seen.add(key); const t = id(r.st) * S + sy(r.rd); write[t] = r.wr === '*' ? sy(r.rd) : sy(r.wr); move[t] = r.mv === 'L' ? -1 : r.mv === 'R' ? 1 : 0; next[t] = id(r.nx); }
  for (const r of rules) if (r.rd === '*') for (let y = 0; y < S; y++) { const t = id(r.st) * S + y; if (next[t] < 0) { write[t] = r.wr === '*' ? y : sy(r.wr); move[t] = r.mv === 'L' ? -1 : r.mv === 'R' ? 1 : 0; next[t] = id(r.nx); } }
  const halt = states.map(isHaltName);
  return { machine: { states, symbols, start: sidx.get(first)!, halt, S, write, move, next, ruleCount: rules.length, text }, errors };
}

const hmix = (pos: number, sym: number) => { let h = Math.imul(pos | 0, 0x9e3779b1) ^ Math.imul(sym + 1, 0x85ebca6b); h ^= h >>> 15; h = Math.imul(h, 0x2c1b3c6d); h ^= h >>> 12; return h | 0; };
export type Loop = { kind: 'exact' | 'right' | 'left'; period: number; shift: number };
export type Stop = 'running' | 'halted' | 'stuck' | 'loop' | 'limit';

export class TM {
  m: Machine; tape: Uint8Array; off: number; pos = 0; state: number; steps = 0; nonblank = 0; minPos = 0; maxPos = 0; halted = false; stuck: { state: string; sym: string } | null = null; loop: Loop | null = null; hash = 0; detect: boolean;
  private bPow = 1; private bLam = 0; private sState = -1; private sPos = 0; private sHash = 0;
  private evR: { step: number; pos: number; snap: Uint8Array; idx: number }[] = []; private minSegR: number[] = []; private curMinR = 0;
  private evL: { step: number; pos: number; snap: Uint8Array; idx: number }[] = []; private maxSegL: number[] = []; private curMaxL = 0;
  private evCountR = 0; private evCountL = 0;
  constructor(m: Machine, input = '', detect = true) {
    this.m = m; this.detect = detect; this.state = m.start; const len = Math.max(64, 4 * input.length + 64); this.tape = new Uint8Array(len); this.off = len >> 1;
    for (let i = 0; i < input.length; i++) { const y = m.symbols.indexOf(input[i]); const v = y < 0 ? 0 : y; this.tape[this.off + i] = v; if (v) { this.nonblank++; this.hash ^= hmix(i, v); } }
    this.maxPos = Math.max(0, input.length - 1); this.minPos = 0; this.sState = this.state; this.sPos = 0; this.sHash = this.hash; this.curMinR = 0; this.curMaxL = 0;
    this.evR = Array.from({ length: m.states.length }, () => null as any); this.evL = Array.from({ length: m.states.length }, () => null as any); this.halted = m.halt[this.state];
  }
  get status(): Stop { return this.stuck ? 'stuck' : this.halted ? 'halted' : this.loop ? 'loop' : 'running'; }
  read(p: number) { const i = p + this.off; return i >= 0 && i < this.tape.length ? this.tape[i] : 0; }
  private grow() { const n = this.tape.length, t = new Uint8Array(n * 2), shift = n >> 1; t.set(this.tape, shift); this.tape = t; this.off += shift; }
  private snap(p: number, dir: number): Uint8Array { const s = new Uint8Array(64); for (let i = 0; i < 64; i++) s[i] = this.read(p - dir * i); return s; }
  /** Run up to `max` more steps; returns the number executed. Stops early on halting, a missing rule or a detected loop. */
  run(max: number): number {
    const m = this.m, S = m.S, W = m.write, Mv = m.move, Nx = m.next, Ha = m.halt, det = this.detect; if (this.halted || this.stuck || this.loop) return 0;
    let tape = this.tape, off = this.off, pos = this.pos, st = this.state, hash = this.hash, nb = this.nonblank, n = 0, minP = this.minPos, maxP = this.maxPos;
    while (n < max) {
      const idx = pos + off, sym = tape[idx], t = st * S + sym, nx = Nx[t];
      if (nx < 0) { this.stuck = { state: m.states[st], sym: m.symbols[sym] }; break; }
      const w = W[t]; if (w !== sym) { if (sym) { nb--; hash ^= hmix(pos, sym); } if (w) { nb++; hash ^= hmix(pos, w); } tape[idx] = w; }
      pos += Mv[t]; st = nx; n++; this.steps++;
      if (pos + off < 0 || pos + off >= tape.length) { this.tape = tape; this.off = off; this.grow(); tape = this.tape; off = this.off; }
      if (Ha[st]) { this.halted = true; if (pos > maxP) maxP = pos; if (pos < minP) minP = pos; break; }
      if (pos > maxP) { maxP = pos; if (det) { this.pos = pos; this.state = st; this.tape = tape; this.off = off; if (this.fresh(1)) break; } }
      else if (pos < minP) { minP = pos; if (det) { this.pos = pos; this.state = st; this.tape = tape; this.off = off; if (this.fresh(-1)) break; } }
      if (det) {
        if (pos < this.curMinR) this.curMinR = pos; if (pos > this.curMaxL) this.curMaxL = pos;
        this.bLam++;
        if (st === this.sState && pos === this.sPos && hash === this.sHash) { this.loop = { kind: 'exact', period: this.bLam, shift: 0 }; break; }
        if (this.bLam === this.bPow) { this.sState = st; this.sPos = pos; this.sHash = hash; this.bPow *= 2; this.bLam = 0; }
      }
    }
    this.tape = tape; this.off = off; this.pos = pos; this.state = st; this.hash = hash; this.nonblank = nb; this.minPos = minP; this.maxPos = maxP; return n;
  }
  /** The head just reached a never-visited cell on one side. If the same state arrived there before and the stretch of tape the head used in between looks identical, the machine repeats forever, shifted. */
  private fresh(dir: 1 | -1): boolean {
    const R = dir === 1, evs = R ? this.evR : this.evL, segs = R ? this.minSegR : this.maxSegL, p = this.pos, s = this.state; const last = evs[s];
    // close the segment that ended at this event: the extreme the head reached since the previous event
    segs.push(R ? this.curMinR : this.curMaxL); const e = segs.length - 1; if (R) this.curMinR = p; else this.curMaxL = p;
    if (last && e - last.idx <= 4000) {
      let ext = R ? Infinity : -Infinity; for (let i = last.idx; i <= e; i++) ext = R ? Math.min(ext, segs[i]) : Math.max(ext, segs[i]);
      const w = R ? last.pos - ext : ext - last.pos;
      if (w <= 62) { const now = this.snap(p, dir); let same = true; for (let i = 0; i <= w; i++) if (now[i] !== last.snap[i]) { same = false; break; } if (same) { this.loop = { kind: R ? 'right' : 'left', period: this.steps - last.step, shift: Math.abs(p - last.pos) }; return true; } }
    }
    evs[s] = { step: this.steps, pos: p, snap: this.snap(p, dir), idx: segs.length };
    return false;
  }
  /** Tape from a to b inclusive as a string. */
  text(a: number, b: number) { let o = ''; for (let p = a; p <= b; p++) o += this.m.symbols[this.read(p)]; return o; }
  /** Written part of the tape (first to last non-blank cell). */
  written() { let a = this.minPos, b = this.maxPos; while (a <= b && !this.read(a)) a++; while (b >= a && !this.read(b)) b--; return a > b ? '' : this.text(a, b); }
}

export type RunResult = { steps: number; status: Stop; nonblank: number; tape: string; extent: number; loop: Loop | null; stuck: { state: string; sym: string } | null; minPos: number; maxPos: number; state: string };
export function runMachine(m: Machine, input: string, limit: number, detect = true): RunResult {
  const t = new TM(m, input, detect); t.run(limit); const done = t.status; const st: Stop = done === 'running' ? 'limit' : done;
  return { steps: t.steps, status: st, nonblank: t.nonblank, tape: t.written(), extent: t.maxPos - t.minPos + 1, loop: t.loop, stuck: t.stuck, minPos: t.minPos, maxPos: t.maxPos, state: m.states[t.state] };
}
export type Diagram = { rows: Uint8Array[]; heads: number[]; times: number[]; cols: number; minPos: number; maxPos: number; bucket: number };
/** Space-time diagram: the tape at up to `maxRows` evenly spaced times (columns merged into buckets if wider than `maxCols`). */
export function diagram(m: Machine, input: string, totalSteps: number, maxRows = 240, maxCols = 360): Diagram {
  const pre = new TM(m, input, false); pre.run(totalSteps); const a = pre.minPos, b = pre.maxPos, width = b - a + 1, bucket = Math.max(1, Math.ceil(width / maxCols)), cols = Math.ceil(width / bucket);
  const R = Math.max(2, Math.min(maxRows, totalSteps + 1)), t = new TM(m, input, false), rows: Uint8Array[] = [], heads: number[] = [], times: number[] = [];
  for (let r = 0; r < R; r++) { const target = Math.round((r * totalSteps) / (R - 1)); if (target > t.steps) t.run(target - t.steps); const row = new Uint8Array(cols); for (let p = a; p <= b; p++) { const v = t.read(p), c = Math.floor((p - a) / bucket); if (v > row[c]) row[c] = v; } rows.push(row); heads.push(Math.floor((t.pos - a) / bucket)); times.push(t.steps); }
  return { rows, heads, times, cols, minPos: a, maxPos: b, bucket };
}

// ---------- presets ----------
export type Preset = { id: string; name: string; note: string; rules: string; input: string; limit: number; expect?: { steps?: number; ones?: number; tape?: string; status: Stop } };
const bb = (rows: string) => rows.trim().split('\n').map((l) => l.trim()).join('\n');
export const PRESETS: Preset[] = [
  { id: 'add', name: 'Unary addition: 111 + 11', note: 'Numbers are strings of 1s. The machine runs right to the +, turns it into a 1 (joining the two blocks), runs to the end and rubs out the last 1. 3 + 2 = 5.', input: '111+11', limit: 10000, rules: bb(`
    # unary addition
    s 1 1 R s
    s + 1 R t
    t 1 1 R t
    t _ _ L u
    u 1 _ S halt`), expect: { tape: '11111', status: 'halted', steps: 8 } },
  { id: 'inc', name: 'Binary increment: 1011', note: 'Run to the right end, then carry leftwards: 1s become 0s until a 0 (or blank) becomes 1. 1011 + 1 = 1100.', input: '1011', limit: 10000, rules: bb(`
    s 0 0 R s
    s 1 1 R s
    s _ _ L c
    c 1 0 L c
    c 0 1 S halt
    c _ 1 S halt`), expect: { tape: '1100', status: 'halted' } },
  { id: 'pal', name: 'Palindrome check: 0110', note: 'Erase the first symbol, remember it, run to the end, compare with the last symbol and erase it, come back, repeat. Ends in accept or reject.', input: '0110', limit: 100000, rules: bb(`
    start: q0
    q0 0 _ R r0
    q0 1 _ R r1
    q0 _ _ S accept
    r0 0 0 R r0
    r0 1 1 R r0
    r0 _ _ L c0
    r1 0 0 R r1
    r1 1 1 R r1
    r1 _ _ L c1
    c0 0 _ L back
    c0 1 1 S reject
    c0 _ _ S accept
    c1 1 _ L back
    c1 0 0 S reject
    c1 _ _ S accept
    back 0 0 L back
    back 1 1 L back
    back _ _ R q0`), expect: { status: 'halted' } },
  { id: 'copy', name: 'Copy a block of 1s: 111', note: 'Mark a 1 with X, carry a copy to the right end, return, repeat, then turn the Xs back into 1s. 111 becomes 111_111.', input: '111', limit: 100000, rules: bb(`
    s 1 X R a
    s _ _ L z
    a 1 1 R a
    a _ _ R b
    b 1 1 R b
    b _ 1 L c
    c 1 1 L c
    c _ _ L d
    d 1 1 L d
    d X X R s
    z X 1 L z
    z _ _ S halt`), expect: { tape: '111_111', status: 'halted' } },
  { id: 'bb2', name: 'Busy beaver, 2 states', note: 'The 2-state champion: 6 steps, 4 ones, the most any halting 2-state machine can do.', input: '', limit: 1000, rules: bb(`
    A _ 1 R B
    A 1 1 L B
    B _ 1 L A
    B 1 1 R H`), expect: { steps: 6, ones: 4, status: 'halted' } },
  { id: 'bb3', name: 'Busy beaver, 3 states (most steps)', note: 'Runs the longest of all halting 3-state machines: 21 steps, leaving 5 ones. (A different 3-state machine leaves the most ones, 6: the two records belong to different machines.)', input: '', limit: 1000, rules: bb(`
    A _ 1 R B
    A 1 1 R H
    B _ 1 L B
    B 1 _ R C
    C _ 1 L C
    C 1 1 L A`), expect: { steps: 21, ones: 5, status: 'halted' } },
  { id: 'bb3b', name: 'Busy beaver, 3 states (most ones)', note: 'Leaves the most ones of all halting 3-state machines: 6 ones, after 14 steps.', input: '', limit: 1000, rules: bb(`
    A _ 1 R B
    A 1 1 R H
    B _ _ R C
    B 1 1 R B
    C _ 1 L C
    C 1 1 L A`), expect: { steps: 14, ones: 6, status: 'halted' } },
  { id: 'bb4', name: 'Busy beaver, 4 states', note: 'The 4-state champion: 107 steps, 13 ones.', input: '', limit: 1000, rules: bb(`
    A _ 1 R B
    A 1 1 L B
    B _ 1 L A
    B 1 _ L C
    C _ 1 R H
    C 1 1 L D
    D _ 1 R D
    D 1 _ R A`), expect: { steps: 107, ones: 13, status: 'halted' } },
  { id: 'bb5', name: 'Busy beaver, 5 states (47 million steps)', note: 'The 5-state champion found in 1989 by Marxen and Buntrock: 47,176,870 steps and 4,098 ones. In 2024 the bbchallenge collaboration proved that no 5-state machine does better. Press "Run fast".', input: '', limit: 60000000, rules: bb(`
    A _ 1 R B
    A 1 1 L C
    B _ 1 R C
    B 1 1 R B
    C _ 1 R D
    C 1 _ L E
    D _ 1 L A
    D 1 1 L D
    E _ 1 R H
    E 1 _ L A`), expect: { steps: 47176870, ones: 4098, status: 'halted' } },
  { id: 'forever', name: 'Broken: runs off to the right forever', note: 'Write a 1, step right, repeat. It never halts, and the loop detector sees that the same thing repeats one cell further along.', input: '', limit: 100000, rules: 's _ 1 R s', expect: { status: 'loop' } },
  { id: 'bounce', name: 'Broken: bounces back and forth', note: 'Two states that move right then left again on the same cells: the whole configuration repeats exactly, which the detector spots.', input: '', limit: 100000, rules: bb(`
    a _ _ R b
    b _ _ L a`), expect: { status: 'loop' } },
  { id: 'counter', name: 'Broken: a binary counter that never stops', note: 'It counts 1, 10, 11, 100, ... forever, so the tape keeps growing and no configuration ever repeats. The simple detector cannot prove it will not halt; only the step limit ends the run. In general no program can decide this.', input: '', limit: 200000, rules: bb(`
    r 0 0 R r
    r 1 1 R r
    r _ _ L c
    c 1 0 L c
    c 0 1 R r
    c _ 1 R r`), expect: { status: 'limit' } },
  { id: 'missing', name: 'Broken: a missing rule stops it', note: 'Binary-increment machine with the rule for state c reading blank deleted. On 111 the carry runs off the left end, there is no rule, and the machine stops without ever reaching a halt state.', input: '111', limit: 10000, rules: bb(`
    s 0 0 R s
    s 1 1 R s
    s _ _ L c
    c 1 0 L c
    c 0 1 S halt`), expect: { status: 'stuck' } },
];
