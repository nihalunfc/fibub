// Automatic differentiation: a recording tape (computational graph) with forward mode (dual numbers) and
// reverse mode (adjoints), a small symbolic differentiator, finite differences and a tiny neural net.
// Built on the safe formula reader in expr.ts. No DOM.
import { parse, variables, ExprError, CONSTANTS, type Node } from './expr.ts';

export type TNode = { id: number; op: string; label: string; args: number[]; val: number; part: number[]; kind: 'var' | 'const' | 'op'; name?: string };
export type Note = { node: number; msg: string };

type U = [(a: number) => number, (a: number, v: number) => number, ((a: number) => string | null)?];
const UN: Record<string, U> = {
  neg: [(a) => -a, () => -1],
  sin: [Math.sin, (a) => Math.cos(a)], cos: [Math.cos, (a) => -Math.sin(a)], tan: [Math.tan, (a) => 1 / Math.cos(a) ** 2],
  asin: [Math.asin, (a) => 1 / Math.sqrt(1 - a * a), (a) => (Math.abs(a) >= 1 ? 'asin has an infinite slope at 1 and -1 and no value beyond' : null)],
  acos: [Math.acos, (a) => -1 / Math.sqrt(1 - a * a), (a) => (Math.abs(a) >= 1 ? 'acos has an infinite slope at 1 and -1 and no value beyond' : null)],
  atan: [Math.atan, (a) => 1 / (1 + a * a)],
  sinh: [Math.sinh, (a) => Math.cosh(a)], cosh: [Math.cosh, (a) => Math.sinh(a)], tanh: [Math.tanh, (_a, v) => 1 - v * v],
  exp: [Math.exp, (_a, v) => v],
  ln: [Math.log, (a) => 1 / a, (a) => (a <= 0 ? 'ln needs a positive number: there is no slope here' : null)],
  log: [Math.log10, (a) => 1 / (a * Math.LN10), (a) => (a <= 0 ? 'log needs a positive number: there is no slope here' : null)],
  log10: [Math.log10, (a) => 1 / (a * Math.LN10), (a) => (a <= 0 ? 'log needs a positive number: there is no slope here' : null)],
  log2: [Math.log2, (a) => 1 / (a * Math.LN2), (a) => (a <= 0 ? 'log needs a positive number: there is no slope here' : null)],
  sqrt: [Math.sqrt, (_a, v) => 0.5 / v, (a) => (a === 0 ? 'sqrt at 0: the true slope is infinite' : a < 0 ? 'sqrt of a negative number is not real' : null)],
  cbrt: [Math.cbrt, (_a, v) => 1 / (3 * v * v), (a) => (a === 0 ? 'cube root at 0: the true slope is infinite' : null)],
  abs: [Math.abs, (a) => (a > 0 ? 1 : a < 0 ? -1 : 0), (a) => (a === 0 ? 'abs has a corner at 0: it has no derivative there, so a rule has to pick a value (this tool picks 0)' : null)],
  floor: [Math.floor, () => 0, () => 'floor is a staircase: slope 0 almost everywhere, but it jumps and the jump is invisible to derivatives'],
  ceil: [Math.ceil, () => 0, () => 'ceil is a staircase: slope 0 almost everywhere, but it jumps and the jump is invisible to derivatives'],
  round: [Math.round, () => 0, () => 'round is a staircase: slope 0 almost everywhere, but it jumps and the jump is invisible to derivatives'],
  sign: [Math.sign, () => 0, () => 'sign jumps at 0; its slope is 0 everywhere else and the jump is invisible to derivatives'],
};
type B = [(a: number, b: number) => number, (a: number, b: number, v: number) => [number, number], ((a: number, b: number) => string | null)?];
const BI: Record<string, B> = {
  add: [(a, b) => a + b, () => [1, 1]], sub: [(a, b) => a - b, () => [1, -1]], mul: [(a, b) => a * b, (a, b) => [b, a]],
  div: [(a, b) => a / b, (a, b) => [1 / b, -a / (b * b)], (_a, b) => (b === 0 ? 'division by zero' : null)],
  pow: [Math.pow, (a, b, v) => [b * Math.pow(a, b - 1), a > 0 ? v * Math.log(a) : a === 0 && b > 0 ? 0 : NaN], (a, b) => (a === 0 && b < 1 ? 'a power with base 0 and exponent below 1 has an infinite slope' : a < 0 && !Number.isInteger(b) ? 'a negative base with a fractional exponent is not real' : null)],
  atan2: [Math.atan2, (a, b) => [b / (a * a + b * b), -a / (a * a + b * b)]],
  hypot: [Math.hypot, (a, b, v) => [a / v, b / v], (a, b) => (a === 0 && b === 0 ? 'hypot at (0, 0) is a cone point: no derivative' : null)],
  min: [Math.min, (a, b) => (a < b ? [1, 0] : a > b ? [0, 1] : [1, 0]), (a, b) => (a === b ? 'min has a corner where the two values tie: it has no derivative there (this tool follows the first)' : null)],
  max: [Math.max, (a, b) => (a > b ? [1, 0] : a < b ? [0, 1] : [1, 0]), (a, b) => (a === b ? 'max has a corner where the two values tie: it has no derivative there (this tool follows the first)' : null)],
  mod: [(a, b) => (b === 0 ? NaN : a - b * Math.floor(a / b)), (a, b) => [1, -Math.floor(a / b)], (_a, b) => (b === 0 ? 'mod by zero' : 'mod jumps at multiples of the divisor, and the jump is invisible to derivatives')],
};
export const SUPPORTED = [...Object.keys(UN).filter((k) => k !== 'neg'), 'atan2', 'hypot', 'min', 'max', 'mod', 'pow'];
const SYM: Record<string, string> = { add: '+', sub: '−', mul: '×', div: '÷', pow: 'xʸ', neg: '−' };

export class Tape {
  nodes: TNode[] = []; notes: Note[] = []; branches: { desc: string; taken: string; close: boolean }[] = [];
  private vars = new Map<string, number>();
  variable(name: string, val: number): number { const id = this.nodes.length; this.nodes.push({ id, op: 'var', label: name, args: [], val, part: [], kind: 'var', name }); this.vars.set(name, id); return id; }
  constant(v: number): number { const id = this.nodes.length; this.nodes.push({ id, op: 'const', label: String(+v.toPrecision(6)), args: [], val: v, part: [], kind: 'const' }); return id; }
  get varIds(): number[] { return [...this.vars.values()]; }
  unary(op: string, a: number): number {
    const u = UN[op]; if (!u) throw new ExprError(`Automatic differentiation has no rule for ${op}() here`, 0);
    const x = this.nodes[a].val, v = u[0](x), id = this.nodes.length;
    this.nodes.push({ id, op, label: op === 'neg' ? '−' : op, args: [a], val: v, part: [u[1](x, v)], kind: 'op' });
    const n = u[2]?.(x); if (n) this.notes.push({ node: id, msg: n });
    return id;
  }
  binary(op: string, a: number, b: number): number {
    const f = BI[op]; if (!f) throw new ExprError(`Automatic differentiation has no rule for ${op}() here`, 0);
    const x = this.nodes[a].val, y = this.nodes[b].val, v = f[0](x, y), id = this.nodes.length;
    this.nodes.push({ id, op, label: SYM[op] ?? op, args: [a, b], val: v, part: f[1](x, y, v), kind: 'op' });
    const n = f[2]?.(x, y); if (n) this.notes.push({ node: id, msg: n });
    return id;
  }
  /** Record that a program took one branch of an if. `margin` is how far the tested value was from the switch point. */
  branch(desc: string, taken: string, margin: number) { this.branches.push({ desc, taken, close: Math.abs(margin) < 1e-9 }); }
  val(id: number) { return this.nodes[id].val; }
}

export class ADError extends Error {}
export type Built = { tape: Tape; names: string[]; out: number };

/** Build the tape for a formula at a point. `names` fixes the variable order (defaults to order of first use). */
export function fromExpr(src: string, values: Record<string, number>, names?: string[]): Built {
  const tree = parse(src), vs = names ?? variables(tree);
  if (!vs.length) throw new ADError('Use at least one variable, such as x, so there is something to differentiate.');
  if (vs.length > 6) throw new ADError('This tool handles up to 6 variables.');
  const tape = new Tape(), ids = new Map<string, number>();
  vs.forEach((n) => ids.set(n, tape.variable(n, Number.isFinite(values[n]) ? values[n] : 0)));
  const go = (n: Node): number => {
    switch (n.t) {
      case 'num': return tape.constant(n.v);
      case 'var': { const i = ids.get(n.name); if (i === undefined) throw new ADError(`No value for ${n.name}`); return i; }
      case 'neg': return tape.unary('neg', go(n.a));
      case 'bin': { const a = go(n.a), b = go(n.b); return tape.binary({ '+': 'add', '-': 'sub', '*': 'mul', '/': 'div', '^': 'pow' }[n.op], a, b); }
      case 'fn': { const a = n.args.map(go); return a.length === 1 ? tape.unary(n.name, a[0]) : tape.binary(n.name, a[0], a[1]); }
    }
  };
  const out = go(tree);
  return { tape, names: vs, out };
}
/** Value of a formula (no tape). */
export function valueOf(src: string, values: Record<string, number>, names?: string[]): number { const b = fromExpr(src, values, names); return b.tape.val(b.out); }

/** Forward mode: dual numbers. Returns each node's derivative with respect to variable `seed` (a variable node id). */
export function forwardMode(tape: Tape, seed: number): { tan: number[]; active: boolean[] } {
  const tan = new Array(tape.nodes.length).fill(0), active = new Array(tape.nodes.length).fill(false);
  for (const n of tape.nodes) {
    if (n.kind === 'var') { if (n.id === seed) { tan[n.id] = 1; active[n.id] = true; } continue; }
    if (n.kind === 'const') continue;
    let s = 0, act = false;
    n.args.forEach((a, i) => { if (active[a]) { s += n.part[i] * tan[a]; act = true; } });
    tan[n.id] = s; active[n.id] = act;
  }
  return { tan, active };
}
/** Reverse mode: one backward sweep from `out` fills the adjoint (d out / d node) of every node. `order` lists the nodes in the order they were processed. */
export function reverseMode(tape: Tape, out: number): { adj: number[]; order: number[] } {
  const adj = new Array(tape.nodes.length).fill(0), order: number[] = []; adj[out] = 1;
  for (let i = out; i >= 0; i--) {
    const n = tape.nodes[i]; if (n.kind !== 'op') continue; order.push(i);
    n.args.forEach((a, k) => { if (tape.nodes[a].kind !== 'const') adj[a] += n.part[k] * adj[i]; });
  }
  return { adj, order };
}
/** Number of multiply-adds one sweep through the graph costs (one per input of each operation). */
export const sweepCost = (tape: Tape) => tape.nodes.reduce((s, n) => s + (n.kind === 'op' ? n.args.length : 0), 0);
export const opCount = (tape: Tape) => tape.nodes.filter((n) => n.kind === 'op').length;

/** Gradient by n forward passes. */
export function gradForward(tape: Tape): number[] { return tape.varIds.map((v) => forwardMode(tape, v).tan[tape.nodes.length - 1]); }

// ---------------- symbolic differentiation ----------------
const num = (v: number): Node => ({ t: 'num', v });
const isNum = (n: Node, v?: number): n is { t: 'num'; v: number } => n.t === 'num' && (v === undefined || n.v === v);
const add = (a: Node, b: Node): Node => (isNum(a, 0) ? b : isNum(b, 0) ? a : isNum(a) && isNum(b) ? num(a.v + b.v) : { t: 'bin', op: '+', a, b });
const sub = (a: Node, b: Node): Node => (isNum(b, 0) ? a : isNum(a, 0) ? neg(b) : { t: 'bin', op: '-', a, b });
const neg = (a: Node): Node => (isNum(a) ? num(-a.v) : a.t === 'neg' ? a.a : { t: 'neg', a });
const mul = (a: Node, b: Node): Node => (isNum(a, 0) || isNum(b, 0) ? num(0) : isNum(a, 1) ? b : isNum(b, 1) ? a : isNum(a) && isNum(b) ? num(a.v * b.v) : { t: 'bin', op: '*', a, b });
const div = (a: Node, b: Node): Node => (isNum(a, 0) ? num(0) : isNum(b, 1) ? a : { t: 'bin', op: '/', a, b });
const pw = (a: Node, b: Node): Node => (isNum(b, 1) ? a : isNum(b, 0) ? num(1) : { t: 'bin', op: '^', a, b });
const fn = (name: string, ...args: Node[]): Node => ({ t: 'fn', name, args });
/** d/dx of a formula tree, simplified a little (0 and 1 factors removed). */
export function diffNode(n: Node, x: string): Node {
  switch (n.t) {
    case 'num': return num(0);
    case 'var': return num(n.name === x ? 1 : 0);
    case 'neg': return neg(diffNode(n.a, x));
    case 'bin': {
      const { a, b } = n, da = diffNode(a, x), db = diffNode(b, x);
      switch (n.op) {
        case '+': return add(da, db);
        case '-': return sub(da, db);
        case '*': return add(mul(da, b), mul(a, db));
        case '/': return div(sub(mul(da, b), mul(a, db)), pw(b, num(2)));
        case '^':
          if (isNum(b)) return mul(mul(b, pw(a, num(b.v - 1))), da);
          return mul(n, add(mul(db, fn('ln', a)), div(mul(b, da), a)));
      }
      break;
    }
    case 'fn': {
      const [a, b] = n.args, da = diffNode(a, x);
      const chain = (d: Node) => mul(d, da);
      switch (n.name) {
        case 'sin': return chain(fn('cos', a));
        case 'cos': return chain(neg(fn('sin', a)));
        case 'tan': return chain(div(num(1), pw(fn('cos', a), num(2))));
        case 'asin': return chain(div(num(1), fn('sqrt', sub(num(1), pw(a, num(2))))));
        case 'acos': return chain(neg(div(num(1), fn('sqrt', sub(num(1), pw(a, num(2)))))));
        case 'atan': return chain(div(num(1), add(num(1), pw(a, num(2)))));
        case 'sinh': return chain(fn('cosh', a));
        case 'cosh': return chain(fn('sinh', a));
        case 'tanh': return chain(sub(num(1), pw(n, num(2))));
        case 'exp': return chain(n);
        case 'ln': return chain(div(num(1), a));
        case 'log': case 'log10': return chain(div(num(1), mul(a, num(Math.LN10))));
        case 'log2': return chain(div(num(1), mul(a, num(Math.LN2))));
        case 'sqrt': return chain(div(num(0.5), n));
        case 'cbrt': return chain(div(num(1 / 3), pw(n, num(2))));
        case 'abs': return chain(fn('sign', a));
        case 'floor': case 'ceil': case 'round': case 'sign': return num(0);
        case 'pow': return diffNode({ t: 'bin', op: '^', a, b }, x);
        case 'hypot': return div(add(mul(a, da), mul(b, diffNode(b, x))), n);
        case 'atan2': { const db = diffNode(b, x), s = add(pw(a, num(2)), pw(b, num(2))); return div(sub(mul(b, da), mul(a, db)), s); }
        default: throw new ADError(`The symbolic rule for ${n.name}() is not written here.`);
      }
    }
  }
  throw new ADError('Cannot differentiate this form.');
}
export const treeSize = (n: Node): number => (n.t === 'num' || n.t === 'var' ? 1 : n.t === 'neg' ? 1 + treeSize(n.a) : n.t === 'bin' ? 1 + treeSize(n.a) + treeSize(n.b) : 1 + n.args.reduce((s, a) => s + treeSize(a), 0));
const PREC: Record<string, number> = { '+': 1, '-': 1, '*': 2, '/': 2, '^': 4 };
/** Print a tree as text. */
export function show(n: Node, parent = 0): string {
  switch (n.t) {
    case 'num': return n.v < 0 ? `(${+n.v.toPrecision(6)})` : String(+n.v.toPrecision(6));
    case 'var': return n.name;
    case 'neg': { const s = `-${show(n.a, 3)}`; return parent > 1 ? `(${s})` : s; }
    case 'fn': return `${n.name}(${n.args.map((a) => show(a)).join(', ')})`;
    case 'bin': { const p = PREC[n.op], s = `${show(n.a, n.op === '^' ? 5 : p)}${n.op === '^' ? '^' : ` ${n.op} `}${show(n.b, n.op === '^' ? 3 : p + (n.op === '-' || n.op === '/' ? 1 : 0))}`; return p < parent ? `(${s})` : s; }
  }
}
/** Evaluate a tree at a point. */
export function evalTree(n: Node, v: Record<string, number>): number {
  switch (n.t) {
    case 'num': return n.v;
    case 'var': return v[n.name];
    case 'neg': return -evalTree(n.a, v);
    case 'bin': { const a = evalTree(n.a, v), b = evalTree(n.b, v); return n.op === '+' ? a + b : n.op === '-' ? a - b : n.op === '*' ? a * b : n.op === '/' ? a / b : Math.pow(a, b); }
    case 'fn': { const a = n.args.map((x) => evalTree(x, v)); const t = new Tape(); const i = a.map((x) => t.constant(x)); return t.nodes[i.length === 1 ? t.unary(n.name, i[0]) : t.binary(n.name, i[0], i[1])].val; }
  }
}
/** Symbolic partial derivative as text and a value at a point; null if some rule is missing. */
export function symbolic(src: string, x: string, point: Record<string, number>): { text: string; size: number; value: number; originalSize: number } | null {
  try { const t = parse(src), d = diffNode(t, x); return { text: show(d), size: treeSize(d), value: evalTree(d, point), originalSize: treeSize(t) }; } catch (e) { if (e instanceof ADError || e instanceof ExprError) return null; throw e; }
}

// ---------------- finite differences ----------------
export type Fn = (v: number[]) => number;
export function fdForward(f: Fn, x: number[], i: number, h: number): number { const y = x.slice(); y[i] += h; return (f(y) - f(x)) / h; }
export function fdCentral(f: Fn, x: number[], i: number, h: number): number { const a = x.slice(), b = x.slice(); a[i] += h; b[i] -= h; return (f(a) - f(b)) / (2 * h); }
/** The step size that balances truncation and rounding error: about sqrt(eps) for forward and eps^(1/3) for central differences. */
export const bestH = { forward: Math.sqrt(2.220446049250313e-16), central: Math.cbrt(2.220446049250313e-16) };
export function errorCurve(f: Fn, x: number[], i: number, exact: number, lo = -16, hi = 0, n = 129) {
  const hs: number[] = [], ef: number[] = [], ec: number[] = [];
  for (let k = 0; k < n; k++) { const h = Math.pow(10, lo + ((hi - lo) * k) / (n - 1)); hs.push(h); ef.push(Math.abs(fdForward(f, x, i, h) - exact)); ec.push(Math.abs(fdCentral(f, x, i, h) - exact)); }
  return { hs, ef, ec };
}
/** Correct decimal digits of an estimate against the exact value, 0 to 16. */
export function digits(est: number, exact: number): number { if (!Number.isFinite(est) || !Number.isFinite(exact)) return 0; const e = Math.abs(est - exact); if (e === 0) return 16; const s = Math.max(Math.abs(exact), 1e-300); return Math.max(0, Math.min(16, -Math.log10(e / s))); }

// ---------------- programs: code with loops and branches, recorded on the tape ----------------
export type Program = { id: string; name: string; code: string; names: string[]; defaults: number[]; run: (T: Tape, v: number[]) => number };
export const PROGRAMS: Program[] = [
  { id: 'newton', name: "Newton's square root (a loop)", names: ['x'], defaults: [2],
    code: 'y = 1\nrepeat 6 times:\n    y = 0.5 * (y + x / y)\nreturn y', run: (T, [x]) => { let y = T.constant(1); const half = T.constant(0.5); for (let k = 0; k < 6; k++) y = T.binary('mul', half, T.binary('add', y, T.binary('div', x, y))); return y; } },
  { id: 'branch', name: 'A function with an if', names: ['x'], defaults: [1.5],
    code: 'if x > 0:\n    return x * x\nelse:\n    return -x', run: (T, [x]) => { const taken = T.val(x) > 0; T.branch('x > 0', taken ? 'then: x*x' : 'else: -x', T.val(x)); return taken ? T.binary('mul', x, x) : T.unary('neg', x); } },
  { id: 'relu', name: 'ReLU: if x > 0 then x else 0', names: ['x'], defaults: [0],
    code: 'if x > 0:\n    return x\nelse:\n    return 0', run: (T, [x]) => { const taken = T.val(x) > 0; T.branch('x > 0', taken ? 'then: x' : 'else: 0', T.val(x)); return taken ? x : T.binary('mul', x, T.constant(0)); } },
  { id: 'net', name: 'A tiny neural network (backpropagation)', names: ['w11', 'w12', 'w21', 'w22', 'b1', 'b2', 'v1', 'v2', 'c'], defaults: [0.3, -0.2, 0.5, 0.4, 0.1, -0.1, 0.6, -0.4, 0],
    code: 'x1 = 0.5, x2 = -1, target = 0.8\nh1 = tanh(w11*x1 + w12*x2 + b1)\nh2 = tanh(w21*x1 + w22*x2 + b2)\ny  = v1*h1 + v2*h2 + c\nloss = (y - target)^2', run: (T, w) => netLoss(T, w) },
];
export const NET = { x1: 0.5, x2: -1, target: 0.8 };
function netLoss(T: Tape, w: number[]): number {
  const [w11, w12, w21, w22, b1, b2, v1, v2, c] = w, x1 = T.constant(NET.x1), x2 = T.constant(NET.x2), t = T.constant(NET.target);
  const lin = (a: number, b: number, bias: number) => T.binary('add', T.binary('add', T.binary('mul', a, x1), T.binary('mul', b, x2)), bias);
  const h1 = T.unary('tanh', lin(w11, w12, b1)), h2 = T.unary('tanh', lin(w21, w22, b2));
  const y = T.binary('add', T.binary('add', T.binary('mul', v1, h1), T.binary('mul', v2, h2)), c);
  const d = T.binary('sub', y, t); return T.binary('pow', d, T.constant(2));
}
export function fromProgram(p: Program, values: number[]): Built {
  const tape = new Tape(), ids = p.names.map((n, i) => tape.variable(n, Number.isFinite(values[i]) ? values[i] : p.defaults[i]));
  const out = p.run(tape, ids); return { tape, names: p.names, out };
}
/** The loss of the net as a plain function of its 9 weights. */
export const netFn: Fn = (w) => { const T = new Tape(), ids = w.map((x, i) => T.variable('w' + i, x)); return T.val(netLoss(T, ids)); };
/** Gradient descent on the net with reverse-mode gradients. */
export function trainNet(w0: number[], lr: number, steps: number) {
  const w = w0.slice(), loss: number[] = [];
  for (let s = 0; s <= steps; s++) {
    const T = new Tape(), ids = w.map((x, i) => T.variable('w' + i, x)), out = netLoss(T, ids); loss.push(T.val(out));
    if (s === steps) break;
    const { adj } = reverseMode(T, out); ids.forEach((id, i) => { w[i] -= lr * adj[id]; });
  }
  return { w, loss };
}
