// Figures for src/blog/discoveries/ruo2-quantum-oscillation-areas-brillouin-zone-ceiling.md, made with the maths of
// the Brillouin zone viewer (src/lib/sci/phbz.ts: primitive, reciprocal, wsCell3, wsCell2, highSym, toCart).
// Run: node scripts/blog-figures/ruo2-quantum-oscillation-areas-brillouin-zone-ceiling.mjs
import fs from 'node:fs';
import { primitive, reciprocal, wsCell3, wsCell2, highSym, toCart, norm } from '../../src/lib/sci/phbz.ts';
import { chart, figure, inject, watermark, COLOURS } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/ruo2-quantum-oscillation-areas-brillouin-zone-ceiling.md', import.meta.url);

// Inputs from the paper: Wu, Z. et al. (2025), Fermi Surface of RuO2 Measured by Quantum Oscillations,
// Physical Review X (2025), doi:10.1103/5js8-2hj8 (CC BY 4.0). Appendix C lattice parameters, rounded to the five
// figures a reader would type in; Table I frequencies (kT) and cyclotron masses (electron masses), H parallel to [001].
const a = 4.4968, c = 3.1049;
const ROWS = [
  { label: 'α', F: 0.82, m: 2.3, sd: 0.3, p: 1, branch: 'α' },
  { label: '2α', F: 1.63, m: 5, sd: 1, p: 2, branch: 'α' },
  { label: 'β', F: 6.46, m: 6.6, sd: 0.5, p: 1, branch: 'β' },
  { label: '2β', F: 12.9, m: 11, sd: 1, p: 2, branch: 'β' },
  { label: '3β', F: 19.4, m: null, sd: null, p: 3, branch: 'β' },
  { label: 'γ', F: 8.95, m: 2.5, sd: 0.2, p: 1, branch: 'γ' },
  { label: '2γ', F: 17.9, m: 5.3, sd: 0.1, p: 2, branch: 'γ' },
  { label: '3γ', F: 26.8, m: 7.8, sd: 0.3, p: 3, branch: 'γ' },
  { label: '4γ', F: 35.7, m: 9.8, sd: 0.3, p: 4, branch: 'γ' },
  { label: '5γ', F: 44.7, m: 12, sd: 1, p: 5, branch: 'γ' },
  { label: '6γ', F: 53.6, m: 13, sd: 2, p: 6, branch: 'γ' },
  { label: '7γ', F: 62.6, m: null, sd: null, p: 7, branch: 'γ' },
  { label: '8γ', F: 71.5, m: null, sd: null, p: 8, branch: 'γ' },
];

// Zone geometry, from the tool's own maths.
const A3 = primitive('tet', { a, c });
const { B, vol } = reciprocal(A3);
const zone3 = wsCell3(B);
const { B: B2 } = reciprocal(primitive('square', { a }));
const cross = wsCell2(B2[0], B2[1]);          // the (001) section of the zone through Γ
const points = highSym('tet').map(([n, f]) => [n, norm(toCart(B, f))]);

// Onsager: A_k = (2π e / ħ) F.  CODATA e and ħ; 1 m^-2 = 1e-20 Å^-2.
const E = 1.602176634e-19, HBAR = 1.054571817e-34;
const K = (2 * Math.PI * E) / HBAR * 1e-20;   // Å^-2 per tesla
const areaOf = (F_kT) => K * F_kT * 1000;
const Fceil = cross.area / K;                 // largest closed orbit that fits in one zone section
const kBound = Math.PI / a;                   // half-width of the square section
const Fcirc = (Math.PI * kBound * kBound) / K; // largest circular orbit that fits

const rows = ROWS.map((r) => {
  const Ak = areaOf(r.F);
  return { ...r, Ak, pc: (100 * Ak) / cross.area, kF: Math.sqrt(Ak / Math.PI), fits: Ak <= cross.area };
});
const fund = Object.fromEntries(rows.filter((r) => r.p === 1).map((r) => [r.branch, r]));

// --- Figure 1: Onsager area of every printed frequency against the zone section -------------------------------
const f1 = rows.filter((r) => r.p === 1), hm = rows.filter((r) => r.p > 1);
const fig1 = chart({
  title: 'Every printed frequency as a share of the zone section',
  xLabel: 'Quantum oscillation frequency (kT)', yLabel: 'Orbit area ÷ (001) zone section (%)',
  series: [
    { name: 'Fundamentals α, β, γ', kind: 'dots', x: f1.map((r) => r.F), y: f1.map((r) => +r.pc.toFixed(2)), size: 4.5 },
    { name: 'Higher harmonics', kind: 'dots', x: hm.map((r) => r.F), y: hm.map((r) => +r.pc.toFixed(2)), size: 3.2 },
  ],
  xDomain: [0, 76], yDomain: [0, 380],
  hlines: [
    { y: 100, text: 'whole zone section: 20.45 kT' },
    { y: 78.54, text: 'largest circle that fits: 16.06 kT' },
  ],
  desc: `The Onsager area of each frequency in the paper's Table I, as a percentage of the (001) section of the Brillouin zone worked out from the paper's own lattice parameters. The three fundamentals sit at ${f1.map((r) => r.pc.toFixed(0)).join(', ')} per cent; the harmonics from 3γ up exceed the whole section.`,
  height: 300,
});

// --- Figure 2: the harmonic mass rule ------------------------------------------------------------------------
const withM = rows.filter((r) => r.m !== null);
const byBranch = ['α', 'β', 'γ'].map((b, i) => {
  const s = withM.filter((r) => r.branch === b);
  return { name: `${b} series`, kind: 'dots', x: s.map((r) => r.p), y: s.map((r) => +(r.m / r.p).toFixed(3)), errors: s.map((r) => +(r.sd / r.p).toFixed(3)), size: 4, colour: COLOURS[i] };
});
const fig2 = chart({
  title: 'Cyclotron mass divided by harmonic order',
  xLabel: 'Harmonic order p', yLabel: 'mₚ ÷ p (electron masses)',
  series: byBranch, xDomain: [0.6, 6.4], yDomain: [1.6, 7.4], xTicks: [1, 2, 3, 4, 5, 6],
  hlines: [{ y: fund['β'].m, text: 'β fundamental 6.6' }, { y: fund['γ'].m, text: 'γ fundamental 2.5' }],
  desc: 'For a true harmonic the Lifshitz-Kosevich temperature factor gives p times the fundamental mass, so this ratio should be flat. The gamma series is flat across five harmonics; 2 beta falls 2.2 standard deviations below its fundamental.',
  height: 290,
});

// --- Figure 3: the zone section with the three fundamental orbits drawn to scale ------------------------------
const W = 460, H = 340, cx = W / 2, cy = 152, S = 95 / kBound; // 95 px per Å^-1 ... set from the zone half-width
const px = (k) => cx + k * S, py = (k) => cy - k * S;
const sq = cross.vertices.map(([x, y]) => `${px(x).toFixed(1)},${py(y).toFixed(1)}`).join(' ');
const orbits = ['α', 'β', 'γ'].map((b, i) => {
  const r = fund[b];
  return `<circle cx="${cx}" cy="${cy}" r="${(r.kF * S).toFixed(1)}" style="fill:none;stroke:${COLOURS[i]};stroke-width:2"/>`
    + `<text x="${cx + 4}" y="${(py(r.kF) + 13).toFixed(1)}" style="fill:${COLOURS[i]};font-weight:600">${b}</text>`;
}).join('');
const fig3 = `<svg class="blog-fig" viewBox="0 0 ${W} ${H}" role="img" aria-label="The square (001) section of the RuO2 Brillouin zone with the three fundamental orbits drawn as circles of the same area" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;font:13px system-ui,sans-serif">`
  + `<title>The (001) zone section and the three fundamental orbits</title>`
  + `<text x="14" y="18" style="fill:var(--ink);font-weight:600;font-size:14px">The zone section, and circles of the measured areas</text>`
  + `<polygon points="${sq}" style="fill:none;stroke:var(--muted);stroke-width:1.5"/>`
  + `<line x1="${px(-kBound)}" x2="${px(kBound)}" y1="${cy}" y2="${cy}" style="stroke:var(--line)"/>`
  + `<line x1="${cx}" x2="${cx}" y1="${py(-kBound)}" y2="${py(kBound)}" style="stroke:var(--line)"/>`
  + orbits
  + `<text x="${cx}" y="${(py(kBound) - 8).toFixed(1)}" text-anchor="middle" style="fill:var(--muted)">X at ${points.find(([n]) => n === 'X')[1].toFixed(3)} Å⁻¹</text>`
  + `<text x="${(px(kBound) + 4).toFixed(1)}" y="${(py(kBound) + 14).toFixed(1)}" style="fill:var(--muted)">M ${points.find(([n]) => n === 'M')[1].toFixed(3)}</text>`
  + `<text x="14" y="${H - 44}" style="fill:var(--muted)">Section area ${cross.area.toFixed(4)} Å⁻², from a = ${a} Å</text>`
  + `<text x="14" y="${H - 28}" style="fill:var(--muted)">Circles have the Onsager areas of α, β and γ: ${['α', 'β', 'γ'].map((b) => fund[b].Ak.toFixed(3)).join(', ')} Å⁻²</text>`
  + watermark(W, H) + `</svg>`;

const out = {
  cellVolume: +vol.toFixed(4), zoneVolume: +zone3.volume.toFixed(5), byFormula: +(((2 * Math.PI) ** 3) / vol).toFixed(5),
  faces: zone3.faces.length, corners: zone3.vertices.length, edges: zone3.edges.length,
  sectionArea: +cross.area.toFixed(6), points: points.map(([n, d]) => [n, +d.toFixed(5)]),
  onsager: +K.toExponential(6), oneInvAngstrom: Math.round(1 / K), Fceil: Math.round(Fceil), Fcirc: Math.round(Fcirc),
  rows: rows.map((r) => ({ label: r.label, F: r.F, area: +r.Ak.toFixed(4), pc: +r.pc.toFixed(2), kF: +r.kF.toFixed(4), fits: r.fits })),
  massTest: withM.filter((r) => r.p > 1).map((r) => ({ label: r.label, want: +(r.p * fund[r.branch].m).toFixed(2), got: r.m, sd: r.sd, sigma: +((r.m - r.p * fund[r.branch].m) / r.sd).toFixed(2) })),
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'areas', figure(fig1, `Figure 1. Each frequency in the paper's Table I turned into a k-space area with the Onsager relation, divided by the (001) section of the Brillouin zone that the Brillouin zone viewer's maths builds from the paper's own lattice parameters. The dashed lines are the two geometric ceilings: the whole section (${(Fceil / 1000).toFixed(2)} kT) and the largest circle that fits inside it (${(Fcirc / 1000).toFixed(2)} kT).`));
  md = inject(md, 'masses', figure(fig2, 'Figure 2. The cyclotron mass of each harmonic divided by its order. A genuine harmonic should land on its fundamental, because the Lifshitz-Kosevich temperature damping of the p-th harmonic goes as p times the mass. Bars are the paper\'s own uncertainties divided by p.'));
  md = inject(md, 'section', figure(fig3, `Figure 3. The square (001) section of the zone, drawn from the Brillouin zone viewer's own Wigner-Seitz construction, with circles of the same area as the measured α, β and γ orbits. Real orbits are not circular; the circles only show how much of the zone each area takes.`));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
