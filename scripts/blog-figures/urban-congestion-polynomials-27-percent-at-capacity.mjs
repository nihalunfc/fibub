// Figures for src/blog/discoveries/urban-congestion-polynomials-27-percent-at-capacity.md
// Inputs: the five printed equations and the stated 2200 veh/h capacity of Sharma & Swami (2016),
// MATEC Web of Conferences 81, 01001, doi:10.1051/matecconf/20168101001 (CC BY 4.0).
// Maths: src/lib/sci/phcurvefit.ts (polyfit and fitCurve, the engine of the Curve fitter).
import { readFileSync, writeFileSync } from 'node:fs';
import { chart, figure, inject } from './svg.mjs';
import { polyfit, fitCurve } from '../../src/lib/sci/phcurvefit.ts';

const file = new URL('../../src/blog/discoveries/urban-congestion-polynomials-27-percent-at-capacity.md', import.meta.url);
let md = readFileSync(file, 'utf8');

// Coefficients lowest power first, exactly as the paper prints them, with one unit in the last
// printed place of each (the rounding budget).
const EQ = {
  1: { c: [-0.2396, 0.0404, -2e-5, 5e-9, -3e-13], u: [1e-4, 1e-4, 1e-5, 1e-9, 1e-13] },
  2: { c: [6.162, 0.039, -4e-5, 1e-8, -2e-12], u: [1e-3, 1e-3, 1e-5, 1e-8, 1e-12] },
  3: { c: [-5.8154, 64.623, -277.49, 600.07, -696.94, 415.54], u: [1e-4, 1e-3, 1e-2, 1e-2, 1e-2, 1e-2] },
  4: { c: [212.9, -461.1, 247.7], u: [0.1, 0.1, 0.1] },
  5: { c: [-3659.7, 24182, -46704, 31093, -4884.2], u: [0.1, 1, 1, 1, 0.1] },
};
const ev = (c, x) => c.reduce((s, a, i) => s + a * x ** i, 0);
const win = (c, u, x) => { let lo = 0, hi = 0; c.forEach((a, i) => { const h = u[i] / 2, p = x ** i, t1 = (a - h) * p, t2 = (a + h) * p; lo += Math.min(t1, t2); hi += Math.max(t1, t2); }); return [lo, hi]; };
const root = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(lo) * f(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const scan = (f, a, b, step) => { const out = []; for (let x = a + step; x <= b; x += step) if (f(x - step) * f(x) < 0) out.push(root(f, x - step, x)); return out; };

// ---- 1. the definition the paper sets: congestion at capacity is 100 % -------------------
console.log('--- congestion at v/c = 1 (the paper defines it as exactly 100 %) ---');
for (const k of [3, 5]) {
  const v = ev(EQ[k].c, 1), w = win(EQ[k].c, EQ[k].u, 1);
  console.log(`Eq ${k}: ${v.toFixed(4)} %   rounding window ${w[0].toFixed(3)} to ${w[1].toFixed(3)}   ${w[0] <= 100 && 100 <= w[1] ? 'contains 100' : 'does NOT contain 100'}`);
}
console.log(`ratio Eq 3 / Eq 5 at v/c = 1: ${(ev(EQ[3].c, 1) / ev(EQ[5].c, 1)).toFixed(4)}`);
const e4 = ev(EQ[4].c, 1);
console.log(`Eq 4 (ratio to the value at capacity, which must be 1) at v/c = 1: ${e4.toFixed(4)}; it reaches 1 at v/c = ${scan((v) => ev(EQ[4].c, v) - 1, 0.5, 3, 0.001).map((v) => v.toFixed(4)).join(' and ')}`);
console.log('Eq 5 away from capacity:', [0.2, 0.4, 0.6, 0.8, 0.9].map((v) => `${v}: ${ev(EQ[5].c, v).toFixed(1)} %`).join(', '));
console.log('Eq 3 away from capacity:', [0.2, 0.4, 0.6, 0.8, 0.9].map((v) => `${v}: ${ev(EQ[3].c, v).toFixed(2)} %`).join(', '));

// ---- 2. the capacity as the crossing of the two speed-flow curves ------------------------
const cross = scan((f) => ev(EQ[1].c, f) - ev(EQ[2].c, f), 0, 3000, 5);
console.log('\n--- speed-flow curves ---');
console.log(`Eq 1 and Eq 2 as printed cross at ${cross.map((f) => f.toFixed(1)).join(', ')} veh/h; the paper takes the crossing as the capacity, 2200 veh/h`);
console.log(`at 2200 veh/h Eq 1 gives ${ev(EQ[1].c, 2200).toFixed(2)} km/h and Eq 2 gives ${ev(EQ[2].c, 2200).toFixed(2)} km/h`);
console.log(`Eq 2 passes through zero speed at ${scan((f) => ev(EQ[2].c, f), 10, 3000, 5).map((f) => f.toFixed(0)).join(', ')} veh/h`);
for (const f of [500, 1000, 1500, 2200]) console.log(`  rounding window at ${f} veh/h: Eq 1 ${win(EQ[1].c, EQ[1].u, f).map((v) => v.toFixed(1)).join(' to ')} km/h, Eq 2 ${win(EQ[2].c, EQ[2].u, f).map((v) => v.toFixed(1)).join(' to ')} km/h`);
// Every corner of the two rounding boxes: how far can the crossing move?
const corners = (c, u) => { const out = []; for (let m = 0; m < 32; m++) out.push(c.map((a, i) => a + (((m >> i) & 1) ? u[i] / 2 : -u[i] / 2))); return out; };
let lo = Infinity, hi = -Infinity, cases = 0;
for (const a of corners(EQ[1].c, EQ[1].u)) for (const b of corners(EQ[2].c, EQ[2].u)) {
  const r = scan((f) => ev(a, f) - ev(b, f), 0, 5000, 20);
  if (r.length) { cases++; lo = Math.min(lo, r[0]); hi = Math.max(hi, r[0]); }
}
console.log(`across the 1024 corners of the two rounding boxes the first crossing runs from ${lo.toFixed(0)} to ${hi.toFixed(0)} veh/h (${cases} corner pairs cross at all)`);

// ---- 3. the Curve fitter recovers both published polynomials ----------------------------
console.log('\n--- the Curve fitter reading the published equations back ---');
const xs1 = []; for (let f = 0; f <= 2200; f += 100) xs1.push(f);
const back1 = polyfit(xs1, xs1.map((f) => ev(EQ[1].c, f)), 4);
console.log('polyfit, degree 4, on 23 points of Eq 1:', back1.map((v) => v.toExponential(6)).join('  '));
const xs3 = []; for (let v = 0; v <= 1.0001; v += 0.05) xs3.push(Math.min(1, v));
const ys3 = xs3.map((v) => ev(EQ[3].c, v));
const quintic = 'a + b*x + c*x^2 + d*x^3 + e*x^4 + g*x^5';
const f3 = fitCurve(quintic, xs3, ys3, polyfit(xs3, ys3, 5));
console.log('fitCurve, custom quintic, on 21 points of Eq 3: R2 =', f3.r2.toFixed(8), 'coefficients', f3.p.map((v) => v.toFixed(3)).join('  '));

// ---- 4. how many digits a published polynomial needs ------------------------------------
const sig = (v, k) => (v === 0 ? 0 : Number(v.toPrecision(k)));
console.log('\n--- Eq 3 with its coefficients rounded to k significant figures ---');
const digitRows = [];
for (const k of [1, 2, 3, 4, 5]) {
  const r = EQ[3].c.map((v) => sig(v, k));
  let worst = 0; for (let v = 0; v <= 1.0001; v += 0.002) worst = Math.max(worst, Math.abs(ev(r, v) - ev(EQ[3].c, v)));
  digitRows.push({ k, at1: ev(r, 1), worst, c: r });
  console.log(`${k} digit${k > 1 ? 's' : ''}: congestion at capacity ${ev(r, 1).toFixed(3)} %, worst error over 0 to 1 = ${worst.toFixed(3)} points`);
}
console.log('Eq 1 at 2200 veh/h with its own coefficients rounded:', [1, 2, 3, 4].map((k) => `${k} digit: ${ev(EQ[1].c.map((v) => sig(v, k)), 2200).toFixed(2)} km/h`).join(', '));

// ---- Figure 1: the speed-flow pair and its rounding windows ------------------------------
const fs = []; for (let f = 0; f <= 2500; f += 50) fs.push(f);
md = inject(md, 'speed', figure(chart({
  title: 'The two speed–flow curves, as printed',
  xLabel: 'Flow (vehicles per hour)',
  yLabel: 'Speed (km/h)',
  series: [
    { name: 'Eq 1', x: fs, y: fs.map((f) => ev(EQ[1].c, f)) },
    { name: 'Eq 2', x: fs, y: fs.map((f) => ev(EQ[2].c, f)) },
    { name: 'Eq 1 window', x: fs, y: fs.map((f) => win(EQ[1].c, EQ[1].u, f)[1]), dash: '4 3', colour: 'var(--c-blog)' },
    { noLegend: true, x: fs, y: fs.map((f) => Math.max(-60, win(EQ[1].c, EQ[1].u, f)[0])), dash: '4 3', colour: 'var(--c-blog)' },
    { name: 'Eq 2 window', x: fs, y: fs.map((f) => win(EQ[2].c, EQ[2].u, f)[1]), dash: '4 3', colour: 'var(--c-tools)' },
    { noLegend: true, x: fs, y: fs.map((f) => Math.max(-60, win(EQ[2].c, EQ[2].u, f)[0])), dash: '4 3', colour: 'var(--c-tools)' },
  ],
  yDomain: [-60, 80],
  vlines: [{ x: cross[0], text: 'they cross at ' + cross[0].toFixed(0), left: true }, { x: 2200, text: 'stated capacity', left: true, dy: 16 }],
  hlines: [{ y: 0 }],
  desc: 'Two quartic speed-flow curves against flow. They meet once, near 560 vehicles per hour. At the stated capacity of 2200 the first reads 38 km/h and the second minus 42. Dashed lines show how wide the one-significant-figure rounding windows become, tens of km/h by 2000 vehicles per hour.',
}), `Figure 1. The paper's two speed–flow quartics as printed, with the band each one's printed coefficients allow (dashed). The capacity is defined as where the two meet. As printed they meet once, at ${cross[0].toFixed(0)} veh/h, and by the stated 2,200 veh/h the two curves are ${(ev(EQ[1].c, 2200) - ev(EQ[2].c, 2200)).toFixed(0)} km/h apart — but the rounding bands by then are ${(win(EQ[1].c, EQ[1].u, 2200)[1] - win(EQ[1].c, EQ[1].u, 2200)[0]).toFixed(0)} and ${(win(EQ[2].c, EQ[2].u, 2200)[1] - win(EQ[2].c, EQ[2].u, 2200)[0]).toFixed(0)} km/h wide.`));

// ---- Figure 2: the two congestion curves near capacity ----------------------------------
const vs = []; for (let v = 0.55; v <= 1.0501; v += 0.01) vs.push(v);
md = inject(md, 'cong', figure(chart({
  title: 'Congestion against volume-to-capacity ratio',
  xLabel: 'Volume-to-capacity ratio (v/c)',
  yLabel: 'Congestion (% of the value at capacity)',
  series: [
    { name: 'Eq 3 (unsaturated)', x: vs, y: vs.map((v) => ev(EQ[3].c, v)) },
    { name: 'Eq 5 (combined)', x: vs, y: vs.map((v) => ev(EQ[5].c, v)) },
  ],
  hlines: [{ y: 100, text: '100 % by definition' }],
  vlines: [{ x: 1, text: 'capacity', left: true }],
  desc: 'The unsaturated congestion curve rises smoothly to 100 per cent at a volume-to-capacity ratio of 1. The combined curve swings between about minus 290 and plus 120 per cent over the same range and passes through 27 per cent at capacity.',
}), 'Figure 2. Both equations describe congestion as a percentage of its value at capacity, so both must pass through 100 % at v/c = 1. Eq 3 arrives at 99.99 %. Eq 5 swings between −286 % and +119 % over the same stretch and crosses v/c = 1 at 27.1 %.'));

// ---- Figure 3: digits needed ------------------------------------------------------------
const vs3 = []; for (let v = 0; v <= 1.0001; v += 0.02) vs3.push(Math.min(1, v));
md = inject(md, 'digits', figure(chart({
  title: 'Eq 3 with fewer printed digits',
  xLabel: 'Volume-to-capacity ratio (v/c)',
  yLabel: 'Congestion (%)',
  series: digitRows.filter((r) => [5, 3, 2, 1].includes(r.k)).map((r) => ({ name: r.k + (r.k > 1 ? ' digits' : ' digit'), x: vs3, y: vs3.map((v) => ev(r.c, v)) })),
  yDomain: [-10, 110],
  hlines: [{ y: 100 }],
  desc: 'Four versions of the same quintic, its coefficients rounded to five, three, two and one significant figures. Five, three and two digits track each other closely; one digit falls far below, reaching only 54 per cent at capacity.',
}), 'Figure 3. The same published quintic with its coefficients rounded. Five digits is what the paper prints and is the reference. Three digits costs 0.8 percentage points at worst, two digits 1.1, and one digit 46 — which is the precision the paper’s speed–flow coefficients are printed at.'));

writeFileSync(file, md);
console.log('\nfigures written');
