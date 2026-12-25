// Figures for src/blog/discoveries/pelmo-cloning-vector-equal-mass-ligations-molar-ratio-falls-tenfold.md, made with
// the maths of the Ligation calculator (src/lib/sci/ligation.ts: pmol, ngOf, insertNgSimple, reaction) and the molar
// masses of the DNA concentration tool (src/lib/sci/nucconc.ts: molarMass).
// Run: node scripts/blog-figures/pelmo-cloning-vector-equal-mass-ligations-molar-ratio-falls-tenfold.mjs
import fs from 'node:fs';
import { pmol, ngOf, insertNgSimple, reaction } from '../../src/lib/sci/ligation.ts';
import { molarMass } from '../../src/lib/sci/nucconc.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pelmo-cloning-vector-equal-mass-ligations-molar-ratio-falls-tenfold.md', import.meta.url);

// From the paper: Ramos et al. (2017), AMB Express 7: 26, doi:10.1186/s13568-017-0324-2 (CC BY 4.0).
// pELMO 3306 bp; insert ligations with 50 ng of linearised vector and 50 ng of each purified PCR product;
// the commercial comparison vector run at a stated 3:1 insert-to-vector ratio.
const VEC = 3306, NG = 50, KIT = 3;
const INSERTS = [
  { name: 'csp', bp: 246 },
  { name: 'nc5', bp: 350, eff: 90, effKit: 71 },
  { name: 'msp1', bp: 512 },
  { name: 'arnp', bp: 597, eff: 80, effKit: 50 },
  { name: 'eba-175 II', bp: 891 },
  { name: 'ron4 (2.3 kb)', bp: 2300, eff: 50, effKit: 30 },
  { name: 'ron4 (2657 bp)', bp: 2657 },
];
const ratioAt = (bp) => pmol(NG, bp) / pmol(NG, VEC);

const bps = Array.from({ length: 141 }, (_, i) => 200 + i * 20);

// --- Figure 1: the molar ratio equal masses deliver, against insert length.
const fig1 = chart({
  title: 'What 50 ng of vector and 50 ng of insert really mix',
  xLabel: 'Insert length (bp)', yLabel: 'Insert : vector molar ratio',
  series: [
    { name: 'Equal masses (the in-house vector)', kind: 'line', x: bps, y: bps.map(ratioAt) },
    { name: 'Held at 3:1 (the commercial vector)', kind: 'line', x: bps, y: bps.map(() => KIT), dash: '4 4' },
    { name: '', noLegend: true, kind: 'dots', x: INSERTS.map((i) => i.bp), y: INSERTS.map((i) => ratioAt(i.bp)), size: 3.6, colour: 'var(--ink)' },
  ],
  xDomain: [200, 3000], yDomain: [0, 14],
  vlines: [{ x: 1102, text: '1,102 bp: equal mass is 3:1', dy: 14 }],
  desc: `Equal nanogram amounts give a molar ratio of ${ratioAt(246).toFixed(1)}:1 at 246 bp and ${ratioAt(2657).toFixed(2)}:1 at 2,657 bp against a 3,306 bp vector. Only a 1,102 bp insert gets 3:1 that way.`,
  height: 300,
});

// --- Figure 2: the insert mass that would hold a 3:1 ratio.
const fig2 = chart({
  title: 'Insert mass needed to hold a 3:1 molar ratio',
  xLabel: 'Insert length (bp)', yLabel: 'Insert (ng)',
  series: [
    { name: 'For 3:1 against 50 ng of a 3,306 bp vector', kind: 'line', x: bps, y: bps.map((bp) => insertNgSimple(NG, VEC, bp, KIT)) },
    { name: 'Flat 50 ng, as used', kind: 'line', x: bps, y: bps.map(() => NG), dash: '4 4' },
    { name: '', noLegend: true, kind: 'dots', x: INSERTS.map((i) => i.bp), y: INSERTS.map((i) => insertNgSimple(NG, VEC, i.bp, KIT)), size: 3.6, colour: 'var(--ink)' },
  ],
  xDomain: [200, 3000], yDomain: [0, 145],
  desc: `A 3:1 molar ratio needs ${insertNgSimple(NG, VEC, 350, KIT).toFixed(1)} ng of a 350 bp insert and ${insertNgSimple(NG, VEC, 2300, KIT).toFixed(1)} ng of a 2.3 kb one, against the flat 50 ng used.`,
  height: 290,
});

// --- Figure 3: reported cloning efficiency against the molar ratio each reaction actually ran at.
const withEff = INSERTS.filter((i) => i.eff !== undefined);
const fig3 = chart({
  title: 'Reported cloning efficiency against the ratio delivered',
  xLabel: 'Insert : vector molar ratio in the reaction', yLabel: 'Cloning efficiency (%)',
  series: [
    { name: 'In-house vector (equal masses)', kind: 'dots', x: withEff.map((i) => ratioAt(i.bp)), y: withEff.map((i) => i.eff), size: 4.5 },
    { name: 'Commercial vector (held at 3:1)', kind: 'dots', x: withEff.map(() => KIT), y: withEff.map((i) => i.effKit), size: 4.5 },
  ],
  xDomain: [0, 11], yDomain: [10, 100],
  desc: `The in-house vector's three reported inserts ran at ${withEff.map((i) => ratioAt(i.bp).toFixed(1)).join(', ')}:1 while the commercial vector was held at 3:1, so insert length and molar ratio fall together in one arm only.`,
  height: 290,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ratio', figure(fig1, `Figure 1. The molar insert:vector ratio that equal nanogram amounts deliver against a 3,306 bp vector, worked out by the Ligation calculator's own molar masses. Dots are the paper's seven stated insert lengths; the dashed line is the 3:1 ratio the commercial comparison vector was held at.`));
md = inject(md, 'mass', figure(fig2, `Figure 2. The insert mass that would have held a 3:1 molar ratio for each length, against the flat 50 ng actually used. The two cross at 1,102 bp.`));
md = inject(md, 'efficiency', figure(fig3, `Figure 3. The paper's reported cloning efficiencies plotted against the molar ratio each reaction ran at, as recomputed by the tool. The commercial vector's three points sit on one ratio by design; the in-house vector's spread over a factor of 6.6 is a side effect of using equal masses.`));
fs.writeFileSync(ART, md);

console.log('vector molar mass', molarMass('ds', VEC), 'fmol in 50 ng', (pmol(NG, VEC) * 1000).toFixed(2));
for (const i of INSERTS) console.log(i.name, i.bp, 'ratio', ratioAt(i.bp).toFixed(3), 'ng for 3:1', insertNgSimple(NG, VEC, i.bp, KIT).toFixed(2), 'tool ng', ngOf(pmol(NG, VEC) * KIT, i.bp).toFixed(2));
console.log('spread', (ratioAt(246) / ratioAt(2657)).toFixed(3), 'mass spread 350 to 2300', (insertNgSimple(NG, VEC, 2300, KIT) / insertNgSimple(NG, VEC, 350, KIT)).toFixed(2));
console.log('ccdB 1:1 on 100 ng pUC18', insertNgSimple(100, 2686, 659, 1).toFixed(2), 'bp lost', 2686 + 659 - VEC);
{
  const r10 = reaction([{ name: 'pELMO', bp: VEC, conc: 50, ratio: 1 }, { name: 'ron4', bp: 2657, conc: 20, ratio: KIT }], NG, { total: 10, bufferFraction: 0.5, enzyme: 1 });
  const r20 = reaction([{ name: 'pELMO', bp: VEC, conc: 50, ratio: 1 }, { name: 'ron4', bp: 2657, conc: 20, ratio: KIT }], NG, { total: 20, bufferFraction: 0.1, enzyme: 1 });
  console.log('10 uL: room', r10.room, 'fits', r10.fits, 'maxVector', r10.maxVectorNg.toFixed(1), 'total ng', r10.totalNg.toFixed(2), 'ng per uL of room', (r10.totalNg / r10.room).toFixed(2));
  console.log('20 uL: room', r20.room, 'fits', r20.fits, 'water', r20.water.toFixed(2), 'maxVector', r20.maxVectorNg.toFixed(1));
}
console.log('fig sizes (bytes):', fig1.length, fig2.length, fig3.length);
