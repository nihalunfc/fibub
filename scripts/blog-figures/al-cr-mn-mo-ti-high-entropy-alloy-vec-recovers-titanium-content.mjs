// Figures and numbers for src/blog/discoveries/al-cr-mn-mo-ti-high-entropy-alloy-vec-recovers-titanium-content.md,
// made with the data behind the Interactive periodic table (src/lib/sci/ptable.ts: configuration, nobleGas, coreOf,
// PAULING) plus the standard high-entropy-alloy design formulas.
// Run: node scripts/blog-figures/al-cr-mn-mo-ti-high-entropy-alloy-vec-recovers-titanium-content.mjs
import fs from 'node:fs';
import * as P from '../../src/lib/sci/ptable.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/al-cr-mn-mo-ti-high-entropy-alloy-vec-recovers-titanium-content.md', import.meta.url);
const R = 8.314462618;

// --- Printed in the paper (Ben, Phahlane, Ukpong and Olubambi 2024, MATEC Web Conf. 406, 06003, CC BY 4.0) ---
// Table 2: Al at.% (the balance is titanium), melting point, mixing entropy, mixing enthalpy, VEC, Omega, delta.
const T2 = [
  { x: 6, Tm: 2091.15, S: 10.907, H: -11.5876, VEC: 4.89, Om: 1.968, d: 6.058 },
  { x: 7, Tm: 2081.03, S: 11.074, H: -12.5185, VEC: 4.88, Om: 1.840, d: 6.037 },
  { x: 8, Tm: 2070.90, S: 11.228, H: -13.417, VEC: 4.87, Om: 1.733, d: 6.012 },
  { x: 9, Tm: 2060.76, S: 11.369, H: -14.2832, VEC: 4.86, Om: 1.640, d: 5.990 },
  { x: 10, Tm: 2050.65, S: 11.499, H: -15.1169, VEC: 4.85, Om: 1.559, d: 5.973 },
  { x: 11, Tm: 2040.53, S: 11.620, H: -15.9183, VEC: 4.84, Om: 1.489, d: 5.952 },
  { x: 12, Tm: 2030.40, S: 11.730, H: -16.6873, VEC: 4.83, Om: 1.427, d: 5.930 },
  { x: 13, Tm: 2020.28, S: 11.832, H: -17.4239, VEC: 4.82, Om: 1.371, d: 5.901 },
  { x: 14, Tm: 2010.15, S: 11.925, H: -18.1281, VEC: 4.81, Om: 1.322, d: 5.888 },
];
// Table 3: the nominal compositions as printed, with density and Young's modulus.
const T3 = [
  { x: 6, Ti: 48, rho: 6.23, E: 192.54 }, { x: 7, Ti: 48, rho: 6.21, E: 192.08 },
  { x: 8, Ti: 47, rho: 6.19, E: 191.62 }, { x: 9, Ti: 46, rho: 6.17, E: 191.16 },
  { x: 10, Ti: 45, rho: 6.15, E: 190.70 }, { x: 11, Ti: 44, rho: 6.14, E: 190.24 },
  { x: 12, Ti: 43, rho: 6.12, E: 189.78 }, { x: 13, Ti: 42, rho: 6.10, E: 189.32 },
  { x: 14, Ti: 41, rho: 6.08, E: 188.86 },
];
// The paper's own Table 1 atomic radii (pm).
const RADIUS = { Al: 143, Cr: 128, Mn: 126, Mo: 140, Ti: 146 };
// Goldschmidt metallic radii (pm) for comparison; general reference values, not from the paper.
const GOLD = { Al: 143, Cr: 125, Mn: 137, Mo: 136, Ti: 147 };
// Reference densities (g/cm3) and Young's moduli (GPa): standard handbook values, not from the paper.
const RHO = { Al: 2.70, Cr: 7.19, Mn: 7.21, Mo: 10.22, Ti: 4.506 };
const RHO_OLD_TI = 4.54; // the older titanium figure many tables still print
const YOUNG = { Al: 70, Cr: 279, Mn: 198, Mo: 329, Ti: 116 };

// --- The periodic table's own electron counts ---
// The valence electron count of an element is the number of electrons outside its noble-gas core: exactly the
// superscripts the tool prints in the noble-gas notation.
const EL = ['Al', 'Cr', 'Mn', 'Mo', 'Ti'];
const info = Object.fromEntries(EL.map((s) => [s, P.findElement(s)]));
const VEC1 = Object.fromEntries(EL.map((s) => [s, info[s].z - P.coreOf(info[s].z)]));
const WEIGHT = Object.fromEntries(EL.map((s) => [s, info[s].weight]));
const EN = Object.fromEntries(EL.map((s) => [s, info[s].en]));

// --- Composition helpers ---
const comp = (x, ti) => ({ Al: x, Cr: 20, Mn: 5, Mo: 20, Ti: ti });
const frac = (c) => { const t = EL.reduce((s, k) => s + c[k], 0); return Object.fromEntries(EL.map((k) => [k, c[k] / t])); };
const mix = (c, v) => { const f = frac(c); return EL.reduce((s, k) => s + f[k] * v[k], 0); };
const entropy = (c) => { const f = frac(c); return -R * EL.reduce((s, k) => s + (f[k] > 0 ? f[k] * Math.log(f[k]) : 0), 0); };
const delta = (c, r) => { const f = frac(c), rb = mix(c, r); return 100 * Math.sqrt(EL.reduce((s, k) => s + f[k] * (1 - r[k] / rb) ** 2, 0)); };
const rhoMass = (c, rho) => { const f = frac(c), m = mix(c, WEIGHT); return m / EL.reduce((s, k) => s + (f[k] * WEIGHT[k]) / rho[k], 0); };
const enDiff = (c) => { const f = frac(c), xb = mix(c, EN); return Math.sqrt(EL.reduce((s, k) => s + f[k] * (EN[k] - xb) ** 2, 0)); };

const rows = T2.map((r, i) => {
  const t3 = T3[i], good = comp(r.x, 55 - r.x), printed = comp(r.x, t3.Ti);
  const rhoOld = { ...RHO, Ti: RHO_OLD_TI };
  return {
    ...r, Ti: 55 - r.x, TiPrinted: t3.Ti, sum: EL.reduce((s, k) => s + printed[k], 0),
    rhoP: t3.rho, EP: t3.E,
    vec: mix(good, VEC1), vecPrinted: mix(printed, VEC1),
    S: r.S, Scalc: entropy(good),
    Om: r.Om, Omcalc: (r.Tm * r.S) / 1000 / Math.abs(r.H),
    dPaper: delta(good, RADIUS), dGold: delta(good, GOLD),
    rhoLin: mix(good, RHO), rhoLinOld: mix(good, rhoOld), rhoCorrect: rhoMass(good, RHO),
    E: mix(good, YOUNG), EPrinted: mix(printed, YOUNG),
    dX: enDiff(good),
  };
});

// Straight-line fit of the printed melting point against Al content.
const fit = (xs, ys) => { const n = xs.length, sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0), sxx = xs.reduce((a, b) => a + b * b, 0), sxy = xs.reduce((s, v, i) => s + v * ys[i], 0); const m = (n * sxy - sx * sy) / (n * sxx - sx * sx); return { m, b: (sy - m * sx) / n }; };
const tmFit = fit(rows.map((r) => r.x), rows.map((r) => r.Tm));
const tmResid = Math.max(...rows.map((r) => Math.abs(r.Tm - (tmFit.m * r.x + tmFit.b))));
const rhoFit = fit(rows.map((r) => r.x), rows.map((r) => r.rhoP));

// --- Figure 1: the VEC column against the electron counts ---
const xs = rows.map((r) => r.x);
const line = []; for (let x = 5.5; x <= 14.5; x += 0.1) line.push(x);
const fig1 = chart({
  title: 'The paper’s VEC column against the periodic table’s electron counts',
  xLabel: 'Aluminium content (at. %)', yLabel: 'Valence electron concentration',
  xDomain: [5.5, 14.5], yDomain: [4.795, 4.905], xTicks: xs,
  yFmt: (v) => v.toFixed(2),
  series: [
    { name: 'Al + 20Cr + 5Mn + 20Mo + (55−x)Ti', x: line, y: line.map((x) => mix(comp(x, 55 - x), VEC1)), kind: 'line' },
    { name: 'printed (Table 2)', x: xs, y: rows.map((r) => r.VEC), kind: 'dots', size: 4, colour: 'var(--ink)' },
    { name: 'Table 3’s Al6 row as printed (99 at. %)', x: [6], y: [rows[0].vecPrinted], kind: 'dots', size: 5, colour: 'var(--muted)' },
  ],
  desc: 'Every printed valence electron concentration lies exactly on the straight line (495 minus the aluminium at. per cent) over 100, which the periodic table’s electron counts give for a titanium balance of 55 minus x. The first row of Table 3, read as printed with 48 at. per cent titanium, sits off the line at 4.899.',
});

// --- Figure 2: the density column against the two mixing rules ---
const fig2 = chart({
  title: 'Density: a straight average of densities, not mass over volume',
  xLabel: 'Aluminium content (at. %)', yLabel: 'Density (g/cm³)',
  xDomain: [5.5, 14.5], yDomain: [5.84, 6.3], xTicks: xs, yFmt: (v) => v.toFixed(2),
  series: [
    { name: 'printed (Table 3)', x: xs, y: rows.map((r) => r.rhoP), kind: 'dots', size: 4, colour: 'var(--ink)' },
    { name: 'average of the densities', x: xs, y: rows.map((r) => r.rhoLinOld), kind: 'line' },
    { name: 'mass over volume', x: xs, y: rows.map((r) => r.rhoCorrect), kind: 'line' },
  ],
  desc: 'The printed density column follows a plain mole-fraction average of the five elemental densities. The rule of mixtures that conserves volume, total mass over total volume, runs about 3 per cent lower at every composition.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'vec', figure(fig1, 'Figure 1. The nine printed VEC values against the line the periodic table’s electron counts give (Al 3, Cr 6, Mn 7, Mo 6, Ti 4) for a titanium balance of 55 − x at. %. All nine sit on it exactly. Read Table 3’s first row as printed, with 48 at. % titanium, and it moves to 4.899, which would print as 4.90.'));
md = inject(md, 'rho', figure(fig2, 'Figure 2. The printed density column (dots) against two mixing rules. A mole-fraction average of the elemental densities (upper line) tracks it; the rule that conserves volume, total mass over total volume (lower line), is about 3 % lower throughout.'));
fs.writeFileSync(ART, md);

const f = (v, n = 4) => Number(v).toFixed(n);
console.log('valence electron counts from the noble-gas notation:', EL.map((s) => `${s} ${P.nobleGas(info[s].config)} -> ${VEC1[s]}`).join(' | '));
console.log('Aufbau exceptions:', EL.filter((s) => info[s].exception).join(', '));
console.log('Pauling electronegativities:', JSON.stringify(EN), ' atomic weights:', JSON.stringify(WEIGHT));
for (const r of rows) console.log(`x=${r.x} Ti(bal)=${r.Ti} Ti(Table 3)=${r.TiPrinted} sum=${r.sum} | VEC ${f(r.vec, 4)} vs ${r.VEC} (as printed comp ${f(r.vecPrinted, 4)}) | S ${f(r.Scalc, 4)} vs ${r.S} | Omega ${f(r.Omcalc, 4)} vs ${r.Om} | delta(paper radii) ${f(r.dPaper, 4)} vs ${r.d} | delta(Goldschmidt) ${f(r.dGold, 4)} | rho avg ${f(r.rhoLinOld, 4)} / mass-over-volume ${f(r.rhoCorrect, 4)} vs ${r.rhoP} | E ${f(r.E, 3)} vs ${r.EP} (as printed comp ${f(r.EPrinted, 3)}) | dX ${f(r.dX, 4)}`);
console.log('worst |S calc - S printed|', f(Math.max(...rows.map((r) => Math.abs(r.Scalc - r.S))), 5));
console.log('worst |Omega calc - printed|', f(Math.max(...rows.map((r) => Math.abs(r.Omcalc - r.Om))), 5));
console.log('worst |E calc - printed|', f(Math.max(...rows.map((r) => Math.abs(r.E - r.EP))), 5));
console.log('worst |VEC calc - printed|', f(Math.max(...rows.map((r) => Math.abs(r.vec - r.VEC))), 6));
console.log('Tm straight line: slope', f(tmFit.m, 5), 'K per at.% Al, intercept', f(tmFit.b, 3), 'worst residual', f(tmResid, 4), 'K');
console.log('printed density straight line: slope', f(rhoFit.m, 5), 'intercept', f(rhoFit.b, 4));
console.log('delta ratio printed/paper-radii:', rows.map((r) => f(r.d / r.dPaper, 4)).join(' '));
console.log('density gap at x=6:', f(rows[0].rhoP - rows[0].rhoCorrect, 4), 'g/cm3 =', f(100 * (rows[0].rhoP / rows[0].rhoCorrect - 1), 2), '%');
console.log('specific stiffness at x=6: printed', f(rows[0].EP / rows[0].rhoP, 2), 'vs corrected density', f(rows[0].EP / rows[0].rhoCorrect, 2), 'GPa cm3/g');
