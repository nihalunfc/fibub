// Matrix console: a MATLAB / GNU Octave command-window interpreter (a practical subset) in plain TypeScript.
// No eval: the script is parsed by matrix-console-parse.ts and walked here. Linear algebra comes from
// matrix-console-lib.ts (which reuses matrix.ts), ode45 from the Dormand-Prince stepper in ode.ts.
import { parse, ParseError, type Expr, type Stmt, type FuncDef, type LV } from './matrix-console-parse.ts';
import * as L from './matrix-console-lib.ts';
import { type Mat, MErr, mk, scalar, bool, str, toStr, isStr, zeros, eye, rowVec, colVec } from './matrix-console-lib.ts';
import { rk45 } from './ode.ts';
export { ParseError, MErr };
export type { Mat };

export type Fn = { t: 'f'; name?: string; params?: string[]; body?: Expr; env?: Map<string, Val>; text: string };
export type Struct = { t: 's'; f: Map<string, Val> };
export type Val = Mat | Fn | Struct;
export type OutItem = { k: 'out' | 'err' | 'warn' | 'in'; s: string };
export type Ser = { kind: 'line' | 'scatter' | 'bar' | 'stairs' | 'stem'; x: number[]; y: number[]; color?: string; dash?: string; marker?: string; name?: string };
export type Ax = { series: Ser[]; title?: string; xlabel?: string; ylabel?: string; legend?: string[]; xlim?: [number, number]; ylim?: [number, number]; grid: boolean; xlog: boolean; ylog: boolean; hold: boolean; equal: boolean };
export type Fig = { id: number; rows: number; cols: number; axes: Record<number, Ax>; cur: number };
export type VarInfo = { name: string; size: string; cls: string; preview: string };
export type RunResult = { out: OutItem[]; error?: { message: string; line?: number }; vars: VarInfo[]; figs: Fig[]; steps: number; stopped?: string };

class Ctl { kind: string; constructor(kind: string) { this.kind = kind; } }
export class StopRun extends Error {}
const MAX_DEPTH = 120;
const COLORS: Record<string, string> = { r: '#D55E00', g: '#009E73', b: '#0072B2', c: '#56B4E9', m: '#CC79A7', y: '#E69F00', k: '#000000', w: '#ffffff' };

// ---------- number display ----------
const isInt = (x: number) => Number.isFinite(x) && Math.abs(x - Math.round(x)) < 1e-12 * Math.max(1, Math.abs(x)) && x === Math.round(x);
function eFmt(x: number, d: number): string { const s = x.toExponential(d); return s.replace(/e([+-])(\d)$/, 'e$10$2'); }
function special(x: number): string | null { return Number.isNaN(x) ? 'NaN' : x === Infinity ? 'Inf' : x === -Infinity ? '-Inf' : null; }
export function fmtScalar(x: number, long = false): string {
  const sp = special(x); if (sp) return sp;
  if (isInt(x)) return Math.abs(x) >= 1e10 && !long ? eFmt(x, 4) : String(Math.round(x) === 0 ? 0 : x);
  const a = Math.abs(x);
  if (long) { if (a >= 1e5 || a < 1e-5) return eFmt(x, 15); const dec = Math.max(0, 15 - Math.max(0, Math.floor(Math.log10(a)))); return x.toFixed(Math.min(dec, 15)); }
  if (a >= 1e5 || a < 1e-3) return eFmt(x, 4);
  return x.toFixed(a >= 1000 ? 1 : 4);
}
function fmtComplexScalar(re: number, im: number, long: boolean): string {
  const allInt = isInt(re) && isInt(im);
  const f = (v: number) => (allInt ? String(v === 0 ? 0 : v) : special(v) ?? (long ? v.toFixed(15 - Math.max(0, Math.floor(Math.log10(Math.max(Math.abs(re), Math.abs(im), 1e-300))))).replace(/^(-?)/, '$1') : Math.abs(v) >= 1e5 || (v !== 0 && Math.abs(v) < 1e-3) ? eFmt(v, 4) : v.toFixed(4)));
  const sgn = im < 0 || Object.is(im, -0) ? '-' : '+';
  return `${f(re)} ${sgn} ${f(Math.abs(im))}i`;
}
function matBody(A: Mat, long: boolean): string[] {
  const rows: string[] = [];
  if (isStr(A)) { for (let i = 0; i < A.r; i++) rows.push(toStr(mk(1, A.c, Array.from({ length: A.c }, (_, j) => A.re[i + j * A.r])))); return rows; }
  if (A.im) {
    const cells = A.re.map((re, k) => fmtComplexScalar(re, A.im![k], long));
    const parts = cells.map((s) => s);
    const w = Math.max(...parts.map((s) => s.length));
    for (let i = 0; i < A.r; i++) rows.push(Array.from({ length: A.c }, (_, j) => '   ' + parts[i + j * A.r].padStart(w)).join(''));
    return rows;
  }
  const finite = A.re.filter(Number.isFinite);
  const allInt = finite.every(isInt);
  const maxabs = finite.reduce((m, x) => Math.max(m, Math.abs(x)), 0);
  const hasSpecial = A.re.some((x) => !Number.isFinite(x));
  if (allInt || A.cls === 'bool') {
    const cells = A.re.map((x) => special(x) ?? String(x === 0 ? 0 : x));
    const w = Math.max(...cells.map((s) => s.length), 1);
    for (let i = 0; i < A.r; i++) rows.push(Array.from({ length: A.c }, (_, j) => '   ' + cells[i + j * A.r].padStart(w)).join(''));
    return rows;
  }
  let scale = 0, head = '';
  const minnz = finite.filter((x) => x !== 0).reduce((m, x) => Math.min(m, Math.abs(x)), Infinity);
  if (!long && (maxabs >= 1000 || (maxabs < 0.001 && maxabs > 0))) { scale = Math.floor(Math.log10(maxabs)); head = `  1.0e${scale < 0 ? '-' : '+'}${String(Math.abs(scale)).padStart(2, '0')} *`; }
  void minnz;
  const d = long ? 15 : 4;
  const cells = A.re.map((x) => special(x) ?? (x === 0 ? '0' : (x / 10 ** scale).toFixed(long ? Math.max(0, d - Math.max(0, Math.floor(Math.log10(Math.max(maxabs, 1e-300))))) : d)));
  void hasSpecial;
  const w = Math.max(...cells.map((s) => s.length));
  if (head) rows.push(head, '');
  for (let i = 0; i < A.r; i++) rows.push(Array.from({ length: A.c }, (_, j) => '   ' + cells[i + j * A.r].padStart(w)).join(''));
  return rows;
}
export function displayValue(name: string | null, v: Val, long = false): string {
  if (v.t === 'f') return name ? `${name} =\n\n${v.text}\n` : v.text;
  if (v.t === 's') {
    const lines = [name ? `${name} =\n\n  scalar structure containing the fields:\n` : ''];
    for (const [k, x] of v.f) lines.push(x.t === 'm' && x.re.length === 1 ? `    ${k} = ${scalarText(x, long)}` : x.t === 'm' && isStr(x) ? `    ${k} = ${toStr(x)}` : `    ${k} =\n${indent(displayValue(null, x, long), 6)}`);
    return lines.join('\n') + '\n';
  }
  if (v.re.length === 0) return name ? `${name} = [](${v.r}x${v.c})` : '';
  if (isStr(v)) { if (v.r <= 1) return name ? `${name} = ${toStr(v)}` : toStr(v); return (name ? `${name} =\n\n` : '') + matBody(v, long).join('\n') + '\n'; }
  if (v.re.length === 1) return name ? `${name} = ${scalarText(v, long)}` : scalarText(v, long);
  const body = matBody(v, long).join('\n');
  return name ? `${name} =\n\n${body}\n` : body;
}
const indent = (s: string, n: number) => s.split('\n').map((l) => ' '.repeat(n) + l).join('\n');
function scalarText(v: Mat, long: boolean): string {
  if (v.im) return fmtComplexScalar(v.re[0], v.im[0], long);
  if (v.cls === 'bool') return String(v.re[0]);
  return fmtScalar(v.re[0], long);
}
export const classOf = (v: Val): string => (v.t === 'f' ? 'function_handle' : v.t === 's' ? 'struct' : v.cls === 'char' ? 'char' : v.cls === 'bool' ? 'logical' : 'double');

// ---------- printf ----------
function unescape(s: string): string {
  return s.replace(/\\(n|t|r|a|\\|"|'|0|%)/g, (_, c) => ({ n: '\n', t: '\t', r: '\r', a: '\x07', '\\': '\\', '"': '"', "'": "'", '0': '\0', '%': '%%' } as Record<string, string>)[c]);
}
function fmtG(x: number, prec: number, alt = false): string {
  const sp = special(x); if (sp) return sp;
  if (x === 0) return '0';
  if (prec === 0) prec = 1;
  const e = Math.floor(Math.log10(Math.abs(Number(x.toExponential(prec - 1)))));
  let s: string;
  if (e < -4 || e >= prec) { s = x.toExponential(prec - 1); if (!alt) s = s.replace(/\.?0+e/, 'e'); s = s.replace(/e([+-])(\d)$/, 'e$10$2'); }
  else { s = x.toFixed(Math.max(0, prec - 1 - e)); if (!alt && s.includes('.')) s = s.replace(/\.?0+$/, ''); }
  return s;
}
export function sprintfImpl(fmtRaw: string, args: Val[]): string {
  const fmt = unescape(fmtRaw);
  const items: (number | string)[] = [];
  for (const a of args) {
    if (a.t !== 'm') throw new MErr('printf: arguments must be numbers or strings.');
    if (isStr(a)) items.push(toStr(a)); else for (const x of a.re) items.push(x);
  }
  const specRe = /%(%|([-+ 0#]*)(\*|\d+)?(?:\.(\*|\d+))?([diouxXfFeEgGcsl]+))/g;
  const hasSpec = /%[^%]/.test(fmt.replace(/%%/g, ''));
  let out = '', ai = 0;
  const once = (): void => {
    let last = 0, m: RegExpExecArray | null; specRe.lastIndex = 0;
    while ((m = specRe.exec(fmt))) {
      out += fmt.slice(last, m.index); last = m.index + m[0].length;
      if (m[1] === '%') { out += '%'; continue; }
      const flags = m[2] ?? '', conv = m[5].replace(/l/g, '');
      let width = m[3] === '*' ? Number(items[ai++]) : m[3] ? Number(m[3]) : 0;
      let prec = m[4] === '*' ? Number(items[ai++]) : m[4] !== undefined ? Number(m[4]) : -1;
      if (width < 0) { width = -width; }
      if (ai >= items.length && items.length > 0 && !(fmt.indexOf('%') < 0)) { /* no more data: stop output at this point */ if (ai > 0) { last = fmt.length; out = out; break; } }
      let arg: number | string | undefined = items[ai++];
      let text: string;
      const leftAlign = flags.includes('-'), zero = flags.includes('0') && !leftAlign, plus = flags.includes('+'), space = flags.includes(' ');
      const signed = (s: string, neg: boolean) => (neg ? '-' : plus ? '+' : space ? ' ' : '') + s;
      if (arg === undefined) { text = conv === 's' || conv === 'c' ? '' : ''; }
      else if (conv === 's' || conv === 'c') {
        if (typeof arg === 'number') { text = Number.isInteger(arg) && conv === 'c' ? String.fromCodePoint(arg) : Number.isInteger(arg) && conv === 's' ? String.fromCodePoint(Math.max(0, arg)) : fmtG(arg, prec >= 0 ? prec : 5); } else { text = prec >= 0 ? arg.slice(0, prec) : arg; }
      } else {
        let x: number;
        if (typeof arg === 'string') { // a string given to a numeric conversion prints its characters one by one
          const chars = Array.from(arg); if (chars.length > 1) { items.splice(ai - 1, 1, ...chars.map((ch) => ch.codePointAt(0)!)); arg = items[ai - 1]; } x = typeof arg === 'string' ? arg.codePointAt(0)! : arg;
        } else x = arg;
        const sp = special(x);
        if (sp) text = signed(sp.replace('-', ''), x < 0);
        else if ('diu'.includes(conv)) { text = Number.isInteger(x) ? signed(String(Math.abs(x)), x < 0) : signed(Math.abs(x).toExponential(prec >= 0 ? prec : 6).replace(/e([+-])(\d)$/, 'e$10$2'), x < 0); if (!Number.isInteger(x) && prec < 0) text = signed(fmtG(Math.abs(x), 6), x < 0); }
        else if (conv === 'x' || conv === 'X' || conv === 'o') { const s = Math.abs(Math.round(x)).toString(conv === 'o' ? 8 : 16); text = signed(conv === 'X' ? s.toUpperCase() : s, x < 0); }
        else if (conv === 'f' || conv === 'F') text = signed(Math.abs(x).toFixed(prec >= 0 ? prec : 6), x < 0 || Object.is(x, -0) && false);
        else if (conv === 'e' || conv === 'E') { text = signed(Math.abs(x).toExponential(prec >= 0 ? prec : 6).replace(/e([+-])(\d)$/, 'e$10$2'), x < 0); if (conv === 'E') text = text.toUpperCase(); }
        else { text = signed(fmtG(Math.abs(x), prec >= 0 ? prec : 6, flags.includes('#')), x < 0); if (conv === 'G') text = text.toUpperCase(); }
        if (zero && text.length < width && !sp) { const sgn = /^[-+ ]/.test(text) ? text[0] : ''; text = sgn + text.slice(sgn.length).padStart(width - sgn.length, '0'); }
      }
      out += leftAlign ? text.padEnd(width) : text.padStart(width);
    }
    out += fmt.slice(last);
  };
  if (!hasSpec || items.length === 0) { once(); return out; }
  let guard = 0;
  do { const before = ai; once(); if (ai === before) break; if (++guard > 100000) break; } while (ai < items.length);
  return out;
}

export function formatArgsToText(v: Val[]): string { return v.map((x) => displayValue(null, x)).join(''); }

// ---------- the interpreter ----------
type Scope = Map<string, Val>;
export type Limits = { maxSteps: number; maxMs: number };
type Builtin = (it: Interp, a: Val[], nout: number) => Val | Val[] | void;

export class Interp {
  vars: Scope = new Map();
  funcs = new Map<string, FuncDef>();
  out: OutItem[] = [];
  figs: Fig[] = [];
  curFig = -1;
  steps = 0;
  limits: Limits = { maxSteps: 30_000_000, maxMs: 8000 };
  fmtLong = false;
  private t0 = 0;
  private scope: Scope = this.vars;
  private depth = 0;
  private ends: { v: Mat | null; pos: number; n: number }[] = [];
  private seed = 42;
  private spare: number | null = null;
  private tic = 0;
  private nargs = new Map<Scope, { nargin: number; nargout: number }>();
  private lastErr: { message: string; identifier: string } | null = null;

  constructor() { this.reset(); }
  reset() { this.vars = new Map(); this.scope = this.vars; this.funcs.clear(); this.figs = []; this.curFig = -1; this.seed = 42; this.spare = null; this.fmtLong = false; this.out = []; }
  rand(): number { // mulberry32
    this.seed = (this.seed + 0x6d2b79f5) >>> 0; let t = this.seed; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  randn(): number { if (this.spare !== null) { const r = this.spare; this.spare = null; return r; } let a = 0; while (a === 0) a = this.rand(); const b = this.rand(), m = Math.sqrt(-2 * Math.log(a)); this.spare = m * Math.sin(2 * Math.PI * b); return m * Math.cos(2 * Math.PI * b); }
  setSeed(n: number) { this.seed = (Math.floor(Math.abs(n)) >>> 0) || 0; this.spare = null; }
  print(s: string) { this.out.push({ k: 'out', s }); }
  println(s: string) { this.out.push({ k: 'out', s: s + '\n' }); }
  warn(s: string) { this.out.push({ k: 'warn', s }); }

  /** Run a script or a command. Output and errors are collected; the workspace is kept. */
  run(src: string, limits?: Partial<Limits>): RunResult {
    if (limits) this.limits = { ...this.limits, ...limits };
    this.out = []; this.steps = 0; this.t0 = Date.now(); this.depth = 0; this.scope = this.vars; this.ends = [];
    let error: RunResult['error'], stopped: string | undefined;
    try {
      const prog = parse(src);
      for (const s of prog) if (s.k === 'func') this.funcs.set(s.def.name, s.def);
      this.execBlock(prog.filter((s) => s.k !== 'func'));
    } catch (e) {
      this.scope = this.vars;
      if (e instanceof Ctl) { /* top-level return: fine */ }
      else if (e instanceof StopRun) { stopped = e.message; error = { message: e.message }; }
      else if (e instanceof ParseError) error = { message: e.message, line: e.line };
      else if (e instanceof MErr) error = { message: e.message, line: (e as MErr & { line?: number }).line };
      else if (e instanceof RangeError && /call stack/i.test(e.message)) error = { message: 'max_recursion_depth exceeded: the call nests too deeply.' };
      else if (e instanceof Error) error = { message: e.message };
      else throw e;
    }
    if (error) this.out.push({ k: 'err', s: (error.line ? `error: line ${error.line}: ` : 'error: ') + error.message.replace(/^error: /, '') });
    return { out: this.out, error, vars: this.varInfo(), figs: JSON.parse(JSON.stringify(this.figs)), steps: this.steps, stopped };
  }
  varInfo(): VarInfo[] {
    return [...this.vars].map(([name, v]) => {
      if (v.t === 'f') return { name, size: '1x1', cls: 'function_handle', preview: v.text };
      if (v.t === 's') return { name, size: '1x1', cls: 'struct', preview: `{${[...v.f.keys()].join(', ')}}` };
      const pv = isStr(v) ? `'${toStr(v).slice(0, 40)}'` : v.re.length === 0 ? '[]' : v.re.length === 1 ? scalarText(v, this.fmtLong) : '[' + v.re.slice(0, 6).map((x) => fmtScalar(x)).join(' ') + (v.re.length > 6 ? ' ...' : '') + ']';
      return { name, size: `${v.r}x${v.c}`, cls: classOf(v), preview: pv };
    }).sort((a, b) => a.name.localeCompare(b.name));
  }
  private tick(n = 1) {
    this.steps += n;
    if (this.steps > this.limits.maxSteps) throw new StopRun(`Stopped: more than ${this.limits.maxSteps.toLocaleString('en')} steps. This looks like an endless loop.`);
    if ((this.steps & 2047) < n && Date.now() - this.t0 > this.limits.maxMs) throw new StopRun(`Stopped: the script ran longer than ${this.limits.maxMs / 1000} seconds. This looks like an endless loop.`);
  }

  // ----- statements -----
  private execBlock(b: Stmt[]): 'break' | 'continue' | 'return' | null {
    for (const s of b) { const r = this.exec(s); if (r) return r; }
    return null;
  }
  private truthy(v: Val): boolean {
    if (v.t !== 'm') throw new MErr('wrong type argument: a condition must be a number.');
    if (v.re.length === 0) return false;
    for (let k = 0; k < v.re.length; k++) if (v.re[k] === 0 && !(v.im && v.im[k] !== 0)) return false;
    return true;
  }
  private exec(s: Stmt): 'break' | 'continue' | 'return' | null {
    this.tick();
    const lineOf = 'line' in s ? s.line : 0;
    try { return this.exec1(s); } catch (e) { if (e instanceof MErr && !(e as MErr & { line?: number }).line && lineOf) (e as MErr & { line?: number }).line = lineOf; throw e; }
  }
  private exec1(s: Stmt): 'break' | 'continue' | 'return' | null {
    switch (s.k) {
      case 'expr': {
        const e = s.e;
        // a bare name that is not a variable and not displayed with ans: call with nargout = 0
        const vals = this.evalMulti(e, 0);
        if (vals.length) {
          const v = vals[0];
          const isVar = e.k === 'id' && this.scope.has(e.name);
          if (!isVar) this.scope.set('ans', v);
          if (s.print) this.println(displayValue(isVar ? (e as { name: string }).name : 'ans', v, this.fmtLong));
        }
        return null;
      }
      case 'assign': return this.execAssign(s), null;
      case 'if': {
        for (const arm of s.arms) if (this.truthy(this.eval(arm.cond))) return this.execBlock(arm.body);
        return s.els ? this.execBlock(s.els) : null;
      }
      case 'for': {
        const rng = this.eval(s.e);
        if (rng.t !== 'm') throw new MErr('for loop: the range must be a vector or matrix.');
        const cols = rng.re.length === 0 ? 0 : rng.c;
        for (let j = 0; j < cols; j++) {
          this.tick();
          const col = rng.r === 1 ? mk(1, 1, [rng.re[j]], rng.im ? [rng.im[j]] : null, rng.cls) : mk(rng.r, 1, rng.re.slice(j * rng.r, (j + 1) * rng.r), rng.im ? rng.im.slice(j * rng.r, (j + 1) * rng.r) : null, rng.cls);
          this.scope.set(s.v!.name, col);
          const r = this.execBlock(s.body);
          if (r === 'break') break; if (r === 'return') return r;
        }
        return null;
      }
      case 'while': {
        while (this.truthy(this.eval(s.cond))) { this.tick(); const r = this.execBlock(s.body); if (r === 'break') break; if (r === 'return') return r; }
        return null;
      }
      case 'dowhile': {
        do { this.tick(); const r = this.execBlock(s.body); if (r === 'break') break; if (r === 'return') return r; } while (!this.truthy(this.eval(s.cond)));
        return null;
      }
      case 'switch': {
        const v = this.eval(s.e);
        const match = (c: Val): boolean => {
          if (c.t !== 'm' || v.t !== 'm') return false;
          if (isStr(v) || isStr(c)) return isStr(v) && isStr(c) && toStr(v) === toStr(c);
          return c.re.length > 0 && v.re.length > 0 && c.re[0] === v.re[0];
        };
        for (const cs of s.cases) {
          const cv = this.evalCaseValues(cs.vals);
          if (cv.some(match)) return this.execBlock(cs.body);
        }
        return s.def ? this.execBlock(s.def) : null;
      }
      case 'try': {
        try { return this.execBlock(s.body); }
        catch (e) {
          if (e instanceof StopRun || e instanceof Ctl) throw e;
          const msg = e instanceof MErr || e instanceof ParseError ? e.message : e instanceof Error ? e.message : String(e);
          this.lastErr = { message: msg, identifier: '' };
          if (s.cv) this.scope.set(s.cv, { t: 's', f: new Map<string, Val>([['message', str(msg)], ['identifier', str('')]]) });
          return this.execBlock(s.cbody);
        }
      }
      case 'break': case 'continue': case 'return': return s.k;
      case 'cmd': return this.execCmd(s), null;
      case 'func': this.funcs.set(s.def.name, s.def); return null;
    }
  }
  private evalCaseValues(e: Expr): Val[] {
    if (e.k === 'mat' && e.cell) return e.rows[0].map((x) => this.eval(x));
    return [this.eval(e)];
  }
  private execCmd(s: Extract<Stmt, { k: 'cmd' }>) {
    const a = s.args;
    switch (s.name) {
      case 'format': this.fmtLong = a[0] === 'long' || a[0] === 'longg' || a[0] === 'longe'; break;
      case 'clear': case 'clearvars': if (!a.length || a.includes('all') || a.includes('-all')) { this.vars.clear(); this.funcs.clear(); } else for (const n of a) this.scope.delete(n); break;
      case 'clc': this.out.push({ k: 'out', s: '\x0c' }); break;
      case 'close': if (a.includes('all') || !a.length) { this.figs = []; this.curFig = -1; } break;
      case 'clf': { const f = this.figs[this.curFig]; if (f) { f.axes = {}; f.cur = 1; f.rows = 1; f.cols = 1; } break; }
      case 'hold': { const ax = this.curAx(); ax.hold = a[0] === 'on' || (a[0] !== 'off' && !ax.hold); break; }
      case 'grid': { const ax = this.curAx(); ax.grid = a[0] === 'on' || (a[0] !== 'off' && !ax.grid); break; }
      case 'figure': this.newFig(); break;
      case 'axis': { const ax = this.curAx(); if (a[0] === 'equal' || a[0] === 'square') ax.equal = true; else if (a[0] === 'tight' || a[0] === 'auto' || a[0] === 'normal') { ax.xlim = undefined; ax.ylim = undefined; ax.equal = false; } break; }
      default: break; // more, pkg, warning ...
    }
  }

  // ----- assignment -----
  private execAssign(s: Extract<Stmt, { k: 'assign' }>) {
    const nout = s.lhs.length;
    let vals: Val[];
    if (s.op) {
      const cur = this.eval(this.lvToExpr(s.lhs[0]!));
      const rhs = this.eval(s.rhs);
      vals = [this.binop(s.op, cur, rhs)];
    } else if (nout === 1) {
      const rhsE = s.rhs;
      // x(idx) = [] deletes
      if (rhsE.k === 'mat' && rhsE.rows.length === 0 && s.lhs[0] && s.lhs[0].chain.length && s.lhs[0].chain[s.lhs[0].chain.length - 1].t === 'idx') { this.deleteElems(s.lhs[0]); if (s.print) this.println(displayValue(s.lhs[0].name, this.scope.get(s.lhs[0].name)!, this.fmtLong)); return; }
      vals = this.evalMulti(rhsE, 1);
      if (!vals.length) throw new MErr('value on the right hand side of the assignment not defined');
    } else {
      vals = this.evalMulti(s.rhs, nout);
      if (vals.length < s.lhs.filter((x) => x).length && vals.length < nout) {
        const needed = s.lhs.reduce((m, x, i) => (x ? i + 1 : m), 0);
        if (vals.length < needed) throw new MErr(vals.length <= 1 ? 'element number 2 undefined in return list' : `element number ${vals.length + 1} undefined in return list`);
      }
    }
    for (let i = 0; i < nout; i++) {
      const lv = s.lhs[i]; if (!lv) continue;
      const v = vals[i]; if (!v) continue;
      this.assignLV(lv, v);
      if (s.print) this.println(displayValue(lv.name, this.scope.get(lv.name)!, this.fmtLong));
    }
  }
  private lvToExpr(lv: NonNullable<LV>): Expr {
    let e: Expr = { k: 'id', name: lv.name };
    for (const c of lv.chain) e = c.t === 'idx' ? { k: 'idx', base: e, args: c.args, line: 0 } : { k: 'field', base: e, name: c.name };
    return e;
  }
  private assignLV(lv: NonNullable<LV>, v: Val) {
    if (!lv.chain.length) { this.scope.set(lv.name, v); return; }
    const cur = this.scope.get(lv.name);
    this.scope.set(lv.name, this.assignInto(cur, lv.chain, 0, v));
  }
  private assignInto(cur: Val | undefined, chain: NonNullable<LV>['chain'], k: number, v: Val): Val {
    const c = chain[k], last = k === chain.length - 1;
    if (c.t === 'field') {
      const st: Struct = cur && cur.t === 's' ? { t: 's', f: new Map(cur.f) } : cur && !(cur.t === 'm' && cur.re.length === 0) ? (() => { throw new MErr('scalar cannot be indexed with .; to create a struct, assign to a new name.'); })() : { t: 's', f: new Map() };
      st.f.set(c.name, last ? v : this.assignInto(st.f.get(c.name), chain, k + 1, v));
      return st;
    }
    // index assignment into a matrix
    if (!last) throw new MErr('Cells and arrays of structs are not supported: only the last step of an assignment can be an index.');
    if (v.t !== 'm') throw new MErr('Only numbers and strings can be stored into a matrix.');
    const base: Mat = cur === undefined ? mk(0, 0, []) : cur.t === 'm' ? cur : (() => { throw new MErr('invalid use of a function handle or struct in an indexed assignment.'); })();
    const idxVals = this.evalIndexArgs(c.args, base);
    return this.indexAssign(base, idxVals, v);
  }
  private deleteElems(lv: NonNullable<LV>) {
    const cur = this.scope.get(lv.name);
    const c = lv.chain[lv.chain.length - 1] as { t: 'idx'; args: Expr[] };
    if (lv.chain.length !== 1 || !cur || cur.t !== 'm') throw new MErr('Deleting elements is only supported on a plain matrix variable.');
    const A = cur;
    const ix = this.evalIndexArgs(c.args, A);
    if (ix.length === 1) {
      const del = new Set(this.resolveIdx(ix[0], A.re.length, true));
      const keep = A.re.map((_, i) => i).filter((i) => !del.has(i));
      const re = keep.map((i) => A.re[i]), im = A.im ? keep.map((i) => A.im![i]) : null;
      this.scope.set(lv.name, A.c === 1 && A.r !== 1 ? mk(re.length, 1, re, im, A.cls) : mk(1, re.length, re, im, A.cls)); return;
    }
    if (ix.length !== 2) throw new MErr('A null assignment can only have one non-colon index.');
    const ri = this.resolveIdx(ix[0], A.r, true), ci = this.resolveIdx(ix[1], A.c, true);
    if (ri.length === A.r) { const del = new Set(ci); const cols = Array.from({ length: A.c }, (_, j) => j).filter((j) => !del.has(j)); this.scope.set(lv.name, this.sliceCols(A, cols)); return; }
    if (ci.length === A.c) { const del = new Set(ri); const rows = Array.from({ length: A.r }, (_, i) => i).filter((i) => !del.has(i)); this.scope.set(lv.name, this.sliceRows(A, rows)); return; }
    throw new MErr('A null assignment can only have one non-colon index.');
  }
  private sliceCols(A: Mat, cols: number[]): Mat { const re: number[] = [], im: number[] | null = A.im ? [] : null; for (const j of cols) for (let i = 0; i < A.r; i++) { re.push(A.re[i + j * A.r]); im?.push(A.im![i + j * A.r]); } return mk(A.r, cols.length, re, im, A.cls); }
  private sliceRows(A: Mat, rows: number[]): Mat { const re: number[] = [], im: number[] | null = A.im ? [] : null; for (let j = 0; j < A.c; j++) for (const i of rows) { re.push(A.re[i + j * A.r]); im?.push(A.im![i + j * A.r]); } return mk(rows.length, A.c, re, im, A.cls); }

  // ----- indexing -----
  /** Evaluate index arguments, giving each `end` its own meaning, and the magic colon. */
  private evalIndexArgs(args: Expr[], base: Mat | null): (Mat | ':')[] {
    return args.map((a, pos) => {
      if (a.k === 'colon') return ':' as const;
      this.ends.push({ v: base, pos, n: args.length });
      try { const v = this.eval(a); if (v.t !== 'm') throw new MErr('subscript indices must be numbers.'); return v; } finally { this.ends.pop(); }
    });
  }
  private resolveIdx(ix: Mat | ':', len: number, forDelete = false): number[] {
    if (ix === ':') return Array.from({ length: len }, (_, i) => i);
    if (ix.cls === 'bool') {
      if (ix.re.length > len && ix.re.slice(len).some((x) => x !== 0) && !forDelete) throw new MErr(`index (${ix.re.length}): out of bound ${len}`);
      const r: number[] = []; ix.re.forEach((x, i) => { if (x !== 0) r.push(i); }); return r;
    }
    return ix.re.map((x) => {
      if (!Number.isInteger(x)) throw new MErr(`subscript indices must be either positive integers or logicals (got ${Number.isFinite(x) ? x : 'a non-finite value'}).`);
      if (x < 1) throw new MErr(x === 0 ? 'index (0): out of bound; value 0 out of bound ' + len + ' (indices start at 1).' : `index (${x}): out of bound; value ${x} out of bound ${len}`);
      return x - 1;
    });
  }
  private indexGet(A: Mat, ix: (Mat | ':')[]): Mat {
    if (ix.length === 0) return A;
    const gather = (k: number[], r: number, c: number): Mat => mk(r, c, k.map((i) => A.re[i]), A.im ? k.map((i) => A.im![i]) : null, A.cls);
    if (ix.length === 1) {
      const m = ix[0], n = A.re.length;
      if (m === ':') return mk(n, 1, A.re.slice(), A.im ? A.im.slice() : null, A.cls);
      const k = this.resolveIdx(m, n);
      for (const i of k) if (i >= n) throw new MErr(`index (${i + 1}): out of bound ${n} (dimensions are ${A.r}x${A.c})`);
      let r: number, c: number;
      if (m.cls === 'bool' && !(m.r === 1 || m.c === 1)) { r = k.length; c = 1; }
      else if (m.cls === 'bool') { if (A.r === 1 && A.c !== 1 || (m.r === 1 && A.r !== 1 && A.c !== 1)) { r = 1; c = k.length; } else if (A.c === 1 && A.r !== 1) { r = k.length; c = 1; } else if (m.r === 1) { r = 1; c = k.length; } else { r = k.length; c = 1; } }
      else if (m.r !== 1 && m.c !== 1) { r = m.r; c = m.c; }
      else if (A.r === 1 && A.c !== 1) { r = 1; c = k.length; }
      else if (A.c === 1 && A.r !== 1) { r = k.length; c = 1; }
      else { r = m.r; c = m.c; }
      return gather(k, r, c);
    }
    if (ix.length > 2) { // trailing indices must be 1
      for (let q = 2; q < ix.length; q++) { const t = ix[q]; if (t !== ':' && !(t.re.length === 1 && t.re[0] === 1)) throw new MErr('Only 2-D arrays are supported (index out of bound; value out of bound 1).'); }
    }
    const ri = this.resolveIdx(ix[0], A.r), ci = this.resolveIdx(ix[1], A.c);
    for (const i of ri) if (i >= A.r) throw new MErr(`out of bound; value ${i + 1} out of bound ${A.r} (dimensions are ${A.r}x${A.c})`);
    for (const j of ci) if (j >= A.c) throw new MErr(`out of bound; value ${j + 1} out of bound ${A.c} (dimensions are ${A.r}x${A.c})`);
    const k: number[] = []; for (const j of ci) for (const i of ri) k.push(i + j * A.r);
    return gather(k, ri.length, ci.length);
  }
  private indexAssign(A: Mat, ix: (Mat | ':')[], v: Mat): Mat {
    const cplx = !!(A.im || v.im);
    let r = A.r, c = A.c, re = A.re.slice(), im = cplx ? (A.im ? A.im.slice() : new Array(re.length).fill(0)) : null;
    const cls = A.re.length === 0 ? v.cls : A.cls === v.cls ? A.cls : undefined;
    const resize = (nr: number, nc: number) => {
      L.checkSize(nr, nc);
      if (nr === r && nc === c) return;
      const re2 = new Array(nr * nc).fill(0), im2 = im ? new Array(nr * nc).fill(0) : null;
      for (let j = 0; j < Math.min(c, nc); j++) for (let i = 0; i < Math.min(r, nr); i++) { re2[i + j * nr] = re[i + j * r]; if (im2) im2[i + j * nr] = im![i + j * r]; }
      re = re2; im = im2; r = nr; c = nc;
    };
    const vAt = (q: number) => (v.re.length === 1 ? 0 : q);
    if (ix.length === 1) {
      const m = ix[0], n0 = re.length;
      const k = m === ':' ? Array.from({ length: n0 }, (_, i) => i) : this.resolveIdx(m, n0);
      if (v.re.length !== 1 && v.re.length !== k.length) throw new MErr(`=: nonconformant arguments (op1 is 1x${k.length}, op2 is ${v.r}x${v.c})`);
      const mx = k.reduce((a, b) => Math.max(a, b), -1);
      if (mx >= n0) {
        if (r === 0 || c === 0 || (r === 1)) { if (r === 0 || c === 0) { r = 1; c = 0; re = []; im = im ? [] : null; } resize(1, mx + 1); }
        else if (c === 1) resize(mx + 1, 1);
        else throw new MErr('Octave:index-out-of-bounds: A(I) = X: X must have the same size as I (cannot grow a matrix with a single index).');
      }
      k.forEach((i, q) => { re[i] = v.re[vAt(q)]; if (im) im[i] = v.im ? v.im[vAt(q)] : 0; });
      return mk(r, c, re, im, cls);
    }
    if (ix.length > 2) throw new MErr('Only 2-D arrays are supported.');
    let ri = ix[0] === ':' ? null : this.resolveIdx(ix[0], r), ci = ix[1] === ':' ? null : this.resolveIdx(ix[1], c);
    // colon on an empty/new dimension takes the size from the right-hand side
    if (ri === null && (r === 0 || re.length === 0)) ri = Array.from({ length: v.re.length === 1 ? 1 : v.r }, (_, i) => i);
    if (ci === null && (c === 0 || re.length === 0)) ci = Array.from({ length: v.re.length === 1 ? 1 : v.c }, (_, i) => i);
    const nr = Math.max(r, (ri ?? []).reduce((a, b) => Math.max(a, b + 1), 0)), nc = Math.max(c, (ci ?? []).reduce((a, b) => Math.max(a, b + 1), 0));
    resize(nr, nc);
    const rows = ri ?? Array.from({ length: r }, (_, i) => i), cols = ci ?? Array.from({ length: c }, (_, j) => j);
    if (v.re.length !== 1 && !(v.r === rows.length && v.c === cols.length) && !(v.re.length === rows.length * cols.length && (rows.length === 1 || cols.length === 1)))
      throw new MErr(`=: nonconformant arguments (op1 is ${rows.length}x${cols.length}, op2 is ${v.r}x${v.c})`);
    let q = 0;
    for (const j of cols) for (const i of rows) { re[i + j * r] = v.re[vAt(q)]; if (im) im[i + j * r] = v.im ? v.im[vAt(q)] : 0; q++; }
    return mk(r, c, re, im, cls);
  }

  // ----- expressions -----
  eval(e: Expr): Val {
    const r = this.evalMulti(e, 1);
    if (!r.length) throw new MErr('value on the right hand side of the assignment not defined (the function returned nothing).');
    return r[0];
  }
  private mat(e: Expr): Mat { const v = this.eval(e); if (v.t !== 'm') throw new MErr('binary operator: a function handle or struct cannot be used here.'); return v; }
  private evalMulti(e: Expr, nout: number): Val[] {
    this.tick();
    switch (e.k) {
      case 'num': return [e.im ? L.cscalar(e.re, e.im) : scalar(e.re)];
      case 'str': return [str(e.v)];
      case 'id': {
        const v = this.scope.get(e.name);
        if (v) return [v];
        return this.callByName(e.name, [], nout, e);
      }
      case 'colon': return [str(':')];
      case 'end': {
        const t = this.ends[this.ends.length - 1];
        if (!t || !t.v) throw new MErr("'end': nonconformant arguments (end is only valid inside an index).");
        return [scalar(t.n === 1 ? t.v.re.length : t.pos === 0 ? t.v.r : t.pos === 1 ? t.v.c : 1)];
      }
      case 'tilde': throw new MErr('~ is only allowed in an output list.');
      case 'bin': {
        const a = this.eval(e.a), b = this.eval(e.b);
        try { return [this.binop(e.op, a, b)]; } catch (er) { if (er instanceof MErr && !(er as MErr & { line?: number }).line) (er as MErr & { line?: number }).line = e.line; throw er; }
      }
      case 'un': {
        const a = this.mat(e.a);
        if (e.op === '-') return [mk(a.r, a.c, a.re.map((x) => -x), a.im ? a.im.map((x) => -x) : null)];
        if (e.op === '+') return [a];
        return [mk(a.r, a.c, a.re.map((x, i) => (x === 0 && !(a.im && a.im[i]) ? 1 : 0)), null, 'bool')];
      }
      case 'post': {
        if (e.op === '()') { const r = this.evalMulti(e.a, 1); return r.slice(0, 1); }
        const a = this.mat(e.a); return [L.transpose(a, e.op === "'")];
      }
      case 'andand': { const a = this.eval(e.a); if (!this.truthyLogical(a, '&&')) return [bool(0)]; return [bool(this.truthyLogical(this.eval(e.b), '&&'))]; }
      case 'oror': { const a = this.eval(e.a); if (this.truthyLogical(a, '||')) return [bool(1)]; return [bool(this.truthyLogical(this.eval(e.b), '||'))]; }
      case 'range': {
        const a = this.mat(e.a), b = this.mat(e.b), st = e.step ? this.mat(e.step) : null;
        if (!a.re.length || !b.re.length || (st && !st.re.length)) return [mk(1, 0, [])];
        return [this.makeRange(a.re[0], st ? st.re[0] : 1, b.re[0])];
      }
      case 'mat': return [this.buildMatrix(e)];
      case 'anon': return [this.makeAnon(e)];
      case 'fh': return [{ t: 'f', name: e.name, text: '@' + e.name }];
      case 'field': {
        const b = this.eval(e.base);
        if (b.t !== 's') throw new MErr('scalar cannot be indexed with .');
        const v = b.f.get(e.name); if (!v) throw new MErr(`invalid use of undefined value (no field '${e.name}')`);
        return [v];
      }
      case 'idx': return this.evalIdx(e, nout);
    }
  }
  private truthyLogical(v: Val, op: string): boolean {
    if (v.t !== 'm') throw new MErr(`binary operator '${op}': invalid operand.`);
    if (v.re.length === 0) throw new MErr(`invalid conversion from empty value to real scalar (operands of ${op} must be logical scalar values).`);
    return this.truthy(v);
  }
  makeRange(a: number, s: number, b: number): Mat {
    if (s === 0 || !Number.isFinite(a) || !Number.isFinite(b) || !Number.isFinite(s) || (s > 0 && a > b) || (s < 0 && a < b)) return mk(1, 0, []);
    const n = Math.floor((b - a) / s * (1 + 1e-15) + 1e-10) + 1;
    L.checkSize(1, n);
    const re = new Array(n); for (let i = 0; i < n; i++) re[i] = a + i * s;
    return mk(1, n, re);
  }
  private makeAnon(e: Extract<Expr, { k: 'anon' }>): Fn {
    const env = new Map<string, Val>();
    const seen = new Set(e.params);
    const walk = (x: Expr) => {
      switch (x.k) {
        case 'id': if (!seen.has(x.name)) { const v = this.scope.get(x.name); if (v) env.set(x.name, v); } break;
        case 'bin': case 'andand': case 'oror': walk(x.a); walk(x.b); break;
        case 'un': case 'post': walk(x.a); break;
        case 'range': walk(x.a); if (x.step) walk(x.step); walk(x.b); break;
        case 'idx': walk(x.base); x.args.forEach(walk); break;
        case 'field': walk(x.base); break;
        case 'mat': x.rows.forEach((r) => r.forEach(walk)); break;
        case 'anon': { const added = x.params.filter((p) => !seen.has(p)); added.forEach((p) => seen.add(p)); walk(x.body); added.forEach((p) => seen.delete(p)); break; }
        default: break;
      }
    };
    walk(e.body);
    return { t: 'f', params: e.params, body: e.body, env, text: e.text };
  }
  private buildMatrix(e: Extract<Expr, { k: 'mat' }>): Mat {
    if (e.rows.length === 0) return mk(0, 0, []);
    const rowMats: Mat[] = [];
    for (const row of e.rows) {
      const parts: Mat[] = [];
      for (const x of row) {
        const vals = this.evalMulti(x, 1);
        for (const v of vals.slice(0, 1)) { if (v.t !== 'm') throw new MErr('concatenation operator not implemented for function handles or structs.'); parts.push(v); }
      }
      rowMats.push(this.hcat(parts));
    }
    return rowMats.length === 1 ? rowMats[0] : this.vcat(rowMats);
  }
  hcat(parts: Mat[]): Mat {
    const ps = parts.filter((p) => !(p.r === 0 && p.c === 0) && !(p.re.length === 0 && p.r === 0));
    const anyStr = parts.some(isStr);
    if (!ps.length) return anyStr ? str('') : mk(0, 0, []);
    const r = ps[0].r;
    for (const p of ps) if (p.r !== r) { if (p.re.length === 0) continue; throw new MErr(`horizontal dimensions mismatch (${ps[0].r}x${ps[0].c} vs ${p.r}x${p.c})`); }
    const use = ps.filter((p) => p.r === r);
    const re: number[] = [], cplx = use.some((p) => p.im), im: number[] | null = cplx ? [] : null;
    let c = 0; for (const p of use) { re.push(...p.re); if (im) im.push(...(p.im ?? new Array(p.re.length).fill(0))); c += p.c; }
    L.checkSize(r, c);
    const cls = anyStr ? 'char' : use.every((p) => p.cls === 'bool') ? 'bool' : undefined;
    return mk(r, c, re, im, cls);
  }
  vcat(parts: Mat[]): Mat {
    const ps = parts.filter((p) => !(p.r === 0 && p.c === 0));
    if (!ps.length) return mk(0, 0, []);
    const anyStr = parts.some(isStr);
    const c = ps[0].c;
    for (const p of ps) if (p.c !== c) throw new MErr(anyStr ? 'vertical dimensions mismatch (strings of different lengths).' : `vertical dimensions mismatch (${ps[0].r}x${ps[0].c} vs ${p.r}x${p.c})`);
    let r = 0; for (const p of ps) r += p.r;
    L.checkSize(r, c);
    const re = new Array(r * c), cplx = ps.some((p) => p.im), im = cplx ? new Array(r * c).fill(0) : null;
    let off = 0;
    for (const p of ps) { for (let j = 0; j < c; j++) for (let i = 0; i < p.r; i++) { re[off + i + j * r] = p.re[i + j * p.r]; if (im && p.im) im[off + i + j * r] = p.im[i + j * p.r]; } off += p.r; }
    return mk(r, c, re, im, anyStr ? 'char' : ps.every((p) => p.cls === 'bool') ? 'bool' : undefined);
  }
  binop(op: string, a: Val, b: Val): Val {
    if (a.t !== 'm' || b.t !== 'm') {
      if (op === '==' && a.t === 'f' && b.t === 'f') return bool(a === b);
      throw new MErr(`binary operator '${op}' not implemented for ${a.t === 'f' ? 'function handle' : a.t === 's' ? 'struct' : 'matrix'} by ${b.t === 'f' ? 'function handle' : b.t === 's' ? 'struct' : 'matrix'} operations`);
    }
    // fast path: real scalars
    if (a.re.length === 1 && b.re.length === 1 && !a.im && !b.im) {
      const x = a.re[0], y = b.re[0];
      switch (op) {
        case '+': return scalar(x + y); case '-': return scalar(x - y);
        case '*': case '.*': return scalar(x * y); case '/': case './': return scalar(x / y);
        case '<': return bool(x < y); case '>': return bool(x > y); case '<=': return bool(x <= y); case '>=': return bool(x >= y);
        case '==': return bool(x === y); case '~=': return bool(x !== y);
        case '^': case '.^': if (x >= 0 || Number.isInteger(y)) return scalar(Math.pow(x, y)); break;
        default: break;
      }
    }
    const warn = (s: string) => this.warn(s);
    switch (op) {
      case '*': return L.matmul(a, b);
      case '/': if (b.re.length === 1) return L.binary('./', a, b); return L.transpose(L.solve(L.transpose(b, false), L.transpose(a, false), warn), false);
      case '\\': return L.solve(a, b, warn);
      case '^':
        if (a.re.length === 1 && b.re.length === 1) return L.binary('.^', a, b);
        if (b.re.length === 1 && !b.im) return L.mpower(a, b.re[0], warn);
        throw new MErr('for x^y, only square matrix arguments are permitted and one argument must be scalar. Use .^ for elementwise power.');
      default: return L.binary(op, a, b);
    }
  }

  private evalIdx(e: Extract<Expr, { k: 'idx' }>, nout: number): Val[] {
    const base = e.base;
    if (base.k === 'id') {
      const v = this.scope.get(base.name);
      if (!v) return this.callByName(base.name, e.args, nout, e);
      return this.applyValue(v, e.args, nout);
    }
    const bv = this.eval(base);
    return this.applyValue(bv, e.args, nout);
  }
  private applyValue(v: Val, args: Expr[], nout: number): Val[] {
    if (v.t === 'f') return this.callFn(v, this.evalArgs(args), nout);
    if (v.t === 's') throw new MErr('a struct cannot be indexed with (); use .field.');
    return [this.indexGet(v, this.evalIndexArgs(args, v))];
  }
  private evalArgs(args: Expr[]): Val[] {
    const out: Val[] = [];
    for (const a of args) { if (a.k === 'colon') { out.push(str(':')); continue; } out.push(this.eval(a)); }
    return out;
  }
  private callByName(name: string, args: Expr[], nout: number, at: Expr): Val[] {
    void at;
    const fd = this.funcs.get(name);
    if (fd) return this.callUser(fd, this.evalArgs(args), nout);
    const b = BUILTINS[name] ?? CONSTS[name];
    if (b) { const r = b(this, this.evalArgs(args), nout); return r === undefined ? [] : Array.isArray(r) ? r : [r]; }
    throw new MErr(`'${name}' undefined.`);
  }
  callFnVals(f: Val, args: Val[], nout = 1): Val[] {
    if (f.t === 'f') return this.callFn(f, args, nout);
    if (f.t === 'm' && isStr(f)) { return this.callNamed(toStr(f), args, nout); }
    throw new MErr('expected a function handle or a function name.');
  }
  callNamed(name: string, args: Val[], nout: number): Val[] {
    const fd = this.funcs.get(name);
    if (fd) return this.callUser(fd, args, nout);
    const b = BUILTINS[name] ?? CONSTS[name];
    if (b) { const r = b(this, args, nout); return r === undefined ? [] : Array.isArray(r) ? r : [r]; }
    throw new MErr(`'${name}' undefined.`);
  }
  private callFn(f: Fn, args: Val[], nout: number): Val[] {
    if (f.body) {
      if (args.length > f.params!.length && !(f.params!.includes('varargin'))) throw new MErr(`@<anonymous>: function called with too many inputs`);
      const sc: Scope = new Map(f.env);
      f.params!.forEach((p, i) => { if (i < args.length && p !== '~') sc.set(p, args[i]); });
      if (++this.depth > MAX_DEPTH) { this.depth = 0; throw new MErr('max_recursion_depth exceeded'); }
      const saved = this.scope, savedEnds = this.ends; this.scope = sc; this.ends = [];
      try { return this.evalMulti(f.body, nout); } finally { this.scope = saved; this.ends = savedEnds; this.depth--; }
    }
    return this.callNamed(f.name!, args, nout);
  }
  private callUser(fd: FuncDef, args: Val[], nout: number): Val[] {
    if (args.length > fd.params.length) throw new MErr(`${fd.name}: function called with too many inputs`);
    if (nout > Math.max(1, fd.outs.length)) throw new MErr(`${fd.name}: function called with too many outputs`);
    const sc: Scope = new Map();
    fd.params.forEach((p, i) => { if (i < args.length && p !== '~') sc.set(p, args[i]); });
    this.nargs.set(sc, { nargin: args.length, nargout: nout });
    if (++this.depth > MAX_DEPTH) { this.depth = 0; throw new MErr('max_recursion_depth exceeded'); }
    const saved = this.scope, savedEnds = this.ends; this.scope = sc; this.ends = [];
    try {
      this.execBlock(fd.body);
      const outs: Val[] = [];
      for (let i = 0; i < Math.max(1, Math.min(nout, fd.outs.length) || (fd.outs.length ? 1 : 0)); i++) {
        if (i >= fd.outs.length) break;
        const v = sc.get(fd.outs[i]);
        if (!v) { if (i === 0 && nout === 0) break; throw new MErr(`'${fd.outs[i]}' undefined (the function ${fd.name} did not set its output).`); }
        outs.push(v);
      }
      return outs;
    } finally { this.scope = saved; this.ends = savedEnds; this.depth--; this.nargs.delete(sc); }
  }
  nargInfo() { return this.nargs.get(this.scope) ?? { nargin: 0, nargout: 0 }; }
  inFunction() { return this.scope !== this.vars; }
  hasVar(n: string) { return this.scope.has(n) || this.vars.has(n); }
  /** Call a function value with a numeric vector and give back a vector (for solvers). */
  callNum(f: Val, x: number[], shape: 'row' | 'col' | 'scalar' = 'scalar'): number[] {
    const arg = shape === 'scalar' && x.length === 1 ? scalar(x[0]) : shape === 'row' ? rowVec(x) : colVec(x);
    const r = this.callFnVals(f, [arg], 1)[0];
    if (!r || r.t !== 'm') throw new MErr('the function must return a number or vector.');
    return r.re;
  }

  // ----- plotting state -----
  newFig(): Fig { const f: Fig = { id: this.figs.length + 1, rows: 1, cols: 1, axes: {}, cur: 1 }; this.figs.push(f); this.curFig = this.figs.length - 1; return f; }
  curAx(): Ax {
    if (this.curFig < 0 || !this.figs[this.curFig]) this.newFig();
    const f = this.figs[this.curFig];
    return (f.axes[f.cur] ??= { series: [], grid: false, xlog: false, ylog: false, hold: false, equal: false });
  }
}

// ---------- builtins ----------
const CONSTS: Record<string, Builtin> = {
  pi: () => scalar(Math.PI), e: () => scalar(Math.E), eps: (_i, a) => (a.length ? scalar(2 ** (Math.floor(Math.log2(Math.abs(num(a[0])))) - 52)) : scalar(2.220446049250313e-16)),
  Inf: (_i, a) => filled(a, Infinity), inf: (_i, a) => filled(a, Infinity), NaN: (_i, a) => filled(a, NaN), nan: (_i, a) => filled(a, NaN), NA: (_i, a) => filled(a, NaN),
  i: () => L.cscalar(0, 1), j: () => L.cscalar(0, 1), I: () => L.cscalar(0, 1),
  true: (_i, a) => { const m = filled(a, 1); m.cls = 'bool'; return m; }, false: (_i, a) => { const m = filled(a, 0); m.cls = 'bool'; return m; },
  realmax: () => scalar(Number.MAX_VALUE), realmin: () => scalar(2.2250738585072014e-308), intmax: () => scalar(2147483647), intmin: () => scalar(-2147483648), flintmax: () => scalar(9007199254740992),
};
function filled(a: Val[], x: number): Mat { const [r, c] = dims(a); return mk(r, c, new Array(r * c).fill(x)); }
export function num(v: Val | undefined, what = 'argument'): number {
  if (!v || v.t !== 'm' || v.re.length < 1) throw new MErr(`${what} must be a number.`);
  return v.re[0];
}
function mat(v: Val | undefined, what = 'argument'): Mat { if (!v || v.t !== 'm') throw new MErr(`${what} must be a matrix or number.`); return v; }
function dims(a: Val[]): [number, number] {
  const nums = a.filter((x) => x.t === 'm' && !isStr(x)) as Mat[];
  if (nums.length === 0) return [1, 1];
  if (nums.length === 1) { const m = nums[0]; if (m.re.length === 1) { const n = m.re[0]; L.checkSize(n, n); return [n, n]; } if (m.re.length === 2) { L.checkSize(m.re[0], m.re[1]); return [m.re[0], m.re[1]]; } throw new MErr('invalid dimensions'); }
  const r = nums[0].re[0], c = nums[1].re[0]; L.checkSize(r, c); return [Math.max(0, Math.floor(r)), Math.max(0, Math.floor(c))];
}
function sval(v: Val | undefined, what = 'argument'): string { if (!v || v.t !== 'm' || !isStr(v)) throw new MErr(`${what} must be a string.`); return toStr(v); }
const vecOf = (v: Val | undefined, what = 'argument'): number[] => mat(v, what).re;
function dimArg(A: Mat, d: Val | undefined): number { if (d && d.t === 'm' && d.re.length) return d.re[0]; return A.r === 1 ? 2 : 1; }

/** Split along dim into slices (each an array of {re, im}). dim 1 = down the columns. */
function slices(A: Mat, dim: number): { idx: number[][]; r: number; c: number } {
  if (dim === 1) return { idx: Array.from({ length: A.c }, (_, j) => Array.from({ length: A.r }, (_, i) => i + j * A.r)), r: 1, c: A.c };
  if (dim === 2) return { idx: Array.from({ length: A.r }, (_, i) => Array.from({ length: A.c }, (_, j) => i + j * A.r)), r: A.r, c: 1 };
  return { idx: A.re.map((_, k) => [k]), r: A.r, c: A.c };
}
function reduce(A: Mat, dArg: Val | undefined, f: (xs: number[]) => number, emptyVal = 0, cls?: 'bool'): Mat {
  if (A.re.length === 0 && A.r === 0 && A.c === 0 && !dArg) return mk(1, 1, [emptyVal], null, cls);
  const d = dimArg(A, dArg), s = slices(A, d);
  return mk(s.r, s.c, s.idx.map((ix) => f(ix.map((k) => A.re[k]))), null, cls);
}
function cumulative(A: Mat, dArg: Val | undefined, f: (acc: number, x: number) => number): Mat {
  const d = dimArg(A, dArg), s = slices(A, d), re = new Array(A.re.length);
  for (const ix of s.idx) { let acc = 0, first = true; for (const k of ix) { acc = first ? A.re[k] : f(acc, A.re[k]); first = false; re[k] = acc; } }
  return mk(A.r, A.c, re);
}
const fnMap = (name: string, f: (x: number) => number, cf?: (a: number, b: number) => [number, number], domain?: (x: number) => boolean): Builtin => (_i, a) => {
  const A = mat(a[0], name);
  if (A.im) { if (!cf) throw new MErr(`${name}: complex input is not supported.`); return L.mapC(A, cf); }
  if (cf && domain && A.re.some((x) => !domain(x))) return L.mapC(A, cf);
  return mk(A.r, A.c, A.re.map(f));
};
const gammaFn = (x: number): number => {
  if (Number.isInteger(x)) { if (x <= 0) return x === 0 ? Infinity : NaN; if (x < 171) { let r = 1; for (let i = 2; i < x; i++) r *= i; return r; } return Infinity; }
  if (x < 0.5) return Math.PI / (Math.sin(Math.PI * x) * gammaFn(1 - x));
  x -= 1;
  const g = 7, c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7];
  let s = c[0]; for (let i = 1; i < g + 2; i++) s += c[i] / (x + i);
  const t = x + g + 0.5; return Math.sqrt(2 * Math.PI) * Math.pow(t, x + 0.5) * Math.exp(-t) * s;
};
const lgamma = (x: number): number => { if (x < 0.5) return Math.log(Math.PI / Math.abs(Math.sin(Math.PI * x))) - lgamma(1 - x); x -= 1; const c = [0.99999999999980993, 676.5203681218851, -1259.1392167224028, 771.32342877765313, -176.61502916214059, 12.507343278686905, -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7]; let s = c[0]; for (let i = 1; i < 9; i++) s += c[i] / (x + i); const t = x + 7.5; return 0.5 * Math.log(2 * Math.PI) + (x + 0.5) * Math.log(t) - t + Math.log(s); };
const erf = (x: number): number => { const s = Math.sign(x); x = Math.abs(x); if (x > 6) return s; // series / continued fraction
  if (x < 2.5) { let sum = x, term = x; for (let n = 1; n < 100; n++) { term *= -x * x / n; const d = term / (2 * n + 1); sum += d; if (Math.abs(d) < 1e-17 * Math.abs(sum)) break; } return s * 2 / Math.sqrt(Math.PI) * sum; }
  let f = 0; for (let k = 60; k >= 1; k--) f = k / 2 / (x + f); return s * (1 - Math.exp(-x * x) / Math.sqrt(Math.PI) / (x + f)); };
const csin = (a: number, b: number): [number, number] => [Math.sin(a) * Math.cosh(b), Math.cos(a) * Math.sinh(b)];
const ccos = (a: number, b: number): [number, number] => [Math.cos(a) * Math.cosh(b), -Math.sin(a) * Math.sinh(b)];
const sgnR = (x: number) => (x > 0 ? 1 : x < 0 ? -1 : 0);
const roundHalfAway = (x: number) => (x < 0 ? -Math.round(-x) : Math.round(x));
const fixR = (x: number) => (x < 0 ? Math.ceil(x) : Math.floor(x));

function sortVals(A: Mat, descend: boolean) {
  const idx = A.re.map((_, i) => i).sort((a, b) => {
    const x = A.re[a], y = A.re[b];
    if (Number.isNaN(x) || Number.isNaN(y)) return Number.isNaN(x) === Number.isNaN(y) ? a - b : Number.isNaN(x) ? (descend ? -1 : 1) : (descend ? 1 : -1);
    return (descend ? y - x : x - y) || a - b;
  });
  return idx;
}
function minmax(a: Val[], nout: number, isMax: boolean): Val[] {
  const name = isMax ? 'max' : 'min', better = (x: number, y: number) => (isMax ? x > y : x < y);
  const A = mat(a[0], name);
  if (a.length >= 2 && a[1].t === 'm' && a[1].re.length > 0 && !(a.length === 3)) { // elementwise
    const B = mat(a[1], name);
    return [L.map2(A, B, name, (x, y) => (Number.isNaN(x) ? y : Number.isNaN(y) ? x : better(x, y) ? x : y))];
  }
  if (A.re.length === 0) return [mk(0, 0, []), mk(0, 0, [])];
  const dim = a.length === 3 ? num(a[2]) : A.r === 1 ? 2 : 1, s = slices(A, dim);
  const vals: number[] = [], ids: number[] = [];
  for (const ix of s.idx) {
    let best = NaN, bi = 0;
    ix.forEach((k, q) => { const x = A.re[k]; if (Number.isNaN(x)) return; if (Number.isNaN(best) || better(x, best)) { best = x; bi = q; } });
    vals.push(best); ids.push(bi + 1);
  }
  return nout >= 2 ? [mk(s.r, s.c, vals), mk(s.r, s.c, ids)] : [mk(s.r, s.c, vals)];
}
function linspace(a: number, b: number, n: number): Mat { const re = new Array(n); for (let i = 0; i < n; i++) re[i] = n === 1 ? b : a + (i * (b - a)) / (n - 1); if (n > 0) re[n - 1] = b; return mk(1, n, re); }
function shapeLike(A: Mat, re: number[]): Mat { return mk(A.r, A.c, re); }
function numStr(x: number, digits?: number): string { const sp = special(x); if (sp) return sp; if (digits !== undefined) return fmtG(x, digits); if (isInt(x)) return String(x); return fmtG(x, Math.max(5, Math.floor(Math.log10(Math.max(Math.abs(x), 1))) + 5)); }
function mat2str(A: Mat, prec = 15): string {
  const f = (k: number) => (A.im ? `${fmtG(A.re[k], prec)}${A.im[k] < 0 ? '-' : '+'}${fmtG(Math.abs(A.im[k]), prec)}i` : isStr(A) ? '' : A.cls === 'bool' ? (A.re[k] ? 'true' : 'false') : fmtG(A.re[k], prec));
  if (isStr(A)) return `"${toStr(A)}"`;
  if (A.re.length === 1) return f(0);
  const rows = Array.from({ length: A.r }, (_, i) => Array.from({ length: A.c }, (_, j) => f(i + j * A.r)).join(' '));
  return '[' + rows.join(';') + ']';
}
function parseLineSpec(s: string): { color?: string; dash: string; marker?: string } {
  let color: string | undefined, dash = '-', marker: string | undefined, hasLine = false;
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (s.startsWith('--', i)) { dash = '--'; hasLine = true; i++; } else if (s.startsWith('-.', i)) { dash = '-.'; hasLine = true; i++; } else if (c === '-') { dash = '-'; hasLine = true; } else if (c === ':') { dash = ':'; hasLine = true; }
    else if (COLORS[c] && !(c === 'c' && false)) color = COLORS[c];
    else if ('o+*.xsd^v<>ph'.includes(c)) marker = c;
  }
  if (marker && !hasLine) dash = 'none';
  return { color, dash, marker };
}

function plotArgs(it: Interp, a: Val[], kind: Ser['kind']): void {
  const ax = it.curAx();
  if (!ax.hold) { ax.series = []; }
  let i = 0;
  while (i < a.length) {
    const first = a[i];
    if (first.t !== 'm' || isStr(first)) { if (first.t === 'm' && isStr(first) && i === 0) throw new MErr('plot: the first argument must be numeric data.'); break; }
    let x: Mat | null = null, y: Mat;
    if (i + 1 < a.length && a[i + 1].t === 'm' && !isStr(a[i + 1] as Mat)) { x = first; y = a[i + 1] as Mat; i += 2; } else { y = first; i += 1; }
    let spec = '';
    if (i < a.length && a[i].t === 'm' && isStr(a[i] as Mat)) { spec = toStr(a[i] as Mat); i++; }
    // property/value pairs are accepted and mostly ignored, except DisplayName
    let name: string | undefined, colorOverride: string | undefined;
    while (i + 1 < a.length && a[i].t === 'm' && isStr(a[i] as Mat)) {
      const key = toStr(a[i] as Mat).toLowerCase(); const val = a[i + 1];
      if (key === 'displayname' && val.t === 'm') name = toStr(val); else if (key === 'color' && val.t === 'm' && isStr(val)) colorOverride = COLORS[toStr(val)[0]];
      i += 2;
    }
    const ls = parseLineSpec(spec);
    const ycols: number[][] = [], xcols: number[][] = [];
    const yv = y.r === 1 || y.c === 1 ? [y.re.slice()] : Array.from({ length: y.c }, (_, j) => y.re.slice(j * y.r, (j + 1) * y.r));
    for (const col of yv) { ycols.push(col); xcols.push(x ? (x.r === 1 || x.c === 1 ? x.re.slice() : x.re.slice(0, col.length)) : col.map((_, q) => q + 1)); }
    ycols.forEach((col, q) => {
      const xx = xcols[Math.min(q, xcols.length - 1)];
      if (xx.length !== col.length) throw new MErr(`plot: x and y must have the same number of elements (${xx.length} and ${col.length}).`);
      ax.series.push({ kind, x: xx, y: col, color: colorOverride ?? ls.color, dash: ls.dash, marker: kind === 'scatter' ? ls.marker ?? 'o' : ls.marker, name });
    });
  }
}

function matFn(name: string, f: (A: Mat, it: Interp) => Val | Val[]): Builtin { return (it, a) => f(mat(a[0], name), it); }
const BUILTINS: Record<string, Builtin> = {
  // ----- construction -----
  zeros: (_i, a) => { const [r, c] = dims(a); return zeros(r, c); },
  ones: (_i, a) => { const [r, c] = dims(a); return mk(r, c, new Array(r * c).fill(1)); },
  eye: (_i, a) => { const [r, c] = dims(a); return eye(r, c); },
  rand: (it, a) => { if (a.length && isStr(a[0] as Mat)) { if (a.length > 1) it.setSeed(num(a[1])); return; } const [r, c] = dims(a); return mk(r, c, Array.from({ length: r * c }, () => it.rand())); },
  randn: (it, a) => { if (a.length && isStr(a[0] as Mat)) { if (a.length > 1) it.setSeed(num(a[1])); return; } const [r, c] = dims(a); return mk(r, c, Array.from({ length: r * c }, () => it.randn())); },
  randi: (it, a) => { const lim = vecOf(a[0]), lo = lim.length > 1 ? lim[0] : 1, hi = lim.length > 1 ? lim[1] : lim[0]; const [r, c] = dims(a.slice(1)); return mk(r, c, Array.from({ length: r * c }, () => lo + Math.floor(it.rand() * (hi - lo + 1)))); },
  randperm: (it, a) => { const n = num(a[0]); const p = Array.from({ length: n }, (_, i) => i + 1); for (let i = n - 1; i > 0; i--) { const j = Math.floor(it.rand() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; } return rowVec(p); },
  rng: (it, a) => { if (a.length && a[0].t === 'm' && !isStr(a[0] as Mat)) it.setSeed(num(a[0])); else if (a.length && a[0].t === 'm' && toStr(a[0] as Mat) === 'shuffle') it.setSeed(Date.now() & 0xffffffff); else if (a.length && a[0].t === 'm' && toStr(a[0] as Mat) === 'default') it.setSeed(42); },
  linspace: (_i, a) => linspace(num(a[0]), num(a[1]), a.length > 2 ? num(a[2]) : 100),
  logspace: (_i, a) => { const m = linspace(num(a[0]), num(a[1]), a.length > 2 ? num(a[2]) : 50); return shapeLike(m, m.re.map((x) => 10 ** x)); },
  colon: (it, a) => it.makeRange(num(a[0]), a.length > 2 ? num(a[1]) : 1, num(a[a.length - 1])),
  repmat: (it, a) => { const A = mat(a[0]); const [m, n] = dims(a.slice(1)); const row = it.hcat(Array.from({ length: n }, () => A)); return n === 0 || m === 0 ? mk(0, 0, []) : it.vcat(Array.from({ length: m }, () => row)); },
  reshape: (_i, a) => { const A = mat(a[0]); let r: number, c: number; const nums = a.slice(1).map((x) => (x.t === 'm' && x.re.length ? x.re[0] : NaN)); if (a.length === 2) { [r, c] = vecOf(a[1]); } else { r = nums[0]; c = nums[1]; if (a[1].t === 'm' && (a[1] as Mat).re.length === 0) r = A.re.length / c; if (a[2].t === 'm' && (a[2] as Mat).re.length === 0) c = A.re.length / r; } if (r * c !== A.re.length) throw new MErr(`reshape: can't reshape ${A.r}x${A.c} array to ${r}x${c} array`); return mk(r, c, A.re.slice(), A.im ? A.im.slice() : null, A.cls); },
  diag: (_i, a) => { const A = mat(a[0]), k = a.length > 1 ? num(a[1]) : 0; if (A.r === 1 || A.c === 1) { const n = A.re.length + Math.abs(k), D = zeros(n, n); A.re.forEach((x, i) => { D.re[(k >= 0 ? i : i - k) + (k >= 0 ? i + k : i) * n] = x; }); return D; } const out: number[] = []; for (let i = 0; i < A.r; i++) { const j = i + k; if (j >= 0 && j < A.c) out.push(A.re[i + j * A.r]); } return colVec(out); },
  triu: (_i, a) => { const A = mat(a[0]), k = a.length > 1 ? num(a[1]) : 0; return mk(A.r, A.c, A.re.map((x, q) => (Math.floor(q / A.r) - (q % A.r) >= k ? x : 0))); },
  tril: (_i, a) => { const A = mat(a[0]), k = a.length > 1 ? num(a[1]) : 0; return mk(A.r, A.c, A.re.map((x, q) => (Math.floor(q / A.r) - (q % A.r) <= k ? x : 0))); },
  magic: (_i, a) => { const n = num(a[0]); if (n < 1) return mk(0, 0, []); if (n === 2) return fromR([[4, 3], [1, 2]]); const M = Array.from({ length: n }, () => new Array(n).fill(0)); if (n % 2 === 1) { let i = 0, j = (n - 1) / 2; for (let k = 1; k <= n * n; k++) { M[i][j] = k; const ni = (i - 1 + n) % n, nj = (j + 1) % n; if (M[ni][nj]) i = (i + 1) % n; else { i = ni; j = nj; } } } else if (n % 4 === 0) { let k = 1; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) { M[i][j] = k++; } for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) if ((i % 4 === j % 4) || ((i % 4) + (j % 4) === 3)) M[i][j] = n * n + 1 - M[i][j]; } else { const h = n / 2, sub = BUILTINS.magic(null as never, [scalar(h)], 1) as Mat, S = L.toRows(sub), k = (n - 2) / 4; for (let i = 0; i < h; i++) for (let j = 0; j < h; j++) { M[i][j] = S[i][j]; M[i + h][j + h] = S[i][j] + h * h; M[i][j + h] = S[i][j] + 2 * h * h; M[i + h][j] = S[i][j] + 3 * h * h; } for (let i = 0; i < h; i++) { const cols: number[] = []; for (let j = 0; j < k; j++) cols.push(j); for (let j = n - k + 1; j < n; j++) cols.push(j); for (const j of (i === (h - 1) / 2 ? cols.map((c) => (c < k ? c + 1 : c)) : cols)) { const t = M[i][j]; M[i][j] = M[i + h][j]; M[i + h][j] = t; } } } return fromR(M); },
  vander: (_i, a) => { const x = vecOf(a[0]), n = a.length > 1 ? num(a[1]) : x.length; return fromR(x.map((v) => Array.from({ length: n }, (_, j) => v ** (n - 1 - j)))); },
  hilb: (_i, a) => { const n = num(a[0]); return fromR(Array.from({ length: n }, (_, i) => Array.from({ length: n }, (_, j) => 1 / (i + j + 1)))); },
  meshgrid: (_i, a) => { const x = vecOf(a[0]), y = a.length > 1 ? vecOf(a[1]) : x; return [mk(y.length, x.length, Array.from({ length: x.length * y.length }, (_, k) => x[Math.floor(k / y.length)])), mk(y.length, x.length, Array.from({ length: x.length * y.length }, (_, k) => y[k % y.length]))]; },
  horzcat: (it, a) => it.hcat(a.map((x) => mat(x))), vertcat: (it, a) => it.vcat(a.map((x) => mat(x))),
  cat: (it, a) => { const d = num(a[0]); const ms = a.slice(1).map((x) => mat(x)); return d === 1 ? it.vcat(ms) : it.hcat(ms); },
  // ----- size / type -----
  size: (_i, a, nout) => { const A = a[0].t === 'm' ? a[0] : scalar(1); const r = a[0].t === 'm' ? A.r : 1, c = a[0].t === 'm' ? A.c : 1; if (a.length > 1) { const d = num(a[1]); return scalar(d === 1 ? r : d === 2 ? c : 1); } if (nout <= 1) return rowVec([r, c]); const o: Val[] = [scalar(r), scalar(c)]; for (let q = 2; q < nout; q++) o.push(scalar(1)); return o; },
  numel: (_i, a) => scalar(a[0].t === 'm' ? a[0].re.length : 1), length: (_i, a) => scalar(a[0].t === 'm' ? (a[0].re.length ? Math.max(a[0].r, a[0].c) : 0) : 1),
  ndims: () => scalar(2), rows: (_i, a) => scalar(mat(a[0]).r), columns: (_i, a) => scalar(mat(a[0]).c),
  isempty: (_i, a) => bool(a[0].t === 'm' && a[0].re.length === 0), isscalar: (_i, a) => bool(a[0].t !== 'm' || a[0].re.length === 1),
  isvector: (_i, a) => { const A = mat(a[0]); return bool((A.r === 1 || A.c === 1) && A.re.length >= 1); }, isrow: (_i, a) => bool(mat(a[0]).r === 1), iscolumn: (_i, a) => bool(mat(a[0]).c === 1),
  ismatrix: () => bool(1), issquare: (_i, a) => bool(mat(a[0]).r === mat(a[0]).c),
  isnumeric: (_i, a) => bool(a[0].t === 'm' && !a[0].cls), isreal: (_i, a) => bool(a[0].t === 'm' && !a[0].im), iscomplex: (_i, a) => bool(a[0].t === 'm' && !!a[0].im),
  ischar: (_i, a) => bool(a[0].t === 'm' && isStr(a[0])), islogical: (_i, a) => bool(a[0].t === 'm' && a[0].cls === 'bool'), isa: (_i, a) => bool(classOf(a[0]) === sval(a[1]) || (sval(a[1]) === 'numeric' && classOf(a[0]) === 'double') || (sval(a[1]) === 'float' && classOf(a[0]) === 'double')),
  is_function_handle: (_i, a) => bool(a[0].t === 'f'), isstruct: (_i, a) => bool(a[0].t === 's'), isfield: (_i, a) => bool(a[0].t === 's' && a[0].f.has(sval(a[1]))),
  class: (_i, a) => str(classOf(a[0])),
  double: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re, A.im); }, single: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map(Math.fround), A.im); },
  logical: (_i, a) => { const A = mat(a[0]); if (A.re.some(Number.isNaN)) throw new MErr('logical: NaN can\'t be converted to logical value'); return mk(A.r, A.c, A.re.map((x) => (x !== 0 ? 1 : 0)), null, 'bool'); },
  int32: (_i, a) => { const A = mat(a[0]); return shapeLike(A, A.re.map((x) => Math.max(-2147483648, Math.min(2147483647, roundHalfAway(x))))); },
  int8: (_i, a) => { const A = mat(a[0]); return shapeLike(A, A.re.map((x) => Math.max(-128, Math.min(127, roundHalfAway(x))))); },
  uint8: (_i, a) => { const A = mat(a[0]); return shapeLike(A, A.re.map((x) => Math.max(0, Math.min(255, roundHalfAway(x))))); },
  uint32: (_i, a) => { const A = mat(a[0]); return shapeLike(A, A.re.map((x) => Math.max(0, Math.min(4294967295, roundHalfAway(x))))); },
  int64: (_i, a) => { const A = mat(a[0]); return shapeLike(A, A.re.map(roundHalfAway)); },
  isequal: (_i, a) => { const A = mat(a[0]); return bool(a.slice(1).every((b) => { const B = mat(b); return A.r === B.r && A.c === B.c && A.re.every((x, k) => x === B.re[k]) && (A.im ? A.im.every((x, k) => x === (B.im ? B.im[k] : 0)) : !B.im || B.im.every((x) => x === 0)); })); },
  // ----- elementwise maths -----
  abs: (_i, a) => { const A = mat(a[0]); return A.im ? mk(A.r, A.c, A.re.map((x, k) => Math.hypot(x, A.im![k]))) : shapeLike(A, A.re.map(Math.abs)); },
  sqrt: fnMap('sqrt', Math.sqrt, L.csqrt, (x) => x >= 0 || Number.isNaN(x)),
  exp: fnMap('exp', Math.exp, L.cexp), log: fnMap('log', Math.log, L.clog, (x) => x >= 0 || Number.isNaN(x)),
  log2: fnMap('log2', Math.log2), log10: fnMap('log10', Math.log10, (a, b) => { const [x, y] = L.clog(a, b); return [x / Math.LN10, y / Math.LN10]; }, (x) => x >= 0 || Number.isNaN(x)),
  log1p: fnMap('log1p', Math.log1p), expm1: fnMap('expm1', Math.expm1),
  sin: fnMap('sin', Math.sin, csin), cos: fnMap('cos', Math.cos, ccos), tan: fnMap('tan', Math.tan),
  asin: fnMap('asin', Math.asin), acos: fnMap('acos', Math.acos), atan: fnMap('atan', Math.atan),
  sinh: fnMap('sinh', Math.sinh), cosh: fnMap('cosh', Math.cosh), tanh: fnMap('tanh', Math.tanh), asinh: fnMap('asinh', Math.asinh), acosh: fnMap('acosh', Math.acosh), atanh: fnMap('atanh', Math.atanh),
  sec: fnMap('sec', (x) => 1 / Math.cos(x)), csc: fnMap('csc', (x) => 1 / Math.sin(x)), cot: fnMap('cot', (x) => 1 / Math.tan(x)),
  sind: fnMap('sind', (x) => (x % 180 === 0 ? 0 : Math.sin((x * Math.PI) / 180))), cosd: fnMap('cosd', (x) => ((x - 90) % 180 === 0 ? 0 : Math.cos((x * Math.PI) / 180))), tand: fnMap('tand', (x) => Math.tan((x * Math.PI) / 180)),
  deg2rad: fnMap('deg2rad', (x) => (x * Math.PI) / 180), rad2deg: fnMap('rad2deg', (x) => (x * 180) / Math.PI),
  atan2: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'atan2', Math.atan2), hypot: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'hypot', Math.hypot),
  floor: fnMap('floor', Math.floor), ceil: fnMap('ceil', Math.ceil), round: fnMap('round', roundHalfAway), fix: fnMap('fix', fixR), sign: fnMap('sign', sgnR),
  gamma: fnMap('gamma', gammaFn), lgamma: fnMap('lgamma', lgamma), gammaln: fnMap('gammaln', lgamma), erf: fnMap('erf', erf), erfc: fnMap('erfc', (x) => 1 - erf(x)),
  factorial: fnMap('factorial', (x) => Math.round(gammaFn(x + 1))),
  mod: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'mod', (x, y) => (y === 0 ? x : x - Math.floor(x / y) * y)), rem: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'rem', (x, y) => (y === 0 ? x : x - fixR(x / y) * y)),
  power: (it, a) => it.binop('.^', a[0], a[1]), times: (it, a) => it.binop('.*', a[0], a[1]), plus: (it, a) => it.binop('+', a[0], a[1]), minus: (it, a) => it.binop('-', a[0], a[1]), rdivide: (it, a) => it.binop('./', a[0], a[1]), mtimes: (it, a) => it.binop('*', a[0], a[1]), mrdivide: (it, a) => it.binop('/', a[0], a[1]), mldivide: (it, a) => it.binop('\\', a[0], a[1]), mpower: (it, a) => it.binop('^', a[0], a[1]),
  eq: (it, a) => it.binop('==', a[0], a[1]), ne: (it, a) => it.binop('~=', a[0], a[1]), lt: (it, a) => it.binop('<', a[0], a[1]), gt: (it, a) => it.binop('>', a[0], a[1]), le: (it, a) => it.binop('<=', a[0], a[1]), ge: (it, a) => it.binop('>=', a[0], a[1]),
  and: (it, a) => it.binop('&', a[0], a[1]), or: (it, a) => it.binop('|', a[0], a[1]), not: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((x) => (x === 0 ? 1 : 0)), null, 'bool'); },
  xor: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'xor', (x, y) => ((x !== 0) !== (y !== 0) ? 1 : 0), 'bool'),
  max: (_i, a, n) => minmax(a, n, true), min: (_i, a, n) => minmax(a, n, false),
  real: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.slice()); }, imag: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.im ? A.im.slice() : new Array(A.re.length).fill(0)); },
  conj: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.slice(), A.im ? A.im.map((x) => -x) : null); },
  angle: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((x, k) => Math.atan2(A.im ? A.im[k] : 0, x))); }, arg: (it, a, n) => BUILTINS.angle(it, a, n),
  complex: (_i, a) => { const x = mat(a[0]), y = mat(a[1]); return L.map2c(x, y, 'complex', (p, _q, r) => [p, r]); },
  isnan: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((x) => (Number.isNaN(x) ? 1 : 0)), null, 'bool'); },
  isinf: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((x) => (Math.abs(x) === Infinity ? 1 : 0)), null, 'bool'); },
  isfinite: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((x) => (Number.isFinite(x) ? 1 : 0)), null, 'bool'); },
  isprime: (_i, a) => { const A = mat(a[0]); return mk(A.r, A.c, A.re.map((n) => { if (n < 2 || !Number.isInteger(n)) return 0; for (let d = 2; d * d <= n; d++) if (n % d === 0) return 0; return 1; }), null, 'bool'); },
  primes: (_i, a) => { const n = Math.floor(num(a[0])), s = new Array(Math.max(n + 1, 2)).fill(true), out: number[] = []; for (let i = 2; i <= n; i++) if (s[i]) { out.push(i); for (let j = i * i; j <= n; j += i) s[j] = false; } return rowVec(out); },
  factor: (_i, a) => { let n = num(a[0]); const out: number[] = []; for (let d = 2; d * d <= n; d++) while (n % d === 0) { out.push(d); n /= d; } if (n > 1 || !out.length) out.push(n); return rowVec(out); },
  gcd: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'gcd', (x, y) => { x = Math.abs(x); y = Math.abs(y); while (y) [x, y] = [y, x % y]; return x; }),
  lcm: (_i, a) => L.map2(mat(a[0]), mat(a[1]), 'lcm', (x, y) => { let p = Math.abs(x), q = Math.abs(y); while (q) [p, q] = [q, p % q]; return p === 0 ? 0 : Math.abs(x * y) / p; }),
  nchoosek: (_i, a) => { const n = num(a[0]), k = num(a[1]); let r = 1; for (let i = 1; i <= k; i++) r = (r * (n - k + i)) / i; return scalar(Math.round(r)); },
  // ----- reductions -----
  sum: (_i, a) => { const A = mat(a[0]); if (A.im) { const d = dimArg(A, a[1]), s = slices(A, d); return mk(s.r, s.c, s.idx.map((ix) => ix.reduce((t, k) => t + A.re[k], 0)), s.idx.map((ix) => ix.reduce((t, k) => t + A.im![k], 0))); } return reduce(A, a[1], (xs) => xs.reduce((s, x) => s + x, 0)); },
  prod: (_i, a) => { const A = mat(a[0]); if (A.im) { const d = dimArg(A, a[1]), s = slices(A, d), re: number[] = [], im: number[] = []; for (const ix of s.idx) { let pr = 1, pi = 0; for (const k of ix) [pr, pi] = L.cmul(pr, pi, A.re[k], A.im[k]); re.push(pr); im.push(pi); } return mk(s.r, s.c, re, im); } return reduce(A, a[1], (xs) => xs.reduce((s, x) => s * x, 1), 1); },
  mean: (_i, a) => { const A = mat(a[0]); if (A.re.length === 0) return scalar(NaN); if (A.im) { const d = dimArg(A, a[1]), s = slices(A, d); return mk(s.r, s.c, s.idx.map((ix) => ix.reduce((t, k) => t + A.re[k], 0) / ix.length), s.idx.map((ix) => ix.reduce((t, k) => t + A.im![k], 0) / ix.length)); } return reduce(A, a[1], (xs) => xs.reduce((s, x) => s + x, 0) / xs.length, NaN); },
  median: (_i, a) => reduce(mat(a[0]), a[1], (xs) => { if (xs.some(Number.isNaN)) return NaN; const s = xs.slice().sort((p, q) => p - q), n = s.length; return n === 0 ? NaN : n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; }, NaN),
  mode: (_i, a) => reduce(mat(a[0]), a[1], (xs) => { const m = new Map<number, number>(); xs.forEach((x) => m.set(x, (m.get(x) ?? 0) + 1)); let best = NaN, bc = 0; for (const [k, c] of [...m].sort((p, q) => p[0] - q[0])) if (c > bc) { bc = c; best = k; } return best; }, NaN),
  var: (_i, a) => { const opt = a[1] && a[1].t === 'm' && a[1].re.length ? a[1].re[0] : 0; return reduce(mat(a[0]), a[2], (xs) => { const n = xs.length; if (n === 1) return 0; const mu = xs.reduce((s, x) => s + x, 0) / n; return xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (opt === 1 ? n : n - 1); }, NaN); },
  std: (_i, a) => { const opt = a[1] && a[1].t === 'm' && a[1].re.length ? a[1].re[0] : 0; return reduce(mat(a[0]), a[2], (xs) => { const n = xs.length; if (n === 1) return 0; const mu = xs.reduce((s, x) => s + x, 0) / n; return Math.sqrt(xs.reduce((s, x) => s + (x - mu) ** 2, 0) / (opt === 1 ? n : n - 1)); }, NaN); },
  range: (_i, a) => reduce(mat(a[0]), a[1], (xs) => Math.max(...xs) - Math.min(...xs)),
  any: (_i, a) => reduce(mat(a[0]), a[1], (xs) => (xs.some((x) => x !== 0 && !Number.isNaN(x) || Number.isNaN(x)) ? 1 : 0), 0, 'bool'),
  all: (_i, a) => reduce(mat(a[0]), a[1], (xs) => (xs.every((x) => x !== 0) ? 1 : 0), 1, 'bool'),
  cumsum: (_i, a) => cumulative(mat(a[0]), a[1], (s, x) => s + x), cumprod: (_i, a) => cumulative(mat(a[0]), a[1], (s, x) => s * x),
  cummax: (_i, a) => cumulative(mat(a[0]), a[1], Math.max), cummin: (_i, a) => cumulative(mat(a[0]), a[1], Math.min),
  diff: (_i, a) => { let A = mat(a[0]); const order = a.length > 1 ? num(a[1]) : 1; for (let t = 0; t < order; t++) { if (A.re.length <= 1) return mk(0, 0, []); if (A.r === 1 || A.c === 1) { const d = A.re.slice(1).map((x, i) => x - A.re[i]); A = A.r === 1 ? rowVec(d) : colVec(d); } else { const re: number[] = []; for (let j = 0; j < A.c; j++) for (let i = 0; i < A.r - 1; i++) re.push(A.re[i + 1 + j * A.r] - A.re[i + j * A.r]); A = mk(A.r - 1, A.c, re); } } return A; },
  dot: (_i, a) => { const x = mat(a[0]), y = mat(a[1]); if (x.re.length !== y.re.length) throw new MErr('dot: sizes of X and Y must match.'); if (x.r === 1 || x.c === 1) return scalar(x.re.reduce((s, v, i) => s + v * y.re[i], 0)); return reduce(L.binary('.*', x, y), a[2], (xs) => xs.reduce((s, v) => s + v, 0)); },
  cross: (_i, a) => { const x = vecOf(a[0]), y = vecOf(a[1]); if (x.length !== 3 || y.length !== 3) throw new MErr('cross: both X and Y must have 3 elements'); const r = [x[1] * y[2] - x[2] * y[1], x[2] * y[0] - x[0] * y[2], x[0] * y[1] - x[1] * y[0]]; return mat(a[0]).r === 1 ? rowVec(r) : colVec(r); },
  find: (_i, a, n) => { const A = mat(a[0]), lim = a.length > 1 ? num(a[1]) : Infinity; const ks: number[] = []; for (let k = 0; k < A.re.length && ks.length < lim; k++) if (A.re[k] !== 0 || (A.im && A.im[k] !== 0)) ks.push(k); const mkv = (v: number[]) => (A.r === 1 && A.c !== 1 ? rowVec(v) : v.length === 0 && A.re.length === 0 ? mk(0, 0, []) : colVec(v)); if (n >= 2) return [mkv(ks.map((k) => (k % A.r) + 1)), mkv(ks.map((k) => Math.floor(k / A.r) + 1))]; return mkv(ks.map((k) => k + 1)); },
  sort: (_i, a, nout) => { const A = mat(a[0]); let desc = false, dim = A.r === 1 ? 2 : 1; for (const x of a.slice(1)) { if (x.t === 'm' && isStr(x)) desc = toStr(x).toLowerCase() === 'descend'; else if (x.t === 'm') dim = x.re[0]; } if (A.r === 1 || A.c === 1) { const idx = sortVals(A, desc); const re = idx.map((k) => A.re[k]); const mkv = (v: number[]) => mk(A.r, A.c, v); return nout >= 2 ? [mkv(re), mkv(idx.map((k) => k + 1))] : [mkv(re)]; } const s = slices(A, dim), re = new Array(A.re.length), ix2 = new Array(A.re.length); for (const ix of s.idx) { const sub = mk(ix.length, 1, ix.map((k) => A.re[k])); const o = sortVals(sub, desc); o.forEach((q, p) => { re[ix[p]] = A.re[ix[q]]; ix2[ix[p]] = q + 1; }); } return nout >= 2 ? [mk(A.r, A.c, re), mk(A.r, A.c, ix2)] : [mk(A.r, A.c, re)]; },
  sortrows: (_i, a) => { const A = mat(a[0]), col = a.length > 1 ? num(a[1]) : 1, c = Math.abs(col) - 1; const ord = Array.from({ length: A.r }, (_, i) => i).sort((p, q) => { for (let j = c; j < A.c; j++) { const d = A.re[p + j * A.r] - A.re[q + j * A.r]; if (d) return col < 0 ? -d : d; if (a.length > 1) break; } return p - q; }); return [L.fromRows(ord.map((i) => Array.from({ length: A.c }, (_, j) => A.re[i + j * A.r]))), colVec(ord.map((i) => i + 1))]; },
  unique: (_i, a, nout) => { const A = mat(a[0]); const idx = A.re.map((_, i) => i).sort((p, q) => A.re[p] - A.re[q] || p - q); const vals: number[] = [], first: number[] = [], last: number[] = []; for (const k of idx) { if (vals.length && vals[vals.length - 1] === A.re[k]) last[last.length - 1] = k + 1; else { vals.push(A.re[k]); first.push(k + 1); last.push(k + 1); } } const mkv = (v: number[]) => (A.r === 1 && A.c >= 1 ? rowVec(v) : colVec(v)); return nout >= 2 ? [mkv(vals), mkv(last)] : [mkv(vals)]; },
  fliplr: (_i, a) => { const A = mat(a[0]); const re: number[] = []; for (let j = A.c - 1; j >= 0; j--) for (let i = 0; i < A.r; i++) re.push(A.re[i + j * A.r]); return mk(A.r, A.c, re, null, A.cls); },
  flipud: (_i, a) => { const A = mat(a[0]); const re: number[] = []; for (let j = 0; j < A.c; j++) for (let i = A.r - 1; i >= 0; i--) re.push(A.re[i + j * A.r]); return mk(A.r, A.c, re, null, A.cls); },
  flip: (it, a, n) => { const A = mat(a[0]); const d = a.length > 1 ? num(a[1]) : A.r === 1 ? 2 : 1; return BUILTINS[d === 2 ? 'fliplr' : 'flipud'](it, [A], n); },
  circshift: (_i, a) => { const A = mat(a[0]), k = vecOf(a[1]); if (A.r === 1 || A.c === 1) { const n = A.re.length, s = ((k[0] % n) + n) % n; return mk(A.r, A.c, A.re.map((_, i) => A.re[(((i - s) % n) + n) % n])); } const dim = a.length > 2 ? num(a[2]) : 1, re = new Array(A.re.length); for (let j = 0; j < A.c; j++) for (let i = 0; i < A.r; i++) { const si = dim === 1 ? (((i - k[0]) % A.r) + A.r) % A.r : i, sj = dim === 2 ? (((j - k[0]) % A.c) + A.c) % A.c : j; re[i + j * A.r] = A.re[si + sj * A.r]; } return mk(A.r, A.c, re); },
  // ----- linear algebra -----
  transpose: (_i, a) => L.transpose(mat(a[0]), false), ctranspose: (_i, a) => L.transpose(mat(a[0]), true),
  inv: (it, a) => L.inv(mat(a[0]), (s) => it.warn(s)), pinv: (_i, a) => L.pinv(mat(a[0])), det: (_i, a) => L.det(mat(a[0])),
  trace: (_i, a) => { const A = mat(a[0]); if (A.r !== A.c) throw new MErr('trace: only valid on square matrix'); let s = 0, si = 0; for (let i = 0; i < A.r; i++) { s += A.re[i + i * A.r]; si += A.im ? A.im[i + i * A.r] : 0; } return mk(1, 1, [s], [si]); },
  rank: (_i, a) => scalar(L.rank(mat(a[0]), a.length > 1 ? num(a[1]) : undefined)),
  norm: (_i, a) => { const A = mat(a[0]); const p = a.length > 1 ? (a[1].t === 'm' && isStr(a[1]) ? toStr(a[1]) : num(a[1])) : 2; const abs = A.re.map((x, k) => Math.hypot(x, A.im ? A.im[k] : 0)); const isVec = A.r === 1 || A.c === 1; if (isVec || p === 'fro') { if (p === 'fro' || p === 2) return scalar(Math.sqrt(abs.reduce((s, x) => s + x * x, 0))); if (p === Infinity || p === 'inf' || p === 'Inf') return scalar(Math.max(...abs)); if (p === -Infinity) return scalar(Math.min(...abs)); if (p === 1) return scalar(abs.reduce((s, x) => s + x, 0)); if (typeof p === 'number') return scalar(abs.reduce((s, x) => s + x ** p, 0) ** (1 / p)); } if (p === 1) { let m = 0; for (let j = 0; j < A.c; j++) m = Math.max(m, abs.slice(j * A.r, (j + 1) * A.r).reduce((s, x) => s + x, 0)); return scalar(m); } if (p === Infinity || p === 'inf' || p === 'Inf') { let m = 0; for (let i = 0; i < A.r; i++) { let s = 0; for (let j = 0; j < A.c; j++) s += abs[i + j * A.r]; m = Math.max(m, s); } return scalar(m); } if (p === 2) return scalar(L.svals(A)[0] ?? 0); throw new MErr('norm: unsupported norm type.'); },
  cond: (_i, a) => { const s = L.svals(mat(a[0])); return scalar(s.length ? (s[s.length - 1] === 0 ? Infinity : s[0] / s[s.length - 1]) : 0); },
  svd: (_i, a, n) => { const A = mat(a[0]); const r = L.svdThin(A); if (n <= 1) return colVec(r.S); const S = zeros(r.S.length, r.S.length); r.S.forEach((s, i) => { S.re[i + i * S.r] = s; }); return [r.U, S, r.V]; },
  eig: (_i, a, n) => {
    const A = mat(a[0]); if (A.im) throw new MErr('eig: complex matrices are not supported.');
    if (a.length > 1 && a[1].t === 'm' && !isStr(a[1])) return genEig(A, mat(a[1]), n);
    if (n <= 1) { const e = L.eigvals(A); return mk(e.re.length, 1, e.re, e.im); } const { V, D } = L.eigFull(A); return [V, D]; },
  qr: (_i, a, n) => { const { Q, R } = L.qrFull(mat(a[0])); const A = mat(a[0]); const econ = a.length > 1; const k = Math.min(A.r, A.c); const Qe = econ ? mk(A.r, k, Q.re.slice(0, A.r * k)) : Q; const Re = econ ? mk(k, A.c, L.toRows(R).slice(0, k).flatMap((r) => r)).re : R.re; const Rm = econ ? L.fromRows(L.toRows(R).slice(0, k)) : R; void Re; return n <= 1 ? [Rm] : [Qe, Rm]; },
  lu: (_i, a, n) => { const { L: Lm, U, P } = L.luMat(mat(a[0])); return n <= 1 ? [U] : n === 2 ? [L.matmul(L.transpose(P, false), Lm), U] : [Lm, U, P]; },
  chol: (_i, a) => L.chol(mat(a[0])),
  expm: (_i, a) => L.expm(mat(a[0])), kron: (_i, a) => L.kron(mat(a[0]), mat(a[1])),
  null: (_i, a) => { const A = mat(a[0]); const { V, S } = fullSvdV(A); const tol = Math.max(A.r, A.c) * (S[0] ?? 0) * 2.22e-16; const cols: number[] = []; for (let j = 0; j < A.c; j++) if (j >= S.length || S[j] <= tol) cols.push(j); return mk(A.c, cols.length, cols.flatMap((j) => V.re.slice(j * A.c, (j + 1) * A.c))); },
  orth: (_i, a) => { const A = mat(a[0]); const { U, S } = L.svdThin(A); const r = L.rank(A); void S; return mk(A.r, r, U.re.slice(0, A.r * r)); },
  linsolve: (it, a) => it.binop('\\', a[0], a[1]), lsqnonneg: (it, a) => it.binop('\\', a[0], a[1]),
  issymmetric: (_i, a) => bool(L.isSymmetric(mat(a[0]))),
  // ----- polynomials, interpolation, calculus -----
  polyfit: (_i, a, n) => { const x = vecOf(a[0]), y = vecOf(a[1]), d = num(a[2]); const p = L.polyfit(x, y, d); if (n <= 1) return p; const yf = x.map((t) => L.polyval(p.re, t)); const normr = Math.sqrt(y.reduce((s, v, i) => s + (v - yf[i]) ** 2, 0)); return [p, { t: 's', f: new Map<string, Val>([['normr', scalar(normr)], ['df', scalar(Math.max(0, x.length - d - 1))]]) }]; },
  polyval: (_i, a) => { const p = vecOf(a[0]); const X = mat(a[1]); if (X.im) return L.mapC(X, (re, im) => L.polyvalC(p, re, im)); return mk(X.r, X.c, X.re.map((x) => L.polyval(p, x))); },
  roots: (_i, a) => L.roots(vecOf(a[0])),
  poly: (_i, a) => { const A = mat(a[0]); const rs = A.r === A.c && A.r > 1 ? (() => { const e = L.eigvals(A); return e.re.map((r, i) => [r, e.im[i]]); })() : A.re.map((r, i) => [r, A.im ? A.im[i] : 0]); let pr = [1], pi = [0]; for (const [r, im] of rs) { const nr = new Array(pr.length + 1).fill(0), ni = new Array(pr.length + 1).fill(0); pr.forEach((c, k) => { nr[k] += c; ni[k] += pi[k]; const [x, y] = L.cmul(c, pi[k], -r, -im); nr[k + 1] += x; ni[k + 1] += y; }); pr = nr; pi = ni; } return mk(1, pr.length, pr, pi); },
  conv: (_i, a) => rowVec(L.conv(vecOf(a[0]), vecOf(a[1]))),
  deconv: (_i, a) => { const r = L.deconv(vecOf(a[0]), vecOf(a[1])); return [rowVec(r.q), rowVec(r.r)]; },
  polyder: (_i, a) => { const p = vecOf(a[0]), n = p.length - 1; return rowVec(n < 1 ? [0] : p.slice(0, n).map((c, i) => c * (n - i))); },
  polyint: (_i, a) => { const p = vecOf(a[0]), n = p.length; return rowVec([...p.map((c, i) => c / (n - i)), 0]); },
  interp1: (_i, a) => { const x = vecOf(a[0]), y = vecOf(a[1]), xi = mat(a[2]); let method = 'linear', ex: boolean | number = false; for (const o of a.slice(3)) { if (o.t === 'm' && isStr(o)) { const s = toStr(o); if (s === 'extrap') ex = true; else method = s; } else if (o.t === 'm') ex = o.re[0]; } return mk(xi.r, xi.c, L.interp1(x, y, xi.re, method, ex)); },
  spline: (_i, a) => { const f = L.splineFn(vecOf(a[0]), vecOf(a[1])); const X = mat(a[2]); return mk(X.r, X.c, X.re.map(f)); },
  trapz: (_i, a) => { if (a.length === 1) { const y = vecOf(a[0]); let s = 0; for (let i = 1; i < y.length; i++) s += (y[i] + y[i - 1]) / 2; return scalar(s); } const x = vecOf(a[0]), y = vecOf(a[1]); if (x.length !== y.length) throw new MErr('trapz: X and Y must have the same shape.'); let s = 0; for (let i = 1; i < y.length; i++) s += ((y[i] + y[i - 1]) / 2) * (x[i] - x[i - 1]); return scalar(s); },
  cumtrapz: (_i, a) => { const hasX = a.length > 1, x = hasX ? vecOf(a[0]) : null, Y = mat(a[hasX ? 1 : 0]), y = Y.re, out = [0]; for (let i = 1; i < y.length; i++) out.push(out[i - 1] + ((y[i] + y[i - 1]) / 2) * (x ? x[i] - x[i - 1] : 1)); return mk(Y.r, Y.c, out); },
  gradient: (_i, a) => { const y = vecOf(a[0]), h = a.length > 1 ? (a[1].t === 'm' && a[1].re.length === 1 ? a[1].re[0] : 1) : 1, n = y.length; const g = y.map((_, i) => (n < 2 ? 0 : i === 0 ? (y[1] - y[0]) / h : i === n - 1 ? (y[n - 1] - y[n - 2]) / h : (y[i + 1] - y[i - 1]) / (2 * h))); return shapeLike(mat(a[0]), g); },
  fzero: (it, a, n) => { const f = a[0]; const x0 = vecOf(a[1]); const r = L.fzero((x) => it.callNum(f, [x])[0], x0[0], x0.length > 1 ? x0[1] : undefined); return n <= 1 ? [scalar(r.x)] : [scalar(r.x), scalar(r.fval), scalar(r.flag)]; },
  fminsearch: (it, a, n) => { const f = a[0], x0 = mat(a[1]); const opt = a[2]; let tolx = 1e-4, tolf = 1e-4, maxit: number | undefined; if (opt && opt.t === 's') { tolx = opt.f.get('TolX') ? num(opt.f.get('TolX')) : tolx; tolf = opt.f.get('TolFun') ? num(opt.f.get('TolFun')) : tolf; if (opt.f.get('MaxIter')) maxit = num(opt.f.get('MaxIter')); } const shape = x0.c === 1 && x0.r > 1 ? 'col' : 'row'; const r = L.fminsearch((x) => it.callNum(f, x, shape)[0], x0.re.slice(), tolx, tolf, maxit); const xm = shape === 'col' ? colVec(r.x) : rowVec(r.x); return n <= 1 ? [xm] : [xm, scalar(r.fval), scalar(r.flag)]; },
  fminbnd: (it, a, n) => { const f = a[0]; let lo = num(a[1]), hi = num(a[2]); const g = (x: number) => it.callNum(f, [x])[0]; const phi = (Math.sqrt(5) - 1) / 2; let c = hi - phi * (hi - lo), d = lo + phi * (hi - lo), fc = g(c), fd = g(d); for (let i = 0; i < 200 && hi - lo > 1e-10; i++) { if (fc < fd) { hi = d; d = c; fd = fc; c = hi - phi * (hi - lo); fc = g(c); } else { lo = c; c = d; fc = fd; d = lo + phi * (hi - lo); fd = g(d); } } const x = (lo + hi) / 2; return n <= 1 ? [scalar(x)] : [scalar(x), scalar(g(x))]; },
  integral: (it, a) => { const f = a[0]; return scalar(L.integrate((x) => it.callNum(f, [x])[0], num(a[1]), num(a[2]), 1e-10)); },
  quad: (it, a) => BUILTINS.integral(it, a, 1), quadgk: (it, a) => BUILTINS.integral(it, a, 1), quadl: (it, a) => BUILTINS.integral(it, a, 1),
  ode45: (it, a, n) => {
    const f = a[0], span = vecOf(a[1]), y0 = mat(a[2]); let rtol = 1e-3, atol = 1e-6, maxStep = Infinity;
    const op = a[3]; if (op && op.t === 's') { if (op.f.get('RelTol')) rtol = num(op.f.get('RelTol')); if (op.f.get('AbsTol')) atol = num(op.f.get('AbsTol')); if (op.f.get('MaxStep')) maxStep = num(op.f.get('MaxStep')); }
    if (span.length < 2) throw new MErr('ode45: TSPAN must have at least two elements.');
    const rhs = (t: number, y: ArrayLike<number>) => { const r = it.callFnVals(f, [scalar(t), colVec(Array.from(y))], 1)[0]; if (!r || r.t !== 'm' || r.re.length !== y.length) throw new MErr(`ode45: the function must return a column vector with ${y.length} elements.`); return r.re.slice(); };
    const t0 = span[0], t1 = span[span.length - 1];
    let refine = 4; if (op && op.t === 's' && op.f.get('Refine')) refine = Math.max(1, Math.round(num(op.f.get('Refine'))));
    let sol = rk45(rhs, t0, y0.re.slice(), t1, { rtol, atol, maxStep, tEval: span.length > 2 ? span : undefined, maxSteps: 100000 });
    if (span.length <= 2 && refine > 1 && !sol.stopped && sol.t.length > 1) { // MATLAB-style Refine: extra points inside each accepted step, from the dense output
      const grid: number[] = [sol.t[0]]; for (let i = 1; i < sol.t.length; i++) for (let k = 1; k <= refine; k++) grid.push(sol.t[i - 1] + ((sol.t[i] - sol.t[i - 1]) * k) / refine);
      sol = rk45(rhs, t0, y0.re.slice(), t1, { rtol, atol, maxStep, tEval: grid, maxSteps: 100000 });
    }
    if (sol.stopped) it.warn(`Warning: ode45 stopped early: ${sol.stopped}`);
    const T = colVec(sol.t), Y = L.fromRows(sol.y);
    if (n <= 1) return { t: 's', f: new Map<string, Val>([['x', rowVec(sol.t)], ['y', L.transpose(Y, false)]]) };
    return [T, Y];
  },
  odeset: (_i, a) => { const m = new Map<string, Val>(); for (let i = 0; i + 1 < a.length; i += 2) m.set(sval(a[i]), a[i + 1]); return { t: 's', f: m }; },
  optimset: (_i, a) => { const m = new Map<string, Val>(); for (let i = 0; i + 1 < a.length; i += 2) m.set(sval(a[i]), a[i + 1]); return { t: 's', f: m }; },
  struct: (_i, a) => { const m = new Map<string, Val>(); for (let i = 0; i + 1 < a.length; i += 2) m.set(sval(a[i]), a[i + 1]); return { t: 's', f: m }; },
  fieldnames: (it, a) => { const s = a[0]; if (s.t !== 's') throw new MErr('fieldnames: argument must be a struct'); const names = [...s.f.keys()]; const w = Math.max(0, ...names.map((x) => x.length)); return it.vcat(names.map((nm) => str(nm.padEnd(w)))); },
  // ----- functional -----
  feval: (it, a, n) => it.callFnVals(a[0], a.slice(1), n),
  arrayfun: (it, a) => { const f = a[0]; const A = mat(a[1]); let uniform = true; for (let i = 2; i + 1 < a.length; i += 2) if (sval(a[i]) === 'UniformOutput') uniform = num(a[i + 1]) !== 0; if (!uniform) throw new MErr('arrayfun: UniformOutput=false needs cell arrays, which are not supported.'); const out: number[] = [], oi: number[] = []; for (let k = 0; k < A.re.length; k++) { const r = it.callFnVals(f, [mk(1, 1, [A.re[k]], A.im ? [A.im[k]] : null)], 1)[0]; if (!r || r.t !== 'm' || r.re.length !== 1) throw new MErr('arrayfun: all values must be scalars when UniformOutput = true.'); out.push(r.re[0]); oi.push(r.im ? r.im[0] : 0); } return mk(A.r, A.c, out, oi); },
  func2str: (_i, a) => { const f = a[0]; if (f.t !== 'f') throw new MErr('func2str: argument must be a function handle'); return str(f.name ?? f.text); },
  str2func: (it, a) => { const s = sval(a[0]); if (s.startsWith('@')) { const prog = parse('__f = ' + s + ';'); const st = prog[0]; if (st.k === 'assign') return it.eval(st.rhs); } return { t: 'f', name: s, text: '@' + s }; },
  // ----- strings -----
  num2str: (_i, a) => { const A = mat(a[0]); if (isStr(A)) return A; if (a.length > 1 && a[1].t === 'm' && isStr(a[1])) return str(sprintfImpl(toStr(a[1] as Mat), [A])); const prec = a.length > 1 ? num(a[1]) : undefined; if (A.re.length === 1) { if (A.im) return str(`${numStr(A.re[0], prec)}${A.im[0] < 0 ? '-' : '+'}${numStr(Math.abs(A.im[0]), prec)}i`); return str(numStr(A.re[0], prec)); } const allInt = A.re.every(isInt); const rows = Array.from({ length: A.r }, (_, i) => Array.from({ length: A.c }, (_, j) => A.re[i + j * A.r])); const w = allInt ? Math.max(...A.re.map((x) => String(x).length)) + 2 : 0; const lines = rows.map((r) => r.map((x) => (allInt ? String(x).padStart(w) : numStr(x, prec ?? 5).padStart(Math.max(...A.re.map((y) => numStr(y, prec ?? 5).length)) + 2))).join('')); const trim = Math.min(...lines.map((l) => l.length - l.trimStart().length)); const out = lines.map((l) => l.slice(trim)); return out.length === 1 ? str(out[0]) : BUILTINS.char(null as never, out.map(str), 1); },
  int2str: (_i, a) => { const A = mat(a[0]); return str(A.re.length === 1 ? String(roundHalfAway(A.re[0])) : A.re.map((x) => roundHalfAway(x)).join('  ')); },
  mat2str: (_i, a) => str(mat2str(mat(a[0]), a.length > 1 ? num(a[1]) : 15)),
  str2num: (it, a) => { const s = sval(a[0]); try { const st = parse('__v = [' + s + '];'); if (st[0].k === 'assign') return it.eval(st[0].rhs); } catch { /* fall through */ } return mk(0, 0, []); },
  str2double: (_i, a) => { const A = mat(a[0]); if (!isStr(A)) return scalar(NaN); const s = toStr(A).trim(); return scalar(/^[+-]?(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?$/.test(s) ? parseFloat(s) : /^[+-]?inf$/i.test(s) ? (s[0] === '-' ? -Infinity : Infinity) : NaN); },
  sprintf: (_i, a) => str(sprintfImpl(sval(a[0]), a.slice(1))),
  fprintf: (it, a) => { if (a[0].t === 'm' && !isStr(a[0]) && a.length >= 1 && (a[0].re.length === 1) && (a[0].re[0] === 1 || a[0].re[0] === 2) && a.length > 1 && a[1].t === 'm' && isStr(a[1])) a = a.slice(1); const text = isStr(a[0] as Mat) ? sprintfImpl(toStr(a[0] as Mat), a.slice(1)) : sprintfImpl('%g\n', a); it.print(text); return; },
  printf: (it, a) => BUILTINS.fprintf(it, a, 0),
  disp: (it, a) => { const v = a[0]; if (!(v.t === 'm' && v.re.length === 0 && !isStr(v))) it.println(displayValue(null, v, it.fmtLong)); },
  display: (it, a) => { it.println(displayValue('ans', a[0], it.fmtLong)); },
  error: (_i, a) => { const m = a[0].t === 'm' && isStr(a[0]) ? toStr(a[0]) : 'error'; if (a.length > 1 && /^[A-Za-z][\w-]*(:[\w-]+)+$/.test(m)) throw new MErr(sprintfImpl(sval(a[1]), a.slice(2))); throw new MErr(a.length > 1 ? sprintfImpl(m, a.slice(1)) : sprintfImpl(m, [])); },
  warning: (it, a) => { if (a.length && a[0].t === 'm' && isStr(a[0])) { const m = toStr(a[0]); if (m === 'off' || m === 'on') return; it.warn('warning: ' + (a.length > 1 ? sprintfImpl(m, a.slice(1)) : sprintfImpl(m, []))); } },
  assert: (_i, a) => { const c = a[0]; const ok = c.t === 'm' && c.re.length > 0 && c.re.every((x) => x !== 0); if (!ok) { if (a.length > 1 && a[1].t === 'm' && isStr(a[1])) throw new MErr(sprintfImpl(toStr(a[1]), a.slice(2))); throw new MErr('assert (cond) failed'); } },
  lasterr: () => str(''),
  strcat: (_i, a) => str(a.map((x) => toStr(mat(x)).replace(/[ \t]+$/, '')).join('')),
  strcmp: (_i, a) => bool(a[0].t === 'm' && a[1].t === 'm' && isStr(a[0]) && isStr(a[1]) && toStr(a[0]) === toStr(a[1])),
  strcmpi: (_i, a) => bool(a[0].t === 'm' && a[1].t === 'm' && isStr(a[0]) && isStr(a[1]) && toStr(a[0]).toLowerCase() === toStr(a[1]).toLowerCase()),
  strncmp: (_i, a) => { const n = num(a[2]); return bool(toStr(mat(a[0])).slice(0, n) === toStr(mat(a[1])).slice(0, n)); },
  upper: (_i, a) => str(sval(a[0]).toUpperCase()), lower: (_i, a) => str(sval(a[0]).toLowerCase()), toupper: (_i, a) => str(sval(a[0]).toUpperCase()), tolower: (_i, a) => str(sval(a[0]).toLowerCase()),
  strtrim: (_i, a) => str(sval(a[0]).trim()), strrep: (_i, a) => str(sval(a[0]).split(sval(a[1])).join(sval(a[2]))),
  strfind: (_i, a) => { const s = sval(a[0]), p = sval(a[1]), r: number[] = []; if (p.length) for (let i = s.indexOf(p); i >= 0; i = s.indexOf(p, i + 1)) r.push(i + 1); return r.length ? rowVec(r) : mk(1, 0, []); },
  strsplit: () => { throw new MErr('strsplit returns a cell array, which is not supported here.'); },
  fliplr_str: () => undefined,
  char: (it, a) => { if (a.length === 1) { const A = mat(a[0]); return mk(A.r, A.c, A.re.slice(), null, 'char'); } const rows = a.map((x) => (isStr(mat(x)) ? toStr(mat(x)) : String.fromCodePoint(...mat(x).re))); const w = Math.max(...rows.map((r) => r.length)); return it ? it.vcat(rows.map((r) => str(r.padEnd(w)))) : str(rows.join('')); },
  blanks: (_i, a) => str(' '.repeat(num(a[0]))), newline: () => str('\n'),
  repmat_str: () => undefined,
  // ----- time and misc -----
  tic: (it) => { (it as unknown as { tic: number }).tic = Date.now(); }, toc: (it, a, n) => { const t = (Date.now() - (it as unknown as { tic: number }).tic) / 1000; if (n === 0) { it.println(`Elapsed time is ${t.toFixed(4)} seconds`); return; } return scalar(t); },
  clock: () => { const d = new Date(); return rowVec([d.getFullYear(), d.getMonth() + 1, d.getDate(), d.getHours(), d.getMinutes(), d.getSeconds()]); }, cputime: () => scalar(Date.now() / 1000), time: () => scalar(Date.now() / 1000), now: () => scalar(Date.now() / 86400000 + 719529),
  pause: () => undefined, drawnow: () => undefined, beep: () => undefined, fflush: () => undefined, stdout: () => scalar(1), stderr: () => scalar(2), close: () => undefined, format: () => undefined, more: () => undefined, pkg: () => undefined,
  nargin: (it) => scalar(it.nargInfo().nargin), nargout: (it) => scalar(it.nargInfo().nargout),
  exist: (it, a) => { const n = sval(a[0]); return scalar(it.hasVar(n) ? 1 : it.funcs.has(n) ? 103 : BUILTINS[n] || CONSTS[n] ? 5 : 0); },
  isvarname: (_i, a) => bool(/^[A-Za-z_]\w*$/.test(sval(a[0]))),
  deal: (_i, a, n) => (a.length === 1 ? Array.from({ length: Math.max(1, n) }, () => a[0]) : a),
  floorDiv: () => undefined,
  // ----- plotting -----
  plot: (it, a) => plotArgs(it, a, 'line'), plot3: () => { throw new MErr('3-D plots are not supported; use plot for 2-D graphs.'); },
  semilogx: (it, a) => { plotArgs(it, a, 'line'); it.curAx().xlog = true; }, semilogy: (it, a) => { plotArgs(it, a, 'line'); it.curAx().ylog = true; }, loglog: (it, a) => { plotArgs(it, a, 'line'); const ax = it.curAx(); ax.xlog = true; ax.ylog = true; },
  scatter: (it, a) => { const b = a.filter((x, i) => i < 2 || (x.t === 'm' && isStr(x))); plotArgs(it, b, 'scatter'); },
  bar: (it, a) => plotArgs(it, a.slice(0, 2), 'bar'), stairs: (it, a) => plotArgs(it, a, 'stairs'), stem: (it, a) => plotArgs(it, a, 'stem'),
  hist: (it, a, nout) => { const y = vecOf(a[0]), nb = a.length > 1 ? num(a[1]) : 10; const lo = Math.min(...y), hi = Math.max(...y), w = (hi - lo) / nb || 1, counts = new Array(nb).fill(0); y.forEach((v) => { counts[Math.min(nb - 1, Math.floor((v - lo) / w))]++; }); const centers = counts.map((_, i) => lo + (i + 0.5) * w); if (nout >= 1) return [rowVec(counts), rowVec(centers)]; plotArgs(it, [rowVec(centers), rowVec(counts)], 'bar'); },
  histogram: (it, a) => BUILTINS.hist(it, a, 0),
  fplot: (it, a) => { const f = a[0], lim = a.length > 1 ? vecOf(a[1]) : [-5, 5]; const xs = linspace(lim[0], lim[1], 300).re; const ys = xs.map((x) => it.callNum(f, [x])[0]); plotArgs(it, [rowVec(xs), rowVec(ys), ...a.slice(2)], 'line'); },
  xlabel: (it, a) => { it.curAx().xlabel = sval(a[0]); }, ylabel: (it, a) => { it.curAx().ylabel = sval(a[0]); }, title: (it, a) => { it.curAx().title = sval(a[0]); },
  legend: (it, a) => { const ax = it.curAx(); const names = a.filter((x) => x.t === 'm' && isStr(x)).map((x) => toStr(x as Mat)).filter((s) => !['off', 'show', 'hide', 'location', 'Location', 'best', 'northwest', 'northeast', 'southwest', 'southeast', 'north', 'south', 'east', 'west', 'northeastoutside', 'southoutside', 'eastoutside', 'boxoff', 'boxon'].includes(s)); ax.legend = names; },
  xlim: (it, a) => { const v = vecOf(a[0]); it.curAx().xlim = [v[0], v[1]]; }, ylim: (it, a) => { const v = vecOf(a[0]); it.curAx().ylim = [v[0], v[1]]; },
  axis: (it, a) => { const ax = it.curAx(); if (a.length && a[0].t === 'm' && !isStr(a[0])) { const v = vecOf(a[0]); ax.xlim = [v[0], v[1]]; if (v.length > 3) ax.ylim = [v[2], v[3]]; } else if (a.length && sval(a[0]) === 'equal') ax.equal = true; },
  grid: (it, a) => { const ax = it.curAx(); ax.grid = a.length && a[0].t === 'm' && isStr(a[0]) ? toStr(a[0]) === 'on' : !ax.grid; },
  hold: (it, a) => { const ax = it.curAx(); ax.hold = a.length ? sval(a[0]) === 'on' : !ax.hold; },
  figure: (it) => { it.newFig(); }, clf: (it) => { const f = it.figs[it.curFig]; if (f) { f.axes = {}; f.cur = 1; } }, text: () => undefined, colorbar: () => undefined, colormap: () => undefined,
  subplot: (it, a) => { if (it.curFig < 0) it.newFig(); const f = it.figs[it.curFig]; let m: number, n: number, p: number; if (a.length === 1) { const v = num(a[0]); m = Math.floor(v / 100); n = Math.floor(v / 10) % 10; p = v % 10; } else { m = num(a[0]); n = num(a[1]); p = num(a[2]); } if (!(m >= 1 && n >= 1 && p >= 1 && p <= m * n)) throw new MErr('subplot: the index must be between 1 and rows*columns.'); f.rows = m; f.cols = n; f.cur = p; },
  surf: () => { throw new MErr('3-D surfaces are not supported; use plot for 2-D graphs.'); }, mesh: () => { throw new MErr('3-D surfaces are not supported; use plot for 2-D graphs.'); }, contour: () => { throw new MErr('Contour plots are not supported in this console.'); },
};
function fromR(M: number[][]): Mat { return L.fromRows(M); }
function fullSvdV(A: Mat): { V: Mat; S: number[] } {
  // right singular vectors for all n columns: eigenvectors of A'A (needed for null space of wide matrices)
  const AtA = L.matmul(L.transpose(A, false), A), { values, vectors } = L.eigSymmetric(AtA);
  const order = values.map((_, i) => i).sort((p, q) => values[q] - values[p]);
  const V = mk(A.c, A.c, order.flatMap((k) => vectors.re.slice(k * A.c, (k + 1) * A.c)));
  return { V, S: order.map((k) => Math.sqrt(Math.max(0, values[k]))) };
}

/** Generalised eigenvalues of the pencil A - lambda B (eig(A, B)); infinite eigenvalues are shown as Inf. */
function genEig(A: Mat, B: Mat, n: number): Val | Val[] {
  if (B.im) throw new MErr('eig: complex matrices are not supported.');
  if (A.r !== A.c || B.r !== A.r || B.c !== A.c) throw new MErr('eig(A, B): A and B must be square matrices of the same size.');
  const sB = L.svals(B), condB = sB.length ? (sB[sB.length - 1] === 0 ? Infinity : sB[0] / sB[sB.length - 1]) : 1;
  if (condB < 1e10) {
    const M = L.solve(B, A);
    if (n <= 1) { const e = L.eigvals(M); return mk(e.re.length, 1, e.re, e.im); }
    const { V, D } = L.eigFull(M); return [V, D];
  }
  if (n > 1) throw new MErr('eig(A, B): eigenvectors are not available when B is singular (the pencil has infinite eigenvalues). Ask for the eigenvalues only.');
  // singular B: shift so A - sigma B is invertible, then lambda = sigma + 1/mu for mu an eigenvalue of (A - sigma B)^-1 B; mu = 0 means lambda = Inf
  const na = Math.max(1e-300, ...A.re.map(Math.abs)), nb = Math.max(1e-300, ...B.re.map(Math.abs));
  for (const t of [0.7, -1.3, 2.9, -4.1, 0.31, 7.7]) {
    const sigma = (t * na) / nb, C = mk(A.r, A.c, A.re.map((x, k) => x - sigma * B.re[k]));
    const sC = L.svals(C); if (!sC.length || sC[sC.length - 1] === 0 || sC[0] / sC[sC.length - 1] > 1e12) continue;
    const mu = L.eigvals(L.solve(C, B)); const big = Math.max(...mu.re.map((x, i) => Math.hypot(x, mu.im[i])));
    const re: number[] = [], im: number[] = [];
    mu.re.forEach((x, i) => { const y = mu.im[i]; if (Math.hypot(x, y) <= 1e-11 * big) { re.push(Infinity); im.push(0); } else { const [qr, qi] = L.cdiv(1, 0, x, y); re.push(sigma + qr); im.push(qi); } });
    return mk(re.length, 1, re, im.some((v) => v !== 0) ? im : null);
  }
  throw new MErr('eig(A, B): the pencil A - lambda*B looks singular (det(A - lambda*B) is zero for every lambda), so its eigenvalues are not defined.');
}
export const BUILTIN_NAMES = Object.keys(BUILTINS).concat(Object.keys(CONSTS)).filter((n) => !/_str$|^floorDiv$/.test(n)).sort();
