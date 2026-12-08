// Figures for src/blog/discoveries/knbo3-rod-photonic-crystal-band-gap-polarisation.md, made with the maths of the
// Photonic bands tool (src/lib/sci/photonic-bands.ts: plane-wave expansion of a 2D square lattice of dielectric rods).
// Run: node scripts/blog-figures/knbo3-rod-photonic-crystal-band-gap-polarisation.mjs   (takes about half a minute)
import fs from 'node:fs';
import { bandPath, findGaps, gapMap } from '../../src/lib/sci/photonic-bands.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/knbo3-rod-photonic-crystal-band-gap-polarisation.md', import.meta.url);

// Geometry from Zhang, Yang, Zhang, Zhao, Yang and Li (2025), Micromachines 16(5): 597,
// doi:10.3390/mi16050597 (CC BY 4.0): square lattice, KNbO3 rods of radius 0.2a with eps = 6.2 in air, a = 100 nm.
const R_A = 0.2, EPS = 6.2, A_NM = 100;
const PAPER = { lo: 0.3784, hi: 0.4681 };
const spec = (pol, r = R_A, N = 8) => ({ lattice: 'square', r, epsIn: EPS, epsOut: 1, pol, N });
const first = (gaps) => gaps.find((g) => g.lower === 1) ?? null;

// Convergence: the number of plane waves is (2N+1)^2.
for (const N of [5, 7, 9]) {
  const g = first(findGaps(bandPath(spec('TM', R_A, N), 5, 30).bands));
  console.log(`TM, ${(2 * N + 1) ** 2} plane waves: gap ${g.min.toFixed(4)} to ${g.max.toFixed(4)}, ${(100 * g.ratio).toFixed(2)} %`);
}
const bp = bandPath(spec('TM'), 5, 24), gTM = first(findGaps(bp.bands));
const bpE = bandPath(spec('TE'), 5, 24), gTE = first(findGaps(bpE.bands));
console.log('TM gap', gTM.min.toFixed(4), gTM.max.toFixed(4), 'mid', gTM.mid.toFixed(4), 'width', (gTM.max - gTM.min).toFixed(4), `${(100 * gTM.ratio).toFixed(2)} %`);
console.log('TE first gap:', gTE ? `${gTE.min.toFixed(4)}-${gTE.max.toFixed(4)}` : 'none');
console.log('TE all gaps:', findGaps(bpE.bands).map((g) => `${g.lower}-${g.upper}: ${g.min.toFixed(4)}-${g.max.toFixed(4)} (${(100 * g.ratio).toFixed(2)} %)`).join(' | ') || 'none');
console.log('TM all gaps:', findGaps(bp.bands).map((g) => `${g.lower}-${g.upper}: ${g.min.toFixed(4)}-${g.max.toFixed(4)} (${(100 * g.ratio).toFixed(2)} %)`).join(' | '));
for (const r of [0.11, 0.12, 0.13]) console.log(`r/a = ${r}: first gap`, first(findGaps(bandPath(spec('TM', r, 7), 5, 24).bands)) ? 'present' : 'none');
console.log('TE band 1 top', Math.max(...bpE.bands.map((b) => b[0])).toFixed(4), 'band 2 bottom', Math.min(...bpE.bands.map((b) => b[1])).toFixed(4));
console.log('paper', PAPER.lo, PAPER.hi, 'width', (PAPER.hi - PAPER.lo).toFixed(4));
console.log('edge differences:', (100 * (gTM.min - PAPER.lo) / PAPER.lo).toFixed(2), '% and', (100 * (gTM.max - PAPER.hi) / PAPER.hi).toFixed(2), '%');
console.log(`a = ${A_NM} nm: gap ${(A_NM / gTM.max).toFixed(1)} to ${(A_NM / gTM.min).toFixed(1)} nm, mid ${(A_NM / gTM.mid).toFixed(1)} nm`);
console.log('their 0.4174 operating point ->', (A_NM / 0.4174).toFixed(1), 'nm, inside our gap:', 0.4174 > gTM.min && 0.4174 < gTM.max);
console.log('a needed for a mid-gap of 1550 nm:', (gTM.mid * 1550).toFixed(1), 'nm, gap then', (gTM.mid * 1550 / gTM.max).toFixed(0), 'to', (gTM.mid * 1550 / gTM.min).toFixed(0), 'nm');

// ---- Figure 1: the TM band structure with the paper's gap edges on it
const nb = 5;
const series = Array.from({ length: nb }, (_, b) => ({ x: bp.x, y: bp.bands.map((r) => r[b]), kind: 'line', colour: 'var(--ink)', noLegend: true }));
const fig1 = chart({
  title: 'Square lattice of KNbO₃ rods: bands for E along the rods',
  xLabel: 'Wave vector along Γ – X – M – Γ', yLabel: 'Frequency ωa/2πc',
  desc: 'The five lowest photonic bands of a square lattice of rods of radius 0.2a and permittivity 6.2 in air, for the polarisation with the electric field along the rods. A complete gap runs from 0.379 to 0.464.',
  xDomain: [bp.x[0], bp.x[bp.x.length - 1]], yDomain: [0, 0.75],
  xTicks: bp.labels.map((l) => l.x), xFmt: (v) => bp.labels.find((l) => Math.abs(l.x - v) < 1e-9)?.label ?? '',
  series,
  bands: [], hlines: [{ y: PAPER.lo, text: 'paper 0.3784' }, { y: PAPER.hi, text: 'paper 0.4681' }],
  height: 300,
});

// ---- Figure 2: gap edges against rod radius
const rs = Array.from({ length: 31 }, (_, i) => 0.10 + 0.01 * i);
const map = gapMap(spec('TM', R_A, 6), rs, 6, 10).map((m) => ({ r: m.r, g: first(m.gaps) }));
const have = map.filter((m) => m.g);
console.log('gap vs radius:', have.map((m) => `${m.r.toFixed(2)}:${(100 * m.g.ratio).toFixed(1)}%`).join(' '));
const bestR = have.reduce((a, b) => (b.g.ratio > a.g.ratio ? b : a));
console.log('widest gap at r/a =', bestR.r.toFixed(2), `(${(100 * bestR.g.ratio).toFixed(2)} %)`);
const fig2 = chart({
  title: 'Where the gap lives as the rods grow',
  xLabel: 'Rod radius r / a', yLabel: 'Frequency ωa/2πc',
  desc: 'Upper and lower edges of the first complete gap against rod radius. The gap opens near r/a = 0.12, is widest near 0.23 and closes near 0.40.',
  xDomain: [0.10, 0.41], yDomain: [0.27, 0.52],
  series: [
    { name: 'Top of the gap', x: have.map((m) => m.r), y: have.map((m) => m.g.max), kind: 'line' },
    { name: 'Bottom of the gap', x: have.map((m) => m.r), y: have.map((m) => m.g.min), kind: 'line', colour: 'var(--c-tools)' },
  ],
  vlines: [{ x: R_A, text: 'paper' }],
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'bands', figure(fig1, 'Figure 1. The five lowest bands of the paper’s own geometry, worked out with the Photonic bands tool’s plane-wave expansion for the polarisation whose electric field runs along the rods. The dashed lines are the gap edges the paper reports; the tool puts them at 0.3793 and 0.4643.'));
md = inject(md, 'gapmap', figure(fig2, 'Figure 2. The first complete gap’s edges as the rods grow, for the same permittivity of 6.2. The paper’s r/a = 0.2 sits on the rising side: the widest gap for this material is near r/a = 0.23.'));
fs.writeFileSync(ART, md);
console.log('fig1', fig1.length, 'bytes; fig2', fig2.length, 'bytes');
