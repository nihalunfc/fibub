// Figures for src/blog/discoveries/pickled-cucumber-6-percent-cover-brine-equilibrates-to-3-percent.md, made with the
// maths of the Brine calculator (src/lib/sci/brine.ts) and fibub's formula parser (src/lib/sci/chem.ts).
// Run: node scripts/blog-figures/pickled-cucumber-6-percent-cover-brine-equilibrates-to-3-percent.mjs
import fs from 'node:fs';
import { saltForBrine, brineStrength, equilibrium, salFromPct, saltToAdd, SATURATED_PCT } from '../../src/lib/sci/brine.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/pickled-cucumber-6-percent-cover-brine-equilibrates-to-3-percent.md', import.meta.url);

// From the paper: Yousefi, Arianfar, Hakimzadeh and Rafe (2025), Foods 14(3): 336, doi:10.3390/foods14030336 (CC BY 4.0).
// 0.4 kg of cucumbers per container, covered 1:1 with a "1 M (6 %)" NaCl brine carrying 0.15 % acetic acid, 1 ppm
// potassium sorbate and 0.01 % EDTA, plus one added salt at 50 to 400 ppm. The components are stated to have
// equilibrated to about 50 % of the initial brine concentrations.
const CUKE_G = 400, COVER_PCT = 6;
// OUR ASSUMPTION: the 6 % is by weight of the brine (salt + water), the stronger of the two readings.
const WATER_G = 376, SALT_G = saltForBrine(WATER_G, COVER_PCT, 'total'); // 24.0 g in 376 g of water = 400 g of brine
const BRINE_G = SALT_G + WATER_G;

const strength = brineStrength(SALT_G, WATER_G);
// A 1:1 pack: the same salt spread through cucumbers + brine.
const finalPct = (coverPct, cukeG, brineG) => {
  const w = brineG * (1 - coverPct / 100), s = saltForBrine(w, coverPct, 'total');
  return (100 * s) / (cukeG + brineG);
};
// The equilibrium-brine percentage (salt as % of vegetables + water) that delivers the same salt.
const eqPct = (100 * SALT_G) / (CUKE_G + WATER_G);
const eq = equilibrium(CUKE_G, WATER_G, eqPct);

// Figure 1: where a cover brine finishes, against how much of the jar is brine.
const SHARE = Array.from({ length: 91 }, (_, i) => 1 / 3 + (i * (0.75 - 1 / 3)) / 90); // brine / (cucumber + brine)
const fig1 = chart({
  title: 'Where a cover brine finishes, by how tightly the jar is packed',
  xLabel: 'Brine as a share of the jar by weight', yLabel: 'Salt once it has evened out (%)',
  series: [4, 6, 8].map((p) => ({ name: `${p} % cover brine`, kind: 'line', x: SHARE, y: SHARE.map((f) => +finalPct(p, 1 - f, f).toFixed(4)) })),
  xDomain: [1 / 3, 0.75], yDomain: [1, 6.2],
  vlines: [{ x: 0.5, text: '1:1 pack' }],
  xFmt: (v) => v.toFixed(2),
  desc: 'The salt a jar finishes at, against the share of the jar that is cover brine, for cover brines of 4, 6 and 8 per cent. At a 1 to 1 pack every cover brine ends at exactly half its strength.',
  height: 280,
});

// Figure 2: the two bases for a brine percentage, as salt per 100 g of water.
const PCTS = Array.from({ length: 106 }, (_, i) => i * 0.25); // 0 to 26.25 %
const fig2 = chart({
  title: 'Salt per 100 g of water, on the two bases',
  xLabel: 'Brine strength typed in (%)', yLabel: 'Salt per 100 g of water (g)',
  series: [
    { name: 'Per cent of the brine', kind: 'line', x: PCTS, y: PCTS.map((p) => +saltForBrine(100, p, 'total').toFixed(4)) },
    { name: 'Per cent of the water', kind: 'line', x: PCTS, y: PCTS.map((p) => +saltForBrine(100, p, 'water').toFixed(4)) },
  ],
  xDomain: [0, 26.4], yDomain: [0, 38],
  vlines: [{ x: COVER_PCT, text: "the paper's 6 %" }],
  desc: 'Salt needed per 100 grams of water against the brine strength typed in, on the per-cent-of-brine and per-cent-of-water bases. At 6 per cent they are 6.38 and 6.00 grams; by saturation they are 35.9 and 26.4.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'ratio', figure(fig1, `Figure 1. The strength a jar of cucumbers settles at, against how much of the jar is cover brine, worked out with the Brine calculator's maths. The dashed line is the paper's 1:1 pack, where a 6 % cover brine finishes at exactly 3 %. Not the paper's measurements.`));
md = inject(md, 'twobases', figure(fig2, `Figure 2. The same brine percentage, weighed two ways: salt as a share of the whole brine, or as a share of the water. The gap grows with strength, from 6 % apart at the paper's 6 % brine to 36 % apart at saturation.`));
fs.writeFileSync(ART, md);

const mm = (f) => molarMass(parseFormula(f));
console.log(`cover brine: ${SALT_G.toFixed(1)} g salt + ${WATER_G} g water = ${BRINE_G} g at ${strength.pctTotal.toFixed(2)} % of brine, ${strength.pctWater.toFixed(3)} % of water, ${strength.sal.toFixed(4)} SAL`);
console.log('salt per 100 g water:', saltForBrine(100, 6, 'total').toFixed(3), '(of brine)', saltForBrine(100, 6, 'water').toFixed(3), '(of water)');
console.log('6 % of 376 g water on the water basis:', (376 * 0.06).toFixed(2), 'g');
console.log('1 M as % w/v:', (mm('NaCl') / 10).toFixed(3), '; 6 % w/w in mol per kg of brine:', (60 / mm('NaCl')).toFixed(4), '; 1 M at 1.04 g/mL:', (1 / 1.04).toFixed(4), 'mol/kg');
console.log('final at 1:1 for 4, 6, 8 % cover:', [4, 6, 8].map((p) => +finalPct(p, 400, 400).toFixed(4)));
console.log(`equilibrium brine that matches: ${eqPct.toFixed(4)} % -> ${eq.salt.toFixed(2)} g salt, ${eq.ofAll.toFixed(3)} % of everything`);
console.log('equilibrium at 6 % of veg + water:', equilibrium(CUKE_G, WATER_G, 6).salt.toFixed(2), 'g salt');
console.log('salt to take 400 g of 3 % brine back to 6 %:', saltToAdd(400, 3, 6).toFixed(2), 'g');
console.log('saturation, per 100 g of water:', saltForBrine(100, SATURATED_PCT, 'total').toFixed(2), '(of brine)', saltForBrine(100, SATURATED_PCT, 'water').toFixed(2), '(of water)');
console.log('salinometer: 6 % =', salFromPct(6).toFixed(2), 'SAL; 3 % =', salFromPct(3).toFixed(2), 'SAL; saturation', SATURATED_PCT, '% = 100 SAL');
console.log('100 ppm as mmol/kg:', [['CaCl2', 'CaCl2'], ['CaCl2 dihydrate', 'CaCl2(H2O)2'], ['Ca2+', 'Ca'], ['MgCl2', 'MgCl2']].map(([n, f]) => `${n} ${(100 / mm(f)).toFixed(3)}`).join(', '));
console.log('calcium as a share of the salt load:', ((100 / mm('CaCl2') / 1000) / (60 / mm('NaCl')) * 100).toFixed(4), '%');
