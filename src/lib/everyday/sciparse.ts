// A small expression parser for the scientific calculator. No eval and no new Function.
export class CalcError extends Error {}
type Tok = { t: 'num' | 'id' | 'op'; v: string; n?: number };
export const CONSTS: Record<string, number> = {
  pi: Math.PI, e: Math.E, phi: (1 + Math.sqrt(5)) / 2, c: 299792458, g: 9.80665, h: 6.62607015e-34, kB: 1.380649e-23,
  NA: 6.02214076e23, qe: 1.602176634e-19, G: 6.6743e-11, R: 8.314462618,
};
const ALIAS: Record<string, string> = { 'π': 'pi', 'φ': 'phi', arcsin: 'asin', arccos: 'acos', arctan: 'atan', sqrt: 'sqrt', npr: 'nPr', ncr: 'nCr', NPR: 'nPr', NCR: 'nCr', Pi: 'pi', PI: 'pi' };
const FUNCS = new Set(['sin', 'cos', 'tan', 'asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'ln', 'log', 'log2', 'sqrt', 'cbrt', 'abs', 'exp', 'fact', 'nPr', 'nCr']);

function lex(s: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  s = s.replace(/[−–—]/g, '-').replace(/[×·]/g, '*').replace(/÷/g, '/');
  while (i < s.length) {
    const ch = s[i];
    if (/\s/.test(ch)) { i++; continue; }
    const m = /^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/.exec(s.slice(i));
    if (m) { out.push({ t: 'num', v: m[0], n: Number(m[0]) }); i += m[0].length; continue; }
    if (ch === 'π' || ch === 'φ') { out.push({ t: 'id', v: ch }); i++; continue; }
    const w = /^[A-Za-z][A-Za-z0-9]*/.exec(s.slice(i));
    if (w) {
      // split a word like "pisin" no further: only known names are accepted, trying the longest first
      let word = w[0];
      const known = (x: string) => FUNCS.has(ALIAS[x] || x) || (ALIAS[x] || x) in CONSTS || x === 'ans' || x === 'Ans';
      if (/^\d/.test(word)) word = word.replace(/\d.*/, '');
      let j = word.length;
      while (j > 0 && !known(word.slice(0, j))) j--;
      if (j === 0) throw new CalcError(`I do not know "${w[0]}".`);
      out.push({ t: 'id', v: word.slice(0, j) }); i += j; continue;
    }
    if ('+-*/^!%(),√'.includes(ch)) { out.push({ t: 'op', v: ch }); i++; continue; }
    throw new CalcError(`I do not understand "${ch}".`);
  }
  return out;
}
const fact = (x: number) => {
  if (!Number.isFinite(x) || x < 0 || Math.abs(x - Math.round(x)) > 1e-12) throw new CalcError('Factorial needs a whole number, 0 or more.');
  if (x > 170) throw new CalcError('That factorial is too large (170! is the biggest).');
  let r = 1; for (let k = 2; k <= Math.round(x); k++) r *= k; return r;
};
const whole = (x: number, name: string) => { if (!Number.isInteger(x) || x < 0) throw new CalcError(`${name} needs whole numbers, 0 or more.`); return x; };
const nCr = (n: number, r: number) => { whole(n, 'nCr'); whole(r, 'nCr'); if (r > n) throw new CalcError('nCr needs r no bigger than n.'); r = Math.min(r, n - r); let v = 1; for (let k = 1; k <= r; k++) v = (v * (n - r + k)) / k; return Math.round(v); };
const nPr = (n: number, r: number) => { whole(n, 'nPr'); whole(r, 'nPr'); if (r > n) throw new CalcError('nPr needs r no bigger than n.'); let v = 1; for (let k = 0; k < r; k++) v *= n - k; return v; };

export function evaluate(src: string, opt: { deg: boolean; ans?: number }): number {
  const toks = lex(src); let p = 0;
  if (!toks.length) throw new CalcError('');
  const peek = () => toks[p];
  const isOp = (v: string) => toks[p]?.t === 'op' && toks[p].v === v;
  const rad = (x: number) => (opt.deg ? (x * Math.PI) / 180 : x);
  const ang = (x: number) => (opt.deg ? (x * 180) / Math.PI : x);
  const exact = (x: number, f: (a: number) => number, f90: (k: number) => number) => {
    if (opt.deg) { const k = x / 90; if (Number.isInteger(k) && Math.abs(k) < 1e9) return f90(((k % 4) + 4) % 4); }
    return f(rad(x));
  };
  const call = (name: string, a: number[]): number => {
    const one = () => { if (a.length !== 1) throw new CalcError(`${name} needs one number.`); return a[0]; };
    let r: number;
    switch (name) {
      case 'sin': r = exact(one(), Math.sin, (k) => [0, 1, 0, -1][k]); break;
      case 'cos': r = exact(one(), Math.cos, (k) => [1, 0, -1, 0][k]); break;
      case 'tan': { const x = one(); if (opt.deg && Number.isInteger(x / 90) && Math.abs(x / 90) % 2 === 1) throw new CalcError('tan is undefined here.'); r = exact(x, Math.tan, () => 0); if (Math.abs(r) > 1e15) throw new CalcError('tan is undefined here.'); break; }
      case 'asin': { const x = one(); if (x < -1 || x > 1) throw new CalcError('asin needs a number from -1 to 1.'); r = ang(Math.asin(x)); break; }
      case 'acos': { const x = one(); if (x < -1 || x > 1) throw new CalcError('acos needs a number from -1 to 1.'); r = ang(Math.acos(x)); break; }
      case 'atan': r = ang(Math.atan(one())); break;
      case 'sinh': r = Math.sinh(one()); break;
      case 'cosh': r = Math.cosh(one()); break;
      case 'tanh': r = Math.tanh(one()); break;
      case 'ln': { const x = one(); if (x <= 0) throw new CalcError('ln needs a number more than 0.'); r = Math.log(x); break; }
      case 'log': { const x = one(); if (x <= 0) throw new CalcError('log needs a number more than 0.'); r = Math.log10(x); break; }
      case 'log2': { const x = one(); if (x <= 0) throw new CalcError('log2 needs a number more than 0.'); r = Math.log2(x); break; }
      case 'sqrt': { const x = one(); if (x < 0) throw new CalcError('No real square root of a negative number.'); r = Math.sqrt(x); break; }
      case 'cbrt': r = Math.cbrt(one()); break;
      case 'abs': r = Math.abs(one()); break;
      case 'exp': r = Math.exp(one()); break;
      case 'fact': r = fact(one()); break;
      case 'nPr': if (a.length !== 2) throw new CalcError('nPr needs two numbers: nPr(n, r).'); r = nPr(a[0], a[1]); break;
      case 'nCr': if (a.length !== 2) throw new CalcError('nCr needs two numbers: nCr(n, r).'); r = nCr(a[0], a[1]); break;
      default: throw new CalcError(`Unknown function ${name}.`);
    }
    return r;
  };
  const startsPrimary = () => { const k = peek(); return !!k && (k.t === 'num' || k.t === 'id' || (k.t === 'op' && (k.v === '(' || k.v === '√'))); };
  function expr(): number {
    let v = term();
    while (isOp('+') || isOp('-')) { const o = toks[p++].v; const r = term(); v = o === '+' ? v + r : v - r; }
    return v;
  }
  function term(): number {
    let v = unary();
    for (;;) {
      if (isOp('*') || isOp('/')) {
        const o = toks[p++].v; const r = unary();
        if (o === '/') { if (r === 0) throw new CalcError('Cannot divide by zero.'); v /= r; } else v *= r;
      } else if (startsPrimary()) v *= power();
      else return v;
    }
  }
  function unary(): number {
    if (isOp('-')) { p++; return -unary(); }
    if (isOp('+')) { p++; return unary(); }
    return power();
  }
  function power(): number {
    const b = postfix();
    if (isOp('^')) { p++; const e = powArg(); const r = Math.pow(b, e); if (!Number.isFinite(r)) { if (b === 0 && e < 0) throw new CalcError('Cannot divide by zero.'); throw new CalcError('No real answer (or too big).'); } return r; }
    return b;
  }
  function powArg(): number { if (isOp('-')) { p++; return -powArg(); } if (isOp('+')) { p++; return powArg(); } return power(); }
  function postfix(): number {
    let v = primary();
    for (;;) { if (isOp('!')) { p++; v = fact(v); } else if (isOp('%')) { p++; v /= 100; } else return v; }
  }
  function primary(): number {
    const k = toks[p];
    if (!k) throw new CalcError('The expression ends too soon.');
    if (k.t === 'num') { p++; return k.n!; }
    if (k.t === 'op' && k.v === '(') { p++; const v = expr(); if (!isOp(')')) throw new CalcError('A bracket is not closed.'); p++; return v; }
    if (k.t === 'op' && k.v === '√') { p++; const x = postfix(); if (x < 0) throw new CalcError('No real square root of a negative number.'); return Math.sqrt(x); }
    if (k.t === 'id') {
      p++;
      const name = ALIAS[k.v] || k.v;
      if (name === 'ans' || name === 'Ans') { if (opt.ans === undefined) throw new CalcError('There is no previous answer yet.'); return opt.ans; }
      if (name in CONSTS && !(isOp('(') && FUNCS.has(name))) return CONSTS[name];
      if (FUNCS.has(name)) {
        if (!isOp('(')) throw new CalcError(`${k.v} needs brackets, like ${k.v}(30).`);
        p++; const args: number[] = [expr()];
        while (isOp(',')) { p++; args.push(expr()); }
        if (!isOp(')')) throw new CalcError('A bracket is not closed.'); p++;
        return call(name, args);
      }
    }
    throw new CalcError(k.t === 'op' ? `Unexpected "${k.v}".` : `Unexpected "${k.v}".`);
  }
  const v = expr();
  if (p < toks.length) throw new CalcError(toks[p].v === ')' ? 'There is a closing bracket with no opening one.' : `Unexpected "${toks[p].v}".`);
  if (!Number.isFinite(v)) throw new CalcError('No real answer (or too big).');
  return v;
}
export function show(x: number): string {
  if (Object.is(x, -0)) x = 0;
  const s = Number(x.toPrecision(12));
  if (s !== 0 && (Math.abs(s) >= 1e15 || Math.abs(s) < 1e-9)) return s.toExponential().replace('e+', '×10^').replace('e-', '×10^-');
  return String(s);
}
