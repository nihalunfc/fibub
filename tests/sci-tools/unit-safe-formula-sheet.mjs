// #T1273 Unit-safe formula sheet. The sheet reads units with the unit converter's reader, checks dimensions with
// the dimensional-analysis code (both already pinned in tests/sci.mjs) and solves numerically, so the checks here
// are closed forms and exact conversions, never a decimal copied from a run.
// The Manning pair comes from src/blog/discoveries/reservoir-metal-model-manning-exponent-fails-the-unit-check.md
// (Gede Adi et al. 2020, E3S Web of Conferences 148: 07009, CC BY 4.0).
import { solve, formulaVars, sheetVars, toSI, fromSI, EXAMPLE, toJson, fromJson } from '../../src/lib/sci/unit-safe-formula-sheet.ts';

const V = (value, unit) => ({ value: String(value), unit });

export default async (check, h) => {
  // Reading a formula
  check('formula sheet: names in order of appearance', formulaVars('v = d / t').names.join(',') === 'v,d,t');
  check('formula sheet: two equals signs refused', /one equals sign/.test((() => { try { formulaVars('a = b = c'); return ''; } catch (e) { return e.message; } })()));
  check('formula sheet: sheet variables across lines, no repeats', sheetVars(['v = d / t', 'E = m * v^2 / 2']).join(',') === 'v,d,t,E,m');

  // Units in and out
  h.near('formula sheet: km/h to SI is 1/3.6', toSI(1, 'km/h').si, 1 / 3.6, 1e-15);
  h.near('formula sheet: SI back to km/h round trips', fromSI(toSI(97.5, 'km/h').si, 'km/h'), 97.5, 1e-12);
  h.near('formula sheet: zero Celsius alone is absolute', toSI(0, 'degC').si, 273.15, 1e-12);

  // Solving, both sides
  {
    const r = solve('v = d / t', { v: V('', 'km/h'), d: V(150, 'km'), t: V(2.5, 'h') }, 'v');
    check('formula sheet: solves the left-hand side', r.ok && r.balanced === true);
    h.near('formula sheet: 150 km in 2.5 h is 60 km/h', r.value, 60, 1e-9);
    const s = solve('v = d / t', { v: V(60, 'km/h'), d: V(150, 'km'), t: V('', 'h') }, 't');
    check('formula sheet: solves a right-hand variable too', s.ok);
    h.near('formula sheet: and gets the time back', s.value, 2.5, 1e-7);
  }
  // A formula with no target, both sides given: it reports whether they agree
  {
    const r = solve('E = m * g * hh', { E: V(58.86, 'J'), m: V(2, 'kg'), g: V(9.81, 'm/s^2'), hh: V(3, 'm') });
    check('formula sheet: both sides given, equality reported', r.ok && /equal/.test(r.message));
  }
  // An unbalanced formula is refused and both sides named
  {
    const r = solve('p = F * A', { p: V('', 'Pa'), F: V(10, 'N'), A: V(2, 'm^2') }, 'p');
    check('formula sheet: force times area is not a pressure', r.ok === false && r.balanced === false && /do not have the same units/.test(r.message));
  }

  // The two Manning forms demand different units for n, and that is the whole finding.
  {
    const bad = solve('Q = (1/n) * A^(5/3) * B^(2/3) * S^(1/2)', { Q: V('', 'm^3/s'), n: V(0.04, '1'), A: V(7560, 'm^2'), B: V(756, 'm'), S: V(0.0001, '1') }, 'Q');
    check('formula sheet: the printed Manning form with a bare n is refused as m^4 against m^3/s',
      bad.ok === false && /m³ s⁻¹/.test(bad.message) && /m⁴/.test(bad.message));
    const asPrinted = solve('Q = (1/n) * A^(5/3) * B^(2/3) * S^(1/2)', { Q: V('', 'm^3/s'), n: V(0.04, 'm*s'), A: V(7560, 'm^2'), B: V(756, 'm'), S: V(0.0001, '1') }, 'Q');
    const hydraulic = solve('Q = (1/n) * A^(5/3) * B^(-2/3) * S^(1/2)', { Q: V('', 'm^3/s'), n: V(0.04, 's/m^(1/3)'), A: V(7560, 'm^2'), B: V(756, 'm'), S: V(0.0001, '1') }, 'Q');
    check('formula sheet: metre-seconds balance the printed form, s/m^(1/3) the hydraulic-radius form',
      asPrinted.ok && asPrinted.balanced === true && hydraulic.ok && hydraulic.balanced === true);
    h.rel('formula sheet: the two Manning forms differ by exactly B^(4/3)', asPrinted.value / hydraulic.value, 756 ** (4 / 3), 1e-12);
    h.rel('formula sheet: hydraulic-radius Manning, A/B = 10 m and S = 1e-4', hydraulic.value, 7560 * 10 ** (2 / 3) / 0.04 / 100, 1e-12);
  }
  // Manning velocity, and the slope recovered by inverting it: v goes as sqrt(S), so the ratio is exact.
  {
    const vars = (v, s) => ({ v: V(v, 'm/s'), n: V(0.04, 's/m^(1/3)'), R: V(10, 'm'), S: V(s, '1') });
    const f = 'v = (1/n) * R^(2/3) * S^(1/2)';
    const fast = solve(f, vars('', 0.0001), 'v');
    h.rel('formula sheet: Manning velocity at n 0.04, R 10 m, S 1e-4', fast.value, 10 ** (2 / 3) / 0.04 / 100, 1e-12);
    const back = solve(f, vars(fast.value / 10, ''), 'S');
    h.rel('formula sheet: inverting for the slope divides it by a hundred when the velocity falls tenfold', back.value, 0.0001 / 100, 1e-7);
  }
  // The paper's loading equation: g/m^3 times m^3/day in kg/day.
  {
    const r = solve('W = c * Q', { W: V('', 'kg/day'), c: V(0.01185, 'g/m^3'), Q: V(5356800, 'm^3/day') }, 'W');
    h.rel('formula sheet: cadmium load from concentration and flow', r.value, 0.01185 * 5356800 / 1000, 1e-12);
    check('formula sheet: and the loading equation balances in kg/s', r.balanced === true && /kg s⁻¹/.test(r.working.join(' ')));
  }
  // Volume over area is a length; volume over a flow rate is a time.
  {
    const d = solve('hh = Vol / Ar', { hh: V('', 'm'), Vol: V(75627650, 'm^3'), Ar: V(7562765, 'm^2') }, 'hh');
    h.near('formula sheet: segment 1 mean depth is exactly 10 m', d.value, 10, 1e-9);
    const t = solve('t = Vol / Q', { t: V('', 'day'), Vol: V(444209010, 'm^3'), Q: V(5356800, 'm^3/day') }, 't');
    h.rel('formula sheet: residence time is volume over flow, in days', t.value, 444209010 / 5356800, 1e-9);
  }
  // Saving and reopening a sheet
  {
    const back = fromJson(toJson(EXAMPLE));
    check('formula sheet: a saved sheet reopens unchanged', back.title === EXAMPLE.title && back.formulas.join('|') === EXAMPLE.formulas.join('|') && back.vars.d.value === EXAMPLE.vars.d.value);
    check('formula sheet: a file that is not a sheet is refused', /not a fibub formula sheet|not JSON/.test((() => { try { fromJson('{"a":1}'); return ''; } catch (e) { return e.message; } })()));
  }
};
