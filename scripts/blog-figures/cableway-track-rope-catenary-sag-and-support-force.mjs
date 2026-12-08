// Figures for src/blog/discoveries/cableway-track-rope-catenary-sag-and-support-force.md, made with the maths of the
// Calculus of variations tool (src/lib/sci/calculus-of-variations.ts: the hanging-chain solver `chain` and `chainY`).
// Run: node scripts/blog-figures/cableway-track-rope-catenary-sag-and-support-force.mjs
import fs from 'node:fs';
import { chain, chainY } from '../../src/lib/sci/calculus-of-variations.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/cableway-track-rope-catenary-sag-and-support-force.md', import.meta.url);

// ---- the paper's field-test case. Qin, Chen, Qiao, Wan and Xia (2016), MATEC Web of Conferences 82: 01008,
// doi:10.1051/matecconf/20168201008 (CC BY 4.0 on the PDF itself). Span 70.9 m, lower-to-upper rise 15.2 m,
// deflection coefficient Sf = 0.05, dead weight q0 = 27.0 N/m, E = 90 GPa, nominal area A0 = 289.95 mm^2.
const L = 70.9, HT = 15.2, Q0 = 27.0, SF = 0.05, E = 90e9, A0 = 289.95e-6;

// The chord from the lower hook (0, 0) to the upper one (L, HT), and the drop from it down to the rope.
const chord = (x) => (HT * x) / L;
const belowChord = (k, x) => chord(x) - chainY(k, x);
// Sf fixes the sag, so solve for the unstretched rope length that gives it. `chain().sag` is the greatest drop
// below the chord, which is what a deflection coefficient means.
function ropeFor(sag, d = L, h = HT) {
  let lo = Math.hypot(d, h) * (1 + 1e-12), hi = Math.hypot(d, h) * 3;
  for (let i = 0; i < 300; i++) { const m = (lo + hi) / 2; chain(d, h, m).sag < sag ? (lo = m) : (hi = m); }
  const len = (lo + hi) / 2; return { len, k: chain(d, h, len) };
}
const base = ropeFor(SF * L);
// Horizontal tension H = q0 a; the tension anywhere is q0 times the height above the directrix.
const Hten = (k) => Q0 * k.a;
const tensionAt = (k, x) => Q0 * k.a * Math.cosh((x - k.x0) / k.a);

// ---- Figure 1: the drop below the chord, catenary against the equal-sag parabola, with the paper's three values.
const us = Array.from({ length: 201 }, (_, i) => i / 200);
const cat = us.map((u) => belowChord(base.k, u * L));
const par = us.map((u) => SF * L * 4 * u * (1 - u));
const PAPER = [[0.3, 3.060], [0.5, 3.544], [0.8, 2.292]];
const fig1 = chart({
  title: 'How far the rope hangs below the straight chord',
  xLabel: 'Position along the span (fraction of 70.9 m)', yLabel: 'Drop below the chord (m)',
  series: [
    { name: 'catenary', x: us, y: cat },
    { name: 'parabola', x: us, y: par, dash: '5 4' },
    { name: 'paper', x: PAPER.map((p) => p[0]), y: PAPER.map((p) => p[1]), kind: 'dots', size: 4, colour: 'var(--ink)' },
  ],
  yReverse: true,
  desc: 'The vertical distance from the straight line between the two supports down to the rope, for the catenary and for a parabola with the same greatest sag, with the three values the paper computes shown as dots. The dots at 0.5 and 0.8 of the span sit on the catenary; the one at 0.3 sits below it.',
});

// ---- Figure 2: the force at the lower support against the deflection coefficient.
const sfs = Array.from({ length: 161 }, (_, i) => 0.02 + (i * (0.10 - 0.02)) / 160);
const forces = sfs.map((s) => tensionAt(ropeFor(s * L).k, 0));
const fig2 = chart({
  title: 'Force at the lower support against the sag allowed',
  xLabel: 'Deflection coefficient Sf (sag ÷ span)', yLabel: 'Rope force at the lower support (N)',
  series: [{ name: 'lower support', x: sfs, y: forces, noLegend: true }],
  vlines: [{ x: SF, text: 'the paper’s 0.05', dy: 0 }],
  hlines: [{ y: 4911, text: 'the paper’s 4911 N' }],
  desc: 'The rope force at the lower support as the allowed sag is varied, for the paper’s span, rise and dead weight. At the paper’s own deflection coefficient of 0.05 the curve passes through its reported 4911 newtons.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'profile', figure(fig1, 'Figure 1. The drop below the chord worked out by the Calculus of variations tool’s hanging-chain solver for the paper’s span (70.9 m), rise (15.2 m) and deflection coefficient (0.05), against a parabola of the same greatest sag. Dots are the three values the paper computes. Depth increases downwards.'));
md = inject(md, 'force', figure(fig2, 'Figure 2. The same solver run for sag coefficients from 0.02 to 0.10, reading off the rope force at the lower support. The paper’s 4911 N falls on the curve at its own 0.05.'));
fs.writeFileSync(ART, md);

const T0 = tensionAt(base.k, 0), TL = tensionAt(base.k, L);
console.log('rope length for Sf = 0.05: %s m (chord %s m), a = %s m', base.len.toFixed(4), Math.hypot(L, HT).toFixed(4), base.k.a.toFixed(3));
console.log('sag from chain(): %s m, target Sf*L = %s m, at x/L = %s', base.k.sag.toFixed(5), (SF * L).toFixed(4), ((base.k.x0 + base.k.a * Math.asinh(HT / L)) / L).toFixed(5));
console.log('horizontal tension H = %s N; lower support %s N; upper support %s N', Hten(base.k).toFixed(2), T0.toFixed(2), TL.toFixed(2));
for (const [u, v] of PAPER) console.log('drop at %s L: tool %s m, paper %s m, parabola %s m', u, belowChord(base.k, u * L).toFixed(4), v, (SF * L * 4 * u * (1 - u)).toFixed(4));
// Where along the span would the paper's 3.060 m actually occur?
// bisect on [lo0, hi0] where the drop is monotone; rising on the left half, falling on the right half
const where = (target, lo0, hi0) => { let lo = lo0, hi = hi0; const up = belowChord(base.k, hi0 * L) > belowChord(base.k, lo0 * L); for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; (belowChord(base.k, m * L) < target) === up ? (lo = m) : (hi = m); } return (lo + hi) / 2; };
console.log('the paper\'s 3.060 m would sit at %s of the span; its 2.292 m at %s', where(3.060, 0.02, 0.50).toFixed(4), where(2.292, 0.51, 0.99).toFixed(4));
// The paper's own elastic correction q = q0 / (1 + T/(E A0)).
const q1 = Q0 / (1 + T0 / (E * A0));
console.log('elastic correction: T/(E A0) = %s, so q falls from %s to %s N/m and H by %s N (%s %%)',
  (T0 / (E * A0)).toExponential(3), Q0.toFixed(3), q1.toFixed(5), (Hten(base.k) * (1 - q1 / Q0)).toFixed(2), (100 * (1 - q1 / Q0)).toFixed(4));
// The paper's second case: a level 305 m span. Invert each printed sag and tension into the weight per metre.
for (const [name, sag, H] of [['reference value', 29.923, 17728], ['the paper’s own method', 29.296, 17955]]) {
  const r = ropeFor(sag, 305, 0);
  console.log('305 m span, %s: sag %s m (Sf %s), a = %s m, implied dead weight %s N/m, rope %s m',
    name, sag, (sag / 305).toFixed(5), r.k.a.toFixed(3), (H / r.k.a).toFixed(3), r.len.toFixed(3));
}
console.log('solid steel of 550 mm2 weighs %s N/m', (7850 * 550e-6 * 9.81).toFixed(2));
