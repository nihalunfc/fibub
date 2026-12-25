// SAT solver maths (plain TypeScript, no DOM): DIMACS CNF parsing, a CDCL solver (two watched literals, 1UIP clause learning,
// VSIDS, phase saving, Luby restarts, learnt-clause reduction, assumptions) and a DPLL mode (same engine, no learning,
// chronological backtracking), unsatisfiable cores, and encoders for sudoku, n-queens, graph colouring and pigeonhole.
// Literals are DIMACS integers outside this file's Solver class (v or -v, v from 1).
export type Cnf = { nVars: number; clauses: number[][] };
export type Parsed = { cnf: Cnf; warnings: string[] } | { error: string };

export function parseDimacs(text: string): Parsed {
  const warnings: string[] = []; let nVars = -1, declared = -1, cur: number[] = [], maxVar = 0; const clauses: number[][] = [];
  const lines = text.split(/\r?\n/);
  for (let ln = 0; ln < lines.length; ln++) {
    const line = lines[ln].trim(); if (!line || line[0] === 'c') continue; if (line[0] === '%') break;
    if (line[0] === 'p') {
      const m = /^p\s+cnf\s+(\d+)\s+(\d+)\s*$/.exec(line);
      if (!m) return { error: `Line ${ln + 1}: the header must look like "p cnf 5 8" (variables, then clauses).` };
      if (nVars >= 0) return { error: `Line ${ln + 1}: there is a second "p cnf" line.` };
      nVars = Number(m[1]); declared = Number(m[2]); continue;
    }
    for (const tok of line.split(/\s+/)) {
      if (!/^-?\d+$/.test(tok)) return { error: `Line ${ln + 1}: "${tok.slice(0, 20)}" is not a whole number. Clauses are numbers ending in 0.` };
      const x = Number(tok);
      if (x === 0) { clauses.push(cur); cur = []; continue; }
      if (Math.abs(x) > 5e6) return { error: `Line ${ln + 1}: ${tok} is too large.` };
      if (nVars >= 0 && Math.abs(x) > nVars) return { error: `Line ${ln + 1}: literal ${x} is bigger than the ${nVars} variables in the header.` };
      cur.push(x); if (Math.abs(x) > maxVar) maxVar = Math.abs(x);
    }
  }
  if (cur.length) { clauses.push(cur); warnings.push('The last clause had no closing 0; it was kept.'); }
  if (nVars < 0) nVars = maxVar;
  if (declared >= 0 && declared !== clauses.length) warnings.push(`The header says ${declared} clauses but ${clauses.length} were found.`);
  return { cnf: { nVars, clauses }, warnings };
}
export function toDimacs(cnf: Cnf, comment = ''): string {
  return (comment ? comment.split('\n').map((l) => 'c ' + l).join('\n') + '\n' : '') + `p cnf ${cnf.nVars} ${cnf.clauses.length}\n` + cnf.clauses.map((c) => c.join(' ') + ' 0').join('\n') + '\n';
}

export type Status = 'sat' | 'unsat' | 'unknown';
export type Stats = { decisions: number; propagations: number; conflicts: number; learnt: number; restarts: number; maxLevel: number; learntLits: number; reductions: number };
type Clause = { lits: number[]; learnt: boolean; act: number; deleted: boolean };
const lit = (x: number) => (x > 0 ? 2 * (x - 1) : 2 * (-x - 1) + 1);
const dim = (l: number) => ((l & 1) ? -((l >> 1) + 1) : (l >> 1) + 1);
function luby(y: number, x: number) { let size = 1, seq = 0; while (size < x + 1) { seq++; size = 2 * size + 1; } while (size - 1 !== x) { size = (size - 1) >> 1; seq--; x = x % size; } return Math.pow(y, seq); }

export class Solver {
  nVars: number; assigns: Int8Array; level: Int32Array; reason: (Clause | null)[]; phase: Uint8Array; seen: Uint8Array;
  trail: number[] = []; trailLim: number[] = []; qhead = 0; watches: Clause[][]; clauses: Clause[] = []; learnts: Clause[] = [];
  act: Float64Array; varInc = 1; varDecay = 0.95; claInc = 1; ok = true;
  heap: number[] = []; pos: Int32Array;
  stats: Stats = { decisions: 0, propagations: 0, conflicts: 0, learnt: 0, restarts: 0, maxLevel: 0, learntLits: 0, reductions: 0 };
  model: boolean[] | null = null; failed: number[] = []; // failed assumptions (DIMACS literals) after an unsat answer with assumptions
  dpll = false; flipped: boolean[] = []; trace: string[] | null = null; traceMax = 400; traceDropped = 0;
  maxLearnts = 0; private assumptions: number[] = []; private restartNo = 0;
  constructor(nVars: number, opts: { dpll?: boolean; trace?: boolean } = {}) {
    this.nVars = nVars; this.assigns = new Int8Array(nVars); this.level = new Int32Array(nVars); this.reason = new Array(nVars).fill(null);
    this.phase = new Uint8Array(nVars); this.seen = new Uint8Array(nVars); this.watches = Array.from({ length: 2 * nVars }, () => []);
    this.act = new Float64Array(nVars); this.pos = new Int32Array(nVars).fill(-1); this.dpll = !!opts.dpll; if (opts.trace) this.trace = [];
    for (let v = 0; v < nVars; v++) this.heapInsert(v);
  }
  // ----- heap on activity -----
  private less(a: number, b: number) { return this.act[a] > this.act[b]; }
  private up(i: number) { const h = this.heap, x = h[i]; while (i > 0) { const p = (i - 1) >> 1; if (!this.less(x, h[p])) break; h[i] = h[p]; this.pos[h[i]] = i; i = p; } h[i] = x; this.pos[x] = i; }
  private down(i: number) { const h = this.heap, x = h[i], n = h.length; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && this.less(h[c + 1], h[c])) c++; if (!this.less(h[c], x)) break; h[i] = h[c]; this.pos[h[i]] = i; i = c; } h[i] = x; this.pos[x] = i; }
  private heapInsert(v: number) { if (this.pos[v] >= 0) return; this.pos[v] = this.heap.length; this.heap.push(v); this.up(this.pos[v]); }
  private heapPop() { const h = this.heap, x = h[0], last = h.pop()!; this.pos[x] = -1; if (h.length) { h[0] = last; this.pos[last] = 0; this.down(0); } return x; }
  private bumpVar(v: number) { if (this.dpll) return; if ((this.act[v] += this.varInc) > 1e100) { for (let i = 0; i < this.nVars; i++) this.act[i] *= 1e-100; this.varInc *= 1e-100; } if (this.pos[v] >= 0) this.up(this.pos[v]); }
  private bumpClause(c: Clause) { if ((c.act += this.claInc) > 1e20) { for (const l of this.learnts) l.act *= 1e-20; this.claInc *= 1e-20; } }
  /** Branch on variables with more occurrences first (DPLL): a fixed order and a fixed first value. */
  initStaticOrder() {
    const cnt = new Float64Array(this.nVars), pc = new Float64Array(this.nVars), nc = new Float64Array(this.nVars);
    for (const c of this.clauses) for (const l of c.lits) { const w = Math.pow(2, -c.lits.length); cnt[l >> 1] += w; if (l & 1) nc[l >> 1] += w; else pc[l >> 1] += w; }
    for (let v = 0; v < this.nVars; v++) { this.act[v] = cnt[v]; this.phase[v] = pc[v] >= nc[v] ? 1 : 0; }
    this.heap = []; this.pos.fill(-1); for (let v = 0; v < this.nVars; v++) this.heapInsert(v);
  }
  // ----- core -----
  value(l: number) { const a = this.assigns[l >> 1]; return a === 0 ? 0 : (l & 1) ? -a : a; }
  get decisionLevel() { return this.trailLim.length; }
  private enqueue(l: number, from: Clause | null) { const v = l >> 1; this.assigns[v] = (l & 1) ? -1 : 1; this.level[v] = this.decisionLevel; this.reason[v] = from; this.trail.push(l); this.stats.propagations++; }
  private attach(c: Clause) { this.watches[c.lits[0]].push(c); this.watches[c.lits[1]].push(c); }
  /** Adds an original clause (DIMACS literals) at decision level 0. Returns false if the formula is now known to be unsatisfiable. */
  addClause(dl: number[]): boolean {
    if (!this.ok) return false; if (this.decisionLevel > 0) this.cancelUntil(0);
    const ls = Array.from(new Set(dl.map(lit))).sort((a, b) => a - b); for (let i = 1; i < ls.length; i++) if (ls[i] === (ls[i - 1] ^ 1) && (ls[i] >> 1) === (ls[i - 1] >> 1)) return true; // tautology
    const keep: number[] = []; for (const l of ls) { const v = this.value(l); if (v === 1) return true; if (v === 0) keep.push(l); }
    if (keep.length === 0) { this.ok = false; return false; }
    if (keep.length === 1) { this.enqueue(keep[0], null); if (this.propagate()) { this.ok = false; return false; } return true; }
    const c: Clause = { lits: keep, learnt: false, act: 0, deleted: false }; this.clauses.push(c); this.attach(c); return true;
  }
  /** Unit propagation with two watched literals. Returns a conflicting clause or null. */
  private propagate(): Clause | null {
    while (this.qhead < this.trail.length) {
      const p = this.trail[this.qhead++], fl = p ^ 1, ws = this.watches[fl]; let i = 0, j = 0;
      while (i < ws.length) {
        const c = ws[i++]; if (c.deleted) continue; const L = c.lits;
        if (L[0] === fl) { L[0] = L[1]; L[1] = fl; }
        const first = L[0];
        if (this.value(first) === 1) { ws[j++] = c; continue; }
        let found = false;
        for (let k = 2; k < L.length; k++) if (this.value(L[k]) !== -1) { L[1] = L[k]; L[k] = fl; this.watches[L[1]].push(c); found = true; break; }
        if (found) continue;
        ws[j++] = c;
        if (this.value(first) === -1) { while (i < ws.length) ws[j++] = ws[i++]; ws.length = j; this.qhead = this.trail.length; return c; }
        this.enqueue(first, c);
      }
      ws.length = j;
    }
    return null;
  }
  private cancelUntil(lvl: number) {
    if (this.decisionLevel <= lvl) return;
    for (let i = this.trail.length - 1; i >= this.trailLim[lvl]; i--) { const v = this.trail[i] >> 1; if (!this.dpll) this.phase[v] = this.assigns[v] > 0 ? 1 : 0; this.assigns[v] = 0; this.reason[v] = null; this.heapInsert(v); }
    this.trail.length = this.trailLim[lvl]; this.trailLim.length = lvl; this.qhead = this.trail.length;
  }
  private log(s: string) { if (!this.trace) return; if (this.trace.length < this.traceMax) this.trace.push(s); else this.traceDropped++; }
  private fmt(ls: number[]) { return ls.length ? ls.map((l) => dim(l)).join(' ') : '(empty)'; }
  private analyze(confl: Clause): { learnt: number[]; bt: number } {
    const learnt: number[] = [0], seen = this.seen, toClear: number[] = []; let pathC = 0, p = -1, idx = this.trail.length - 1, c: Clause | null = confl;
    do {
      if (c!.learnt) this.bumpClause(c!);
      for (let j = p === -1 ? 0 : 1; j < c!.lits.length; j++) {
        const q = c!.lits[j], v = q >> 1;
        if (!seen[v] && this.level[v] > 0) { this.bumpVar(v); seen[v] = 1; toClear.push(v); if (this.level[v] >= this.decisionLevel) pathC++; else learnt.push(q); }
      }
      while (!seen[this.trail[idx--] >> 1]);
      p = this.trail[idx + 1]; c = this.reason[p >> 1]; seen[p >> 1] = 0; pathC--;
    } while (pathC > 0);
    learnt[0] = p ^ 1;
    // local minimisation: drop a literal whose reason is made only of other literals of the clause
    let j = 1; for (let i = 1; i < learnt.length; i++) { const r = this.reason[learnt[i] >> 1]; let keep = true;
      if (r) { keep = false; for (let k = 1; k < r.lits.length; k++) { const v = r.lits[k] >> 1; if (!seen[v] && this.level[v] > 0) { keep = true; break; } } }
      if (keep) learnt[j++] = learnt[i]; }
    learnt.length = j; for (const v of toClear) seen[v] = 0;
    let bt = 0; if (learnt.length > 1) { let mi = 1; for (let i = 2; i < learnt.length; i++) if (this.level[learnt[i] >> 1] > this.level[learnt[mi] >> 1]) mi = i; const t = learnt[1]; learnt[1] = learnt[mi]; learnt[mi] = t; bt = this.level[learnt[1] >> 1]; }
    return { learnt, bt };
  }
  private analyzeFinal(a: number) {
    const out = [dim(a)]; if (this.decisionLevel === 0) { this.failed = out; return; }
    this.seen[a >> 1] = 1;
    for (let i = this.trail.length - 1; i >= this.trailLim[0]; i--) { const x = this.trail[i] >> 1;
      if (this.seen[x]) { const r = this.reason[x]; if (!r) { if (x !== (a >> 1)) out.push(dim(this.trail[i])); } else for (let k = 1; k < r.lits.length; k++) if (this.level[r.lits[k] >> 1] > 0) this.seen[r.lits[k] >> 1] = 1; this.seen[x] = 0; } }
    this.seen[a >> 1] = 0; this.failed = out;
  }
  private reduceDB() {
    this.stats.reductions++; const ls = this.learnts.sort((a, b) => a.act - b.act), half = ls.length >> 1, keep: Clause[] = [];
    ls.forEach((c, i) => { const locked = this.value(c.lits[0]) === 1 && this.reason[c.lits[0] >> 1] === c; if (i < half && c.lits.length > 2 && !locked) c.deleted = true; else keep.push(c); });
    this.learnts = keep;
  }
  private pickBranch(): number {
    while (this.heap.length) { const v = this.heapPop(); if (this.assigns[v] === 0) return 2 * v + (this.phase[v] ? 0 : 1); }
    return -1;
  }
  /** One run of search; returns the status or 'unknown' when `nofConflicts` conflicts were seen (a restart) or the conflict budget ended. */
  private search(nofConflicts: number): Status {
    let conflictC = 0;
    for (;;) {
      const confl = this.propagate();
      if (confl) {
        this.stats.conflicts++; conflictC++;
        if (this.decisionLevel === 0) { this.failed = []; return 'unsat'; }
        if (this.dpll) {
          this.log(`conflict at level ${this.decisionLevel}`);
          for (;;) {
            const lvl = this.decisionLevel; if (lvl === 0) { this.failed = []; return 'unsat'; }
            const d = this.trail[this.trailLim[lvl - 1]], was = this.flipped[lvl]; this.cancelUntil(lvl - 1);
            if (!was) { this.trailLim.push(this.trail.length); this.flipped[this.decisionLevel] = true; this.enqueue(d ^ 1, null); this.log(`flip: ${dim(d ^ 1)} (level ${this.decisionLevel})`); break; }
          }
          continue;
        }
        const { learnt, bt } = this.analyze(confl);
        this.log(`conflict at level ${this.decisionLevel}: learn (${this.fmt(learnt)}), back to level ${bt}`);
        this.cancelUntil(bt); this.stats.learnt++; this.stats.learntLits += learnt.length;
        if (learnt.length === 1) this.enqueue(learnt[0], null);
        else { const c: Clause = { lits: learnt, learnt: true, act: 0, deleted: false }; this.learnts.push(c); this.attach(c); this.bumpClause(c); this.enqueue(learnt[0], c); }
        this.varInc /= this.varDecay; this.claInc /= 0.999;
      } else {
        if (nofConflicts >= 0 && conflictC >= nofConflicts) { this.cancelUntil(0); return 'unknown'; }
        if (!this.dpll && this.learnts.length - this.trail.length >= this.maxLearnts) this.reduceDB();
        let next = -1;
        while (this.decisionLevel < this.assumptions.length) {
          const p = lit(this.assumptions[this.decisionLevel]), v = this.value(p);
          if (v === 1) this.trailLim.push(this.trail.length); else if (v === -1) { this.analyzeFinal(p); return 'unsat'; } else { next = p; break; }
        }
        if (next === -1) { this.stats.decisions++; next = this.pickBranch(); if (next === -1) return 'sat'; if (this.decisionLevel + 1 > this.stats.maxLevel) this.stats.maxLevel = this.decisionLevel + 1; this.log(`decide ${dim(next)} (level ${this.decisionLevel + 1})`); }
        this.trailLim.push(this.trail.length); if (this.dpll) this.flipped[this.decisionLevel] = false; this.enqueue(next, null);
      }
    }
  }
  /** Solves under the assumptions (DIMACS literals). `maxConflicts` can end the call early with 'unknown'; call again to continue. */
  solve(assumptions: number[] = [], maxConflicts = Infinity, deadline = Infinity): Status {
    this.model = null; this.failed = []; if (!this.ok) return 'unsat'; this.assumptions = assumptions; this.cancelUntil(0);
    if (!this.maxLearnts) this.maxLearnts = Math.max(2000, this.clauses.length / 3);
    if (this.propagate()) { this.ok = false; return 'unsat'; }
    const start = this.stats.conflicts; let st: Status = 'unknown';
    while (st === 'unknown') {
      const left = maxConflicts - (this.stats.conflicts - start); if (left <= 0 || Date.now() > deadline) break;
      const lim = this.dpll ? Math.min(left, 5000) : Math.min(left, 100 * luby(2, this.restartNo));
      const before = this.stats.conflicts; st = this.search(lim);
      if (st === 'unknown') { if (!this.dpll && this.stats.conflicts - before >= 100 * luby(2, this.restartNo)) { this.restartNo++; this.stats.restarts++; this.log('restart'); this.maxLearnts *= 1.05; } }
    }
    if (st === 'sat') { this.model = Array.from({ length: this.nVars }, (_, v) => this.assigns[v] > 0); this.cancelUntil(0); } else if (st === 'unsat') this.cancelUntil(0);
    return st;
  }
}
export type SolveResult = { status: Status; model: boolean[] | null; stats: Stats; trace: string[]; traceDropped: number };
export function solveCnf(cnf: Cnf, o: { dpll?: boolean; trace?: boolean; maxConflicts?: number; deadline?: number } = {}): SolveResult {
  const s = new Solver(cnf.nVars, { dpll: o.dpll, trace: o.trace }); for (const c of cnf.clauses) s.addClause(c); if (o.dpll) s.initStaticOrder();
  const status = s.solve([], o.maxConflicts ?? Infinity, o.deadline ?? Infinity); return { status, model: s.model, stats: s.stats, trace: s.trace ?? [], traceDropped: s.traceDropped };
}
/** True when the assignment satisfies every clause (the check you can do by hand). Returns the index of the first broken clause, or -1. */
export function checkModel(cnf: Cnf, model: boolean[]): number {
  for (let i = 0; i < cnf.clauses.length; i++) if (!cnf.clauses[i].some((x) => (x > 0 ? model[x - 1] : !model[-x - 1]))) return i;
  return -1;
}
/** Unsatisfiable core: a subset of clause indices that is still unsatisfiable. Uses one selector per clause and assumptions, then shrinks by deletion until minimal or out of budget. Returns null when the formula is satisfiable or the budget ran out. */
export function unsatCore(cnf: Cnf, o: { minimise?: boolean; maxConflicts?: number; deadline?: number } = {}): { core: number[]; minimal: boolean } | null {
  const per = o.maxConflicts ?? 20000;
  const run = (idx: number[]): { st: Status; core: number[] } => {
    const s = new Solver(cnf.nVars + idx.length); idx.forEach((ci, k) => s.addClause([...cnf.clauses[ci], -(cnf.nVars + k + 1)]));
    const st = s.solve(idx.map((_, k) => cnf.nVars + k + 1), per, o.deadline ?? Infinity);
    if (st !== 'unsat') return { st, core: [] };
    return { st, core: Array.from(new Set(s.failed.map((x) => idx[x - cnf.nVars - 1]).filter((x) => x !== undefined))).sort((a, b) => a - b) };
  };
  const first = run(cnf.clauses.map((_, i) => i)); if (first.st !== 'unsat') return null;
  let core = first.core;
  for (let r = 0; r < 6; r++) { const nx = run(core); if (nx.st !== 'unsat' || nx.core.length >= core.length) break; core = nx.core; }
  let minimal = false;
  if (o.minimise !== false && core.length <= 200) {
    minimal = true;
    for (let k = 0; k < core.length;) {
      if (o.deadline !== undefined && Date.now() > o.deadline) { minimal = false; break; }
      const r = run(core.filter((_, i) => i !== k));
      if (r.st === 'unsat') core = r.core.length < core.length - 1 ? r.core : core.filter((_, i) => i !== k); else { if (r.st === 'unknown') minimal = false; k++; }
    }
  }
  return { core, minimal };
}
/** Counts models projected onto `vars` (by blocking each found one), up to `cap`. */
export function countModels(cnf: Cnf, vars: number[], cap: number, deadline = Infinity): { count: number; complete: boolean } {
  const s = new Solver(cnf.nVars); for (const c of cnf.clauses) s.addClause(c); let count = 0;
  while (count < cap) { if (Date.now() > deadline) return { count, complete: false }; const st = s.solve([], 200000, deadline); if (st === 'unsat') return { count, complete: true }; if (st === 'unknown') return { count, complete: false }; count++; const m = s.model!; if (!s.addClause(vars.map((v) => (m[v - 1] ? -v : v)))) return { count, complete: true }; }
  return { count, complete: false };
}

// ---------- encoders ----------
const atMostOne = (vs: number[], out: number[][]) => { for (let i = 0; i < vs.length; i++) for (let j = i + 1; j < vs.length; j++) out.push([-vs[i], -vs[j]]); };
export function parseSudoku(text: string): { n: number; grid: number[] } | { error: string } {
  const chars = text.replace(/[\s|+\-_=]/g, '').split(''); const len = chars.length, n = len === 16 ? 4 : len === 81 ? 9 : 0;
  if (!n) return { error: `A sudoku needs 16 (4 × 4) or 81 (9 × 9) cells; I found ${len}. Use digits for clues and . or 0 for empty cells.` };
  const grid = chars.map((ch) => (ch === '.' || ch === '0' ? 0 : /^\d$/.test(ch) ? Number(ch) : NaN));
  const bad = grid.findIndex((g) => Number.isNaN(g)); if (bad >= 0) return { error: `Cell ${bad + 1} is "${chars[bad]}": use digits for clues and . or 0 for empty cells.` };
  const over = grid.findIndex((g) => g > n); if (over >= 0) return { error: `Cell ${over + 1} holds ${grid[over]}, but a ${n} × ${n} sudoku only uses 1 to ${n}.` };
  return { n, grid };
}
export function sudokuCnf(n: number, grid: number[]): Cnf {
  const v = (r: number, c: number, d: number) => (r * n + c) * n + d + 1, cl: number[][] = [], b = Math.round(Math.sqrt(n));
  for (let r = 0; r < n; r++) for (let c = 0; c < n; c++) { const ds = Array.from({ length: n }, (_, d) => v(r, c, d)); cl.push(ds); atMostOne(ds, cl); }
  for (let d = 0; d < n; d++) {
    for (let r = 0; r < n; r++) { const vs = Array.from({ length: n }, (_, c) => v(r, c, d)); cl.push(vs); atMostOne(vs, cl); }
    for (let c = 0; c < n; c++) { const vs = Array.from({ length: n }, (_, r) => v(r, c, d)); cl.push(vs); atMostOne(vs, cl); }
    for (let br = 0; br < b; br++) for (let bc = 0; bc < b; bc++) { const vs: number[] = []; for (let i = 0; i < b; i++) for (let j = 0; j < b; j++) vs.push(v(br * b + i, bc * b + j, d)); cl.push(vs); atMostOne(vs, cl); }
  }
  grid.forEach((g, i) => { if (g > 0) cl.push([v(Math.floor(i / n), i % n, g - 1)]); });
  return { nVars: n * n * n, clauses: cl };
}
export function decodeSudoku(n: number, model: boolean[]): number[] { const g: number[] = []; for (let i = 0; i < n * n; i++) { let d = 0; for (let k = 0; k < n; k++) if (model[i * n + k]) d = k + 1; g.push(d); } return g; }
export function queensCnf(n: number): Cnf {
  const v = (r: number, c: number) => r * n + c + 1, cl: number[][] = [];
  for (let r = 0; r < n; r++) { const vs = Array.from({ length: n }, (_, c) => v(r, c)); cl.push(vs); atMostOne(vs, cl); }
  for (let c = 0; c < n; c++) { const vs = Array.from({ length: n }, (_, r) => v(r, c)); cl.push(vs); atMostOne(vs, cl); }
  for (let s = 0; s <= 2 * (n - 1); s++) { const vs: number[] = []; for (let r = 0; r < n; r++) { const c = s - r; if (c >= 0 && c < n) vs.push(v(r, c)); } atMostOne(vs, cl); }
  for (let d = -(n - 1); d <= n - 1; d++) { const vs: number[] = []; for (let r = 0; r < n; r++) { const c = r - d; if (c >= 0 && c < n) vs.push(v(r, c)); } atMostOne(vs, cl); }
  return { nVars: n * n, clauses: cl };
}
export function parseEdges(text: string): { names: string[]; edges: [number, number][] } | { error: string } {
  const names: string[] = [], ix = new Map<string, number>(), edges: [number, number][] = [], seen = new Set<string>();
  const id = (s: string) => { let i = ix.get(s); if (i === undefined) { i = names.length; ix.set(s, i); names.push(s); } return i; };
  for (const piece of text.split(/[,;\n]+/)) { const t = piece.trim(); if (!t) continue; const p = t.split(/[\s\-–>]+/).filter(Boolean);
    if (p.length !== 2) return { error: `"${t.slice(0, 30)}" is not an edge. Write two vertex names, like 1-2 or A B, one edge per line or separated by commas.` };
    if (p[0] === p[1]) return { error: `Vertex ${p[0]} cannot be next to itself (${t}).` };
    const a = id(p[0]), b = id(p[1]), key = a < b ? a + ',' + b : b + ',' + a; if (!seen.has(key)) { seen.add(key); edges.push([Math.min(a, b), Math.max(a, b)]); } }
  if (!edges.length) return { error: 'Write at least one edge, like 1-2.' };
  if (names.length > 400) return { error: 'Up to 400 vertices, please.' };
  return { names, edges };
}
export function colouringCnf(nv: number, edges: [number, number][], k: number): Cnf {
  const v = (a: number, c: number) => a * k + c + 1, cl: number[][] = [];
  for (let a = 0; a < nv; a++) { const vs = Array.from({ length: k }, (_, c) => v(a, c)); cl.push(vs); atMostOne(vs, cl); }
  for (const [a, b] of edges) for (let c = 0; c < k; c++) cl.push([-v(a, c), -v(b, c)]);
  return { nVars: nv * k, clauses: cl };
}
export function decodeColours(nv: number, k: number, model: boolean[]): number[] { return Array.from({ length: nv }, (_, a) => { for (let c = 0; c < k; c++) if (model[a * k + c]) return c; return -1; }); }
export function pigeonholeCnf(p: number, h: number): Cnf {
  const v = (i: number, j: number) => i * h + j + 1, cl: number[][] = [];
  for (let i = 0; i < p; i++) cl.push(Array.from({ length: h }, (_, j) => v(i, j)));
  for (let j = 0; j < h; j++) atMostOne(Array.from({ length: p }, (_, i) => v(i, j)), cl);
  return { nVars: p * h, clauses: cl };
}
export function random3Sat(n: number, m: number, seed: number): Cnf {
  let a = seed >>> 0; const r = () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  const cl: number[][] = []; for (let i = 0; i < m; i++) { const vs = new Set<number>(); while (vs.size < Math.min(3, n)) vs.add(1 + Math.floor(r() * n)); cl.push([...vs].map((x) => (r() < 0.5 ? x : -x))); }
  return { nVars: n, clauses: cl };
}
