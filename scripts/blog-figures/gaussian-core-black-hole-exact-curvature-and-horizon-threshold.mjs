// Figures for src/blog/discoveries/gaussian-core-black-hole-exact-curvature-and-horizon-threshold.md
// Maths: src/lib/sci/tensor-calculator.ts (the Tensor calculator tool). Every curvature value is the tool
// evaluating its own exact symbolic result at a point; nothing is a formula typed in by hand.
import { readFileSync, writeFileSync } from 'node:fs';
import { computeTensors } from '../../src/lib/sci/tensor-calculator.ts';
import { chart, figure, inject } from './svg.mjs';

const FILE = new URL('../../src/blog/discoveries/gaussian-core-black-hole-exact-curvature-and-horizon-threshold.md', import.meta.url);
// f(r) = 1 - (2 G M / r) (1 - exp(-(r/r_c)^3)); G = 1, b stands for r_c, and the plots use M = r_c = 1.
const LAPSE = '(1-2*M/r*(1-exp(-r^3/b^3)))';
const INPUT = { coords: 't, r, θ, φ', metric: `-${LAPSE}, 1/${LAPSE}, r^2, r^2 sin(θ)^2`, full: false };

const sym = computeTensors(INPUT, true);
console.log('numeric self-check ok:', sym.check.ok, 'max error', sym.check.maxError.toExponential(2));
console.log('Ricci scalar   R =', sym.scalar.py);
console.log('Kretschmann    K =', sym.kretschmann.py);
console.log('G_tt =', sym.einstein.find((e) => e.a === 0 && e.b === 0).v.py);
console.log('G_rr =', sym.einstein.find((e) => e.a === 1 && e.b === 1).v.py);
console.log('G_thth =', sym.einstein.find((e) => e.a === 2 && e.b === 2).v.py);

const at = (r) => computeTensors(INPUT, true, { point: [0, r, Math.PI / 2, 0], consts: { M: 1, b: 1 } }).values;
// ---- Figure 1: the curvature profile of the core ----
const xs = [];
for (let i = 1; i <= 60; i++) xs.push(+(i * 0.05).toFixed(3));
const vals = xs.map(at);
const R0 = 24, K0 = 96;                        // the limits at r = 0, in units G = M = r_c = 1
const near0 = at(0.01);
console.log('at r = 0.01 r_c the tool gives R =', near0.scalar.toFixed(6), '(limit 24 GM/r_c^3) and K =', near0.kretschmann.toFixed(6), '(limit 96 G^2M^2/r_c^6)');
const zeroR = Math.cbrt(4 / 3);
const fig1 = figure(chart({
  title: 'Curvature of the Gaussian core, as a share of its central value',
  xLabel: 'Radius r / r_c', yLabel: 'R / R(0)  and  K / K(0)',
  xTicks: [0, 0.5, 1, 1.5, 2, 2.5, 3],
  yDomain: [-0.12, 1.06],
  hlines: [{ y: 0, text: '' }],
  vlines: [{ x: zeroR, text: 'R = 0 at (4/3)^(1/3)' }],
  series: [
    { name: 'Ricci scalar R / 24', x: xs, y: vals.map((v) => +(v.scalar / R0).toFixed(4)) },
    { name: 'Kretschmann K / 96', x: xs, y: vals.map((v) => +(v.kretschmann / K0).toFixed(4)), dash: '5 4' },
  ],
  desc: 'Both curvature scalars are largest at the centre and fall smoothly outwards; the Ricci scalar crosses zero at 1.1006 radii while the Kretschmann scalar stays positive.',
}), `Figure 1. The two curvature scalars of the metric, from the tool's own exact expressions evaluated at 60 radii, divided by their central values R(0) = 24 GM/r_c³ and K(0) = 96 G²M²/r_c⁶. K is largest exactly at the centre, so the paper's regularity claim is tested at the worst point. R changes sign at r = (4/3)^(1/3) r_c = ${zeroR.toFixed(4)} r_c: the core is de Sitter-like inside that radius and anti-de Sitter-like outside it.`);

// ---- Figure 2: horizons against the single dimensionless mass ----
const F = (x, al) => 1 - (al / x) * (1 - Math.exp(-(x ** 3)));
const roots = (al) => { const out = []; let prev = F(1e-4, al); for (let i = 1; i <= 200000; i++) { const x = i * 2.5e-4; const v = F(x, al); if (prev * v < 0) { let a = x - 2.5e-4, b = x; for (let k = 0; k < 90; k++) { const m = 0.5 * (a + b); if (F(a, al) * F(m, al) <= 0) b = m; else a = m; } out.push(0.5 * (a + b)); } prev = v; if (x > 6) break; } return out; };
// extremal point: e^u = 1 + 3u with u = (r_h/r_c)^3
let a0 = 0.5, b0 = 5; for (let i = 0; i < 200; i++) { const m = 0.5 * (a0 + b0); if (Math.exp(m) - 1 - 3 * m < 0) a0 = m; else b0 = m; }
const uC = 0.5 * (a0 + b0), xC = Math.cbrt(uC), alC = (xC * (1 + 3 * uC)) / (3 * uC);
console.log('extremal: u_c (root of e^u = 1+3u) =', uC.toFixed(9), ' r_h/r_c =', xC.toFixed(9), ' alpha_c =', alC.toFixed(9), ' M_c =', (alC / 2).toFixed(9));
const als = [];
for (let al = 1.40; al <= 4.0001; al += 0.04) als.push(+al.toFixed(3));
const outer = als.map((al) => { const r = roots(al); return r.length ? +r[r.length - 1].toFixed(4) : NaN; });
const inner = als.map((al) => { const r = roots(al); return r.length > 1 ? +r[0].toFixed(4) : NaN; });
const fig2 = figure(chart({
  title: 'Horizons against mass: nothing below α = 1.4564',
  xLabel: 'α = 2 G M / r_c', yLabel: 'Horizon radius r / r_c',
  xTicks: [1.5, 2, 2.5, 3, 3.5, 4],
  yDomain: [0, 4.2],
  vlines: [{ x: alC, text: 'α = 1.4564' }],
  series: [
    { name: 'outer horizon', x: als, y: outer },
    { name: 'inner horizon', x: als, y: inner },
    { name: 'Schwarzschild 2GM', x: als, y: als, dash: '2 3' },
  ],
  desc: 'Two horizons exist above alpha equal to 1.4564 and merge at 1.2394 core radii; below that mass there is no horizon at all. The outer horizon joins the Schwarzschild line by alpha equal to 2.5.',
}), `Figure 2. The metric has two horizons, one, or none, depending on the single dimensionless mass α = 2GM/r_c. They merge at α = ${alC.toFixed(4)}, where r = ${xC.toFixed(4)} r_c; below that there is no horizon. By α = 2.5 the outer horizon has already joined the Schwarzschild value to one part in ten million, because the whole deviation carries a factor exp(−(r/r_c)³).`);

let md = readFileSync(FILE, 'utf8');
md = inject(md, 'curv', fig1);
md = inject(md, 'horizons', fig2);
writeFileSync(FILE, md);
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
