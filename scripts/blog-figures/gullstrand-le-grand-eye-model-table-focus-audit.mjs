// Figures for src/blog/discoveries/gullstrand-le-grand-eye-model-table-focus-audit.md, made with the maths of the
// Lens ray tracer (src/lib/sci/phrays.ts: the paraxial y-nu trace and exact 3-D rays through spherical surfaces).
// Run: node scripts/blog-figures/gullstrand-le-grand-eye-model-table-focus-audit.mjs
import fs from 'node:fs';
import { parseSurfaces, paraxial, lsa, spot, lastVertex } from '../../src/lib/sci/phrays.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/gullstrand-le-grand-eye-model-table-focus-audit.md', import.meta.url);

// The eye model exactly as the paper's Table 1 prints it: radius, thickness to the next surface, index after the
// surface. The fourth column is OUR semi-diameter, wide enough never to clip the rays used here.
export const PRESCRIPTION = '7.8 0.5 1.376 6\n6.5 3.16 1.336 6\n12 4.2 1.42 5\n-6 16.7 1.336 12';
export const eye = (r3 = 12, d4 = 16.7) => ({ n0: 1, surfaces: parseSurfaces(`7.8 0.5 1.376 6\n6.5 3.16 1.336 6\n${r3} 4.2 1.42 5\n-6 ${d4} 1.336 12`) });

const sys = eye();
const P = paraxial(sys, Infinity, 3, 0);
const VTX = lastVertex(sys);              // 7.86 mm: the posterior lens surface
const Z_RET = VTX + 16.7;                 // 24.56 mm: the retina as the table places it
const Z_FOC = VTX + P.bfl;                // where the printed radii and indices actually focus
const GAP = Z_FOC - Z_RET;
const POWER = 1.336 / (P.efl / 1000);     // equivalent power in dioptres (image space is vitreous, n = 1.336)
const AMETROPIA = (1.336 * (GAP / 1000)) / (P.efl / 1000) ** 2;
const PETZVAL = -1 / (1.336 * P.petzval);

// Which single printed value would close the gap (bisection on the focus position).
const solve = (f, lo, hi) => { for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (f(m) < 0) lo = m; else hi = m; } return (lo + hi) / 2; };
const focusOf = (q) => lastVertex(q) + paraxial(q, Infinity, 3, 0).bfl;
export const FIX_R3 = solve((r) => focusOf(eye(r)) - Z_RET, 10, 12);
export const FIX_D4 = P.bfl;

if (process.env.DUMP) {
  console.log('power', POWER.toFixed(3), 'D; image-side focal length', P.efl.toFixed(4), 'mm');
  console.log('focus at', Z_FOC.toFixed(4), 'mm; retina at', Z_RET.toFixed(2), 'mm; gap', GAP.toFixed(4), 'mm =', AMETROPIA.toFixed(3), 'D');
  console.log('Petzval radius', PETZVAL.toFixed(3), 'mm; fixes: lens radius', FIX_R3.toFixed(4), 'mm or vitreous depth', FIX_D4.toFixed(4), 'mm');
}

// ---- Figure 1: spherical aberration of the printed model -----------------------------------------------------
const hs = [], sa = [];
for (let k = 1; k <= 60; k++) { const h = (3 * k) / 60; hs.push(h); sa.push(+lsa(sys, Infinity, h, Z_FOC).toFixed(4)); }
const fig1 = chart({
  title: 'Where each ray crosses the axis, by how far out it entered',
  xLabel: 'Ray height at the cornea (mm)', yLabel: 'Focus shift from the paraxial focus (mm)',
  series: [{ name: '', noLegend: true, kind: 'line', x: hs, y: sa, colour: 'var(--c-blog)' }],
  xDomain: [0, 3], yDomain: [-1.45, 0.1],
  hlines: [{ y: 0, text: 'paraxial focus' }, { y: GAP, text: 'the retina, as the table places it' }],
  desc: 'Longitudinal spherical aberration of the printed eye model: rays entering 3 mm from the axis cross 1.34 mm inside the paraxial focus, while the table places the retina only 0.14 mm inside it.',
  height: 280,
});

// ---- Figure 2: spot size through focus, for three pupils -----------------------------------------------------
const dz = [];
for (let k = -150; k <= 50; k++) dz.push(k * 0.006);
const pupils = [1.5, 3, 6];
const fig2 = chart({
  title: 'Blur through focus for three pupil sizes',
  xLabel: 'Image plane, mm from the paraxial focus', yLabel: 'RMS spot radius (µm)',
  series: pupils.map((d, i) => ({ name: `${d} mm pupil`, kind: 'line', x: dz, y: dz.map((z) => +(spot(sys, Infinity, 0, d / 2, Z_FOC + z, 6).rms * 1000).toFixed(2)) })),
  xDomain: [-0.9, 0.3], yDomain: [0, 120],
  vlines: [{ x: GAP, text: 'the printed retina', left: true }],
  desc: 'RMS geometric spot radius against image-plane position for 1.5, 3 and 6 mm pupils. The best focus moves inward as the pupil opens, so the retina position printed in the table sits closer to the real best focus than the paraxial focus does.',
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sa', figure(fig1, `Spherical aberration of the eye model as the paper's table prints it, traced ray by ray. The dashed line at −0.14 mm is where the table places the retina; the rim of a 6 mm pupil focuses ten times further inside that.`));
md = inject(md, 'focus', figure(fig2, `Blur through focus for three pupil sizes. At a 3 mm pupil the smallest spot is 0.24 mm inside the paraxial focus, so the retina plane the table prints gives a smaller spot (6.2 µm) than the paraxial focus itself (12.3 µm).`));
fs.writeFileSync(ART, md);
console.log('charts written');
