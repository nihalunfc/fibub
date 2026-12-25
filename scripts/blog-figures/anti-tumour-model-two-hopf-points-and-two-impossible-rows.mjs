// Figures for src/blog/discoveries/anti-tumour-model-two-hopf-points-and-two-impossible-rows.md, made with the
// maths of the Continuation solver (src/lib/sci/continuation-solver.ts: parseSystem, newtonEquilibrium,
// continueEquilibria, eigenvalues, fx, lyapunov1).
// Run: node scripts/blog-figures/anti-tumour-model-two-hopf-points-and-two-impossible-rows.mjs
import fs from 'node:fs';
import { parseSystem, newtonEquilibrium, continueEquilibria, eigenvalues, fx, lyapunov1 } from '../../src/lib/sci/continuation-solver.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/anti-tumour-model-two-hopf-points-and-two-impossible-rows.md', import.meta.url);

// The rescaled model as the paper prints it (Pagalay, Juhari and Hustani 2024, ITM Web Conf 75... see sources).
const EQS = "x' = -x + y*z/(1+z)\ny' = a*x - b*y + g\nz' = d*z - z*y";
const A = 0.3, B = 0.6, DL = 10;              // alpha, beta, delta from the paper's Table 5
const GAMMAS = [2, 3.5, 4, 5, 6.2];           // the paper's five conditions
const sys = parseSystem(EQS, `a = ${A}, b = ${B}, d = ${DL}, g = 4`);
const P = (g) => [A, B, DL, g];

// --- closed forms we derive from the printed equations ---
const E0 = (g) => [0, g / B, 0];
const xE1 = (g) => (B * DL - g) / A;
const E1 = (g) => { const x = xE1(g); return [x, DL, x / (DL - x)]; };
const R0 = (g) => (DL * B) / g;
// characteristic polynomial of E1: lam^3 + a1 lam^2 + a2 lam + a3
const coeffs = (g) => { const z = E1(g)[2]; return { a1: 1 + B, a2: B - A * (z / (1 + z)), a3: (A * DL * z) / (1 + z) ** 2 }; };
const D2of = (g) => { const c = coeffs(g); return c.a1 * c.a2 - c.a3; };

const lead = (st, g) => Math.max(...eigenvalues(fx(sys, st, P(g))).map((v) => v.re));
const bis = (lo, hi) => { for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (D2of(lo) * D2of(m) <= 0) hi = m; else lo = m; } return (lo + hi) / 2; };
const g1 = bis(3.5, 4), g2 = bis(4, 5);

// --- what the tool's own continuation run finds ---
const start = newtonEquilibrium(sys, E1(4), P(4));
const branch = continueEquilibria(sys, start.x, P(4), { index: 3, pmin: 2.5, pmax: 6.5, maxPts: 4000 });
const hopfs = branch.specials.filter((s) => s.type === 'H').sort((p, q) => p.p - q.p);
const bps = branch.specials.filter((s) => s.type === 'BP');
const lyap = [g1, g2].map((g) => lyapunov1(sys, newtonEquilibrium(sys, E1(g), P(g)).x, P(g)));

// --- figure 1: the endemic branch in gamma ---
const GL = Array.from({ length: 201 }, (_, i) => 3.02 + (i * (6.4 - 3.02)) / 200);
const zline = GL.map((g) => +E1(g)[2].toFixed(3));
const GLneg = Array.from({ length: 60 }, (_, i) => 6.0 + (i * 0.4) / 59);
const fig1 = chart({
  title: 'Where the endemic equilibrium exists', xLabel: 'Immune supply γ (per day)', yLabel: 'Tumour level z at the equilibrium',
  series: [
    { name: 'Endemic z', kind: 'line', x: GL, y: zline },
    { name: 'Paper’s five γ', kind: 'dots', x: GAMMAS, y: GAMMAS.map((g) => +E1(g)[2].toFixed(3)), size: 4, colour: 'var(--ink)' },
    { name: 'Negative z', kind: 'line', x: GLneg, y: GLneg.map((g) => +E1(g)[2].toFixed(3)), colour: 'var(--muted)', dash: '4 3' },
  ],
  xDomain: [2.8, 6.4], yDomain: [-1.5, 10],
  hlines: [{ y: 0, text: 'z = 0' }],
  vlines: [{ x: 3, text: '(β−α)δ = 3' }, { x: 6, text: 'βδ = 6' }],
  desc: `The tumour level z at the endemic equilibrium against the immune supply gamma. It is positive only between (beta-alpha)delta = 3 and beta delta = 6; outside that window the formula returns a negative z.`,
  height: 290,
});

// --- figure 2: the leading real part along the branch ---
const GL2 = Array.from({ length: 181 }, (_, i) => 3.1 + (i * (6.0 - 3.1)) / 180);
const leadLine = GL2.map((g) => +lead(E1(g), g).toFixed(4));
const feasible = GAMMAS.filter((g) => g > 3 && g < 6), impossible = GAMMAS.filter((g) => g <= 3 || g >= 6);
const fig2 = chart({
  title: 'Stability of the endemic equilibrium', xLabel: 'Immune supply γ (per day)', yLabel: 'Largest real part of an eigenvalue',
  series: [
    { name: 'Largest real part', kind: 'line', x: GL2, y: leadLine },
    { name: 'Inside the window', kind: 'dots', x: feasible, y: feasible.map((g) => +lead(E1(g), g).toFixed(4)), size: 4, colour: 'var(--ink)' },
    { name: 'Outside it', kind: 'dots', x: impossible, y: impossible.map((g) => +lead(E1(g), g).toFixed(4)), size: 4, colour: 'var(--muted)' },
  ],
  xDomain: [2.8, 6.4], yDomain: [-0.12, 0.8],
  hlines: [{ y: 0, text: 'stability line' }],
  vlines: [{ x: +g1.toFixed(4), text: 'γ₁* = ' + g1.toFixed(3) }, { x: +g2.toFixed(4), text: 'γ₂* = ' + g2.toFixed(3) }],
  desc: `The largest real part of an eigenvalue of the endemic equilibrium against gamma. It rises above zero between gamma = ${g1.toFixed(3)} and gamma = ${g2.toFixed(3)}, the two Hopf points.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'branch', figure(fig1, `Figure 1. The endemic equilibrium's tumour level z against the immune supply γ, worked out from the paper's own printed equations and Table 5 parameters with the Continuation solver's maths. z is positive only for 3 < γ < 6. The two grey dots are the paper's conditions 1 and 5, where the same formula gives z = −4 and z = −0.0625.`));
md = inject(md, 'stability', figure(fig2, `Figure 2. The largest real part of an eigenvalue along the same branch. It crosses zero twice, at γ₁* = ${g1.toFixed(4)} and γ₂* = ${g2.toFixed(4)} per day, which are the paper's own γ₁* = 3.88 and γ₂* = 4.64. The tool marks both crossings as Hopf points and finds a first Lyapunov coefficient below zero at each, so the oscillation that is born is a stable one.`));
fs.writeFileSync(ART, md);

// --- everything the article quotes ---
console.log('R0 = delta*beta/gamma :', GAMMAS.map((g) => `${g} -> ${R0(g).toFixed(4)}`).join('  '));
console.log('E0 eigenvalues:');
for (const g of GAMMAS) console.log('  g=' + g, eigenvalues(fx(sys, E0(g), P(g))).map((v) => +v.re.toFixed(4) + (v.im ? ` + ${v.im.toFixed(4)}i` : '')).join(', '), ' delta - gamma/beta =', +(DL - g / B).toFixed(4));
console.log('E1 and its eigenvalues, Routh-Hurwitz:');
for (const g of GAMMAS) {
  const st = E1(g), c = coeffs(g), d2 = D2of(g);
  console.log('  g=' + g, 'x,y,z =', st.map((v) => +v.toFixed(4)).join(', '), '| a1,a2,a3 =', [c.a1, c.a2, c.a3].map((v) => +v.toFixed(5)).join(', '),
    '| D2 =', +d2.toFixed(4), 'D3 =', +(c.a3 * d2).toFixed(4),
    '| eig', eigenvalues(fx(sys, st, P(g))).map((v) => +v.re.toFixed(4) + (v.im ? ` ${v.im > 0 ? '+' : '-'} ${Math.abs(v.im).toFixed(4)}i` : '')).join(', '));
}
console.log('Hopf from D2 = 0:', g1.toFixed(6), g2.toFixed(6));
console.log('tool specials:', branch.specials.map((s) => `${s.type} at g=${s.p.toFixed(6)}${s.omega ? ' omega=' + s.omega.toFixed(6) : ''}${s.l1 === undefined ? '' : ' l1=' + s.l1.toExponential(3)}`).join(' | '));
console.log('branch points:', bps.map((s) => s.p.toFixed(6)).join(','), ' betadelta =', B * DL);
console.log('periods 2pi/omega:', lyap.map((L) => (2 * Math.PI / L.omega).toFixed(4)).join(', '));
console.log('fig1 bytes', fig1.length, 'fig2 bytes', fig2.length);
