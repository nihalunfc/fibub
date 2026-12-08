// Figures for src/blog/discoveries/phyllotaxis-plastochron-ratio-from-apical-area-ratio.md, made with the maths of
// the Phyllotaxis spirals tool (src/lib/sci/phyllotaxis.ts: the golden angle, turnOffset, the continued fraction
// and its convergents, and the parastichy counter).
// Run: node scripts/blog-figures/phyllotaxis-plastochron-ratio-from-apical-area-ratio.mjs
import fs from 'node:fs';
import { GOLDEN_ANGLE, turnOffset, cfFloat, convergents, rationalSpokes, parastichies } from '../../src/lib/sci/phyllotaxis.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/phyllotaxis-plastochron-ratio-from-apical-area-ratio.md', import.meta.url);

// ---- the cylindrical lattice. Unroll the shoot with the log-polar map: a node at radius r and angle theta goes to
// (theta, ln r). With the circumference taken as 1, node m sits sideways at turnOffset(m, alpha) turns and
// vertically at m * s, where s = ln(R) / (2 pi) and R is the plastochron ratio r_n / r_(n+1).
const rise = (R) => Math.log(R) / (2 * Math.PI);
const dist = (m, alpha, s) => Math.hypot(turnOffset(m, alpha), m * s);
// The contact parastichy pair: the nearest node whose sideways offset goes one way, and the nearest going the other.
function pair(alpha, s, M = 60) {
  let a = 0, b = 0, da = Infinity, db = Infinity;
  for (let m = 1; m <= M; m++) {
    const o = turnOffset(m, alpha), d = dist(m, alpha, s);
    if (o > 1e-12) { if (d < da) { da = d; a = m; } } else if (o < -1e-12) { if (d < db) { db = d; b = m; } }
  }
  return [Math.min(a, b), Math.max(a, b)];
}
// Where one node overtakes another on the SAME side: d_m1 = d_m2 gives s^2 = (off1^2 - off2^2) / (m2^2 - m1^2).
const switchR = (m1, m2, alpha = GOLDEN_ANGLE) => {
  const o1 = turnOffset(m1, alpha), o2 = turnOffset(m2, alpha);
  return Math.exp(2 * Math.PI * Math.sqrt((o1 * o1 - o2 * o2) / (m2 * m2 - m1 * m1)));
};

// ---- Figure 1: which node is nearest, against the plastochron ratio, at the golden angle
const Rs = Array.from({ length: 125 }, (_, i) => 1.002 + (i * (1.25 - 1.002)) / 124);
const MS = [3, 5, 8, 13, 21];
const fig1 = chart({
  title: 'Distance to node m on the golden-angle lattice',
  xLabel: 'Plastochron ratio R', yLabel: 'Distance (circumferences)',
  series: MS.map((m) => ({ name: 'm=' + m, x: Rs, y: Rs.map((R) => dist(m, GOLDEN_ANGLE, rise(R))) })),
  yDomain: [0, 0.22],
  vlines: [
    { x: switchR(5, 13), text: '1.045', left: true },
    { x: switchR(3, 8), text: '1.121' },
    { x: 1.06, text: 'Picea 1.06', dy: 16 },
  ],
  desc: 'How far each candidate neighbour sits from a given primordium on the unrolled golden-angle lattice, as the plastochron ratio changes. The two lowest curves on opposite sides of the lattice give the visible spiral pair, so the pair changes from 8 and 13 to 5 and 8 at R = 1.045 and to 3 and 5 at R = 1.121.',
});

// ---- Figure 2: the paper's equation (1), A = 1/(2 ln R), read as R = exp(1/(2A))
const As = Array.from({ length: 121 }, (_, i) => -0.4 + (i * (1.3 + 0.4)) / 120); // log10 A from 0.398 to 20
const curve = As.map((l) => Math.exp(1 / (2 * 10 ** l)));
const SPECIES = [{ n: 'Begonia scabrida', A: 0.59, Rt: 2.3 }, { n: 'Euterpe oleracea', A: 0.92, Rt: 1.7 }, { n: 'Anagallis arvensis', A: 15.3, Rt: 1.4 }];
const fig2 = chart({
  title: 'The paper’s own equation against its own table',
  xLabel: 'Relative mean apical area A', yLabel: 'Plastochron ratio R',
  xFmt: (t) => String(+(10 ** t).toPrecision(2)),
  series: [
    { name: 'R = exp(1/2A)', x: As, y: curve },
    { name: 'table', x: SPECIES.map((s) => Math.log10(s.A)), y: SPECIES.map((s) => s.Rt), kind: 'dots', size: 4.5, colour: 'var(--ink)' },
    { name: 'A read as 1.53', x: [Math.log10(1.53)], y: [1.4], kind: 'dots', size: 4.5, colour: 'var(--c-tools)' },
  ],
  yDomain: [0.9, 3.6],
  desc: 'The curve is the paper’s equation one, the plastochron ratio that follows from the relative mean apical area. Two of its three species sit on the curve. The third, Anagallis arvensis at A = 15.3 and R = 1.4, sits far off it, but moves onto the curve if A is read as 1.53.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'lattice', figure(fig1, 'Figure 1. Distances on the unrolled golden-angle lattice, worked out with the Phyllotaxis spirals tool’s own turn-offset function. The visible spiral pair at any plastochron ratio is the nearest node on each side of the lattice, so the bands are 8 and 13 below R = 1.045, 5 and 8 between 1.045 and 1.121, and 3 and 5 above that. The paper pairs 8 and 13 with R = 1.06.'));
md = inject(md, 'eq1', figure(fig2, 'Figure 2. The paper’s equation (1) drawn as R = exp(1/2A), with the three species of its Table 1 as dots on a logarithmic area axis. The blue dot is the Anagallis row with its area read as 1.53 instead of 15.3.'));
fs.writeFileSync(ART, md);

console.log('golden angle = %s degrees = %s turns', GOLDEN_ANGLE.toFixed(9), (GOLDEN_ANGLE / 360).toFixed(9));
const cf = cfFloat(GOLDEN_ANGLE / 360, 10);
console.log('continued fraction [%s]; convergents %s', cf.join('; '), convergents(cf).map((c) => c.p + '/' + c.q).join(', '));
console.log('rationalSpokes(137.5) = %s; rationalSpokes(golden) = %s', JSON.stringify(rationalSpokes(137.5)), JSON.stringify(rationalSpokes(GOLDEN_ANGLE)));
const p600 = parastichies(600, GOLDEN_ANGLE);
console.log('parastichies(600 seeds, golden angle) in the flat Vogel model: %d and %d', p600.b, p600.a);
for (const [m1, m2] of [[2, 5], [3, 8], [5, 13], [8, 21]]) console.log('node %d overtakes node %d at R = %s', m2, m1, switchR(m1, m2).toFixed(5));
for (const R of [1.74, 1.5, 1.4, 1.3866, 1.3, 1.1, 1.06, 1.0446, 1.0332, 1.02, 1.012]) console.log('R = %s -> pair (%s)', R.toFixed(4), pair(GOLDEN_ANGLE, rise(R)).join(', '));
console.log('\nequation (1): A = 1/(2 ln R)');
for (const s of SPECIES) {
  console.log('%s: printed A %s and R %s; R from A = %s; A from R = %s',
    s.n, s.A, s.Rt, Math.exp(1 / (2 * s.A)).toFixed(4), (1 / (2 * Math.log(s.Rt))).toFixed(4));
}
console.log('A read as 1.53 gives R = %s', Math.exp(1 / (2 * 1.53)).toFixed(4));
console.log('the paper\'s own quoted range for that group is 1.012 to 1.046; A = 15.3 gives %s', Math.exp(1 / (2 * 15.3)).toFixed(4));
