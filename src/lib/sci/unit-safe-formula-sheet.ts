// Unit-safe formula sheet: formulas written once (v = d / t), values entered with units, every value converted to SI,
// the dimensions of both sides checked, and any one variable solved for. Plain TypeScript, no DOM.
// Reuses the unit reader of the unit converter (eng-units) and the dimension checker (phdim).
import { parse as parseExpr, compile, variables } from './expr.ts';
import { parse as parseQty, siText, type Dim as EDim } from './eng-units.ts';
import { check as dimCheck, format as dimFormat, named, type Dim } from './phdim.ts';

export type VarIn = { value: string; unit: string };
export type Sheet = { title: string; formulas: string[]; vars: Record<string, VarIn> };

/** Names used in a formula, in order of appearance. Throws a plain Error for a formula it cannot read. */
export function formulaVars(f: string): { lhs: string; rhs: string; names: string[] } {
  const parts = f.split('=');
  if (parts.length !== 2 || !parts[0].trim() || !parts[1].trim()) throw new Error('Write one equals sign with a formula on each side, like v = d / t.');
  try {
    const names = [...new Set([...variables(parseExpr(parts[0])), ...variables(parseExpr(parts[1]))])];
    return { lhs: parts[0].trim(), rhs: parts[1].trim(), names };
  } catch (e) { throw new Error(`Could not read the formula: ${(e as Error).message}`); }
}
/** All variable names across the sheet, in order. */
export function sheetVars(formulas: string[]): string[] {
  const out: string[] = [];
  for (const f of formulas) { try { for (const n of formulaVars(f).names) if (!out.includes(n)) out.push(n); } catch { /* shown per formula */ } }
  return out;
}

type SI = { si: number; dim: Dim; unitText: string };
const swap = (d: EDim): Dim => [d[1], d[0], ...d.slice(2)]; // eng-units order m,kg,s...; phdim order kg,m,s...
const unitOf = (u: string) => (u.trim() === '' || u.trim() === '1' ? '1' : u.trim());
/** One value with its unit, in SI. Celsius and Fahrenheit written alone are absolute temperatures. */
export function toSI(value: number, unit: string): SI {
  const q = parseQty(unitOf(unit));
  const off = q.offsetUnit;
  const si = off ? (value + off.offset) * off.f : value * q.v;
  return { si, dim: swap(q.d), unitText: unitOf(unit) };
}
export function fromSI(si: number, unit: string): number {
  const q = parseQty(unitOf(unit)); const off = q.offsetUnit;
  return off ? si / off.f - off.offset : si / q.v;
}

export type Result = {
  ok: boolean; formula: string; target?: string; value?: number; unit?: string; si?: number; siUnit?: string; others?: number[];
  balanced?: boolean | null; message: string; working: string[];
};
const fmt = (x: number) => (x === 0 ? '0' : Math.abs(x) >= 1e6 || Math.abs(x) < 1e-4 ? x.toExponential(5).replace(/\.?0+e/, 'e') : String(+x.toPrecision(7)));

/** Roots of f on the real line, found by scanning for sign changes and bisecting. */
export function roots(f: (x: number) => number): number[] {
  const xs: number[] = [0];
  for (let e = -12; e <= 12; e += 0.25) { xs.push(10 ** e); xs.unshift(-(10 ** e)); }
  const out: number[] = [];
  let prev = xs[0], pv = f(prev);
  for (let i = 1; i < xs.length; i++) {
    const x = xs[i], v = f(x);
    if (pv === 0 && Number.isFinite(pv)) out.push(prev);
    else if (Number.isFinite(pv) && Number.isFinite(v) && pv * v < 0) {
      let a = prev, b = x, fa = pv;
      for (let k = 0; k < 200; k++) { const m = (a + b) / 2, fm = f(m); if (fm === 0) { a = b = m; break; } if (fa * fm < 0) b = m; else { a = m; fa = fm; } }
      out.push((a + b) / 2);
    }
    prev = x; pv = v;
  }
  if (Number.isFinite(pv) && pv === 0) out.push(prev);
  return [...new Set(out.map((r) => +r.toPrecision(12)))];
}

/** Solve one formula. `target` empty = the one variable left blank. */
export function solve(formula: string, vars: Record<string, VarIn>, target = ''): Result {
  const res = (message: string, extra: Partial<Result> = {}): Result => ({ ok: false, formula, message, working: [], ...extra });
  let fv;
  try { fv = formulaVars(formula); } catch (e) { return res((e as Error).message); }
  const blank = fv.names.filter((n) => !(vars[n]?.value ?? '').trim());
  const t = target || (blank.length === 1 ? blank[0] : '');
  if (blank.length > 1 && !t) return res(`Give values for all but one of ${fv.names.join(', ')}. Still empty: ${blank.join(', ')}.`);
  if (t && !fv.names.includes(t)) return res(`${t} is not in this formula.`);
  const missing = fv.names.filter((n) => n !== t && !(vars[n]?.value ?? '').trim());
  if (missing.length) return res(`Give a value for ${missing.join(', ')}.`);

  const working: string[] = [];
  const known: Record<string, SI> = {};
  for (const n of fv.names) {
    if (n === t) continue;
    const v = vars[n];
    const x = Number(v.value.trim().replace(/−/g, '-'));
    if (!Number.isFinite(x)) return res(`${n}: "${v.value}" is not a number.`);
    try { known[n] = toSI(x, v.unit); } catch (e) { return res(`${n}: ${(e as Error).message}`); }
    working.push(`${n} = ${v.value.trim()} ${unitOf(v.unit) === '1' ? '' : v.unit.trim()}`.trim() + (unitOf(v.unit) === '1' || Math.abs(known[n].si - x) < 1e-12 * Math.abs(x) ? '' : `  =  ${fmt(known[n].si)} in SI`));
  }
  // dimensions: declared for every known variable and the unit chosen for the target
  const declared: Record<string, Dim> = {};
  for (const n of Object.keys(known)) declared[n] = known[n].dim;
  let targetDim: Dim | null = null, targetUnit = t ? unitOf(vars[t]?.unit ?? '') : '';
  const lhsIsTarget = t !== '' && fv.lhs === t;
  if (t && (vars[t]?.unit ?? '').trim()) { try { targetDim = swap(parseQty(targetUnit).d); declared[t] = targetDim; } catch (e) { return res(`${t}: ${(e as Error).message}`); } }
  else if (t && lhsIsTarget) {
    const c = dimCheck(fv.rhs, declared, false);
    if (c.undeclared.length) return res(`Cannot work out the unit of ${t}: ${c.undeclared.join(', ')} has no unit.`);
    targetDim = c.sides[0].dim; declared[t] = targetDim; targetUnit = isNoneDim(targetDim) ? '1' : (named(targetDim) && named(targetDim) !== 'dimensionless' ? named(targetDim) : siText(swapBack(targetDim)));
  } else if (t) return res(`Choose a unit for ${t} (for example m/s), so the page can check the dimensions.`);
  let balanced: boolean | null = null;
  const c = dimCheck(`${fv.lhs} = ${fv.rhs}`, declared, false);
  if (c.problems.length) return res(`The units do not work: ${c.problems.map((p) => `${p.where}: ${p.msg}`).join('; ')}.`, { balanced: false, working });
  if (c.undeclared.length) return res(`No unit for ${c.undeclared.join(', ')}. Use 1 for a plain number.`, { working });
  balanced = c.balanced;
  if (balanced === false) return res(`The two sides do not have the same units: left is ${dimFormat(c.sides[0].dim)}, right is ${dimFormat(c.sides[1].dim)}. Check a unit or the formula.`, { balanced, working });
  working.push(`Units check: both sides are ${dimFormat(c.sides[0].dim)}${named(c.sides[0].dim) && named(c.sides[0].dim) !== 'dimensionless' ? ` (${named(c.sides[0].dim)})` : ''}. ✓`);

  const names = fv.names.filter((n) => n !== t), L = parseExpr(fv.lhs), R = parseExpr(fv.rhs);
  const all = fv.names;
  const fl = compile(L, all), fr = compile(R, all);
  const vals = (x: number) => all.map((n) => (n === t ? x : known[n]?.si ?? NaN));
  if (!t) {
    const l = fl(vals(0)), r = fr(vals(0));
    const ok = Math.abs(l - r) <= 1e-9 * Math.max(Math.abs(l), Math.abs(r), 1e-300);
    working.push(`Left side = ${fmt(l)}, right side = ${fmt(r)} (SI)`);
    return { ok: true, formula, balanced, message: ok ? 'Both sides are equal with these values.' : `The sides differ: ${fmt(l)} against ${fmt(r)} (SI units).`, working };
  }
  let answers: number[];
  if (lhsIsTarget && !variables(R).includes(t)) answers = [fr(vals(0))];
  else answers = roots((x) => fl(vals(x)) - fr(vals(x)));
  answers = answers.filter(Number.isFinite);
  if (!answers.length) return res(`No real value of ${t} makes the two sides equal with these numbers (check for a zero where the formula divides).`, { balanced, working });
  // prefer a positive answer first
  answers.sort((a, b) => (b > 0 ? 1 : 0) - (a > 0 ? 1 : 0) || Math.abs(a) - Math.abs(b));
  const si = answers[0];
  let value = si, shown = targetUnit;
  try { value = fromSI(si, targetUnit); } catch { shown = ''; }
  working.push(`Solved ${fv.lhs} = ${fv.rhs} for ${t} in SI base units: ${t} = ${fmt(si)} ${siText(swapBack(targetDim!))}`.trim());
  if (shown && shown !== '1' && Math.abs(value - si) > 1e-12 * Math.abs(si)) working.push(`Converted to ${shown}: ${fmt(value)}`);
  void names;
  return { ok: true, formula, target: t, value, unit: shown === '1' ? '' : shown, si, siUnit: siText(swapBack(targetDim!)), others: answers.slice(1).map((a) => { try { return fromSI(a, targetUnit); } catch { return a; } }), balanced,
    message: `${t} = ${fmt(value)}${shown && shown !== '1' ? ' ' + shown : ''}`, working };
}
const isNoneDim = (d: Dim) => d.every((x) => Math.abs(x) < 1e-9);
const swapBack = (d: Dim): EDim => [d[1], d[0], ...d.slice(2)];

export const EXAMPLE: Sheet = {
  title: 'Speed, distance and time',
  formulas: ['v = d / t', 'E = m * g * h'],
  vars: { v: { value: '', unit: 'km/h' }, d: { value: '150', unit: 'km' }, t: { value: '2.5', unit: 'h' }, E: { value: '', unit: 'J' }, m: { value: '2', unit: 'kg' }, g: { value: '9.81', unit: 'm/s^2' }, h: { value: '3', unit: 'm' } },
};

export const FORMAT = 'fibub-formula-sheet';
export const toJson = (s: Sheet) => JSON.stringify({ format: FORMAT, version: 1, ...s }, null, 2);
export function fromJson(text: string): Sheet {
  let o: any; try { o = JSON.parse(text); } catch { throw new Error('That file is not a saved sheet (it is not JSON).'); }
  if (o?.format !== FORMAT || !Array.isArray(o.formulas) || typeof o.vars !== 'object') throw new Error('That file is not a fibub formula sheet.');
  const vars: Record<string, VarIn> = {};
  for (const [k, v] of Object.entries(o.vars as Record<string, any>)) vars[k] = { value: String(v?.value ?? ''), unit: String(v?.unit ?? '') };
  return { title: String(o.title ?? 'Formula sheet'), formulas: o.formulas.map(String).slice(0, 50), vars };
}
