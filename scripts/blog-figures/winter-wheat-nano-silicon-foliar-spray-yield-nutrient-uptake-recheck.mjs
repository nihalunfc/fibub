// Figures for src/blog/discoveries/winter-wheat-nano-silicon-foliar-spray-yield-nutrient-uptake-recheck.md, made with the maths of
// the Fertiliser blend calculator (src/lib/sci/fertiliser.ts) and the Yield trial ANOVA (src/lib/sci/trialanova.ts, tInv from stats.ts).
// Run: node scripts/blog-figures/winter-wheat-nano-silicon-foliar-spray-yield-nutrient-uptake-recheck.mjs
import fs from 'node:fs';
import { blend, parseProduct, P2O5_PER_P, K2O_PER_K } from '../../src/lib/sci/fertiliser.ts';
import { tInv } from '../../src/lib/sci/stats.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/winter-wheat-nano-silicon-foliar-spray-yield-nutrient-uptake-recheck.md', import.meta.url);

// Values stated in Sindarov et al. (2026), Front. Sustain. Food Syst. 10: 1847020, doi:10.3389/fsufs.2026.1847020 (CC BY 4.0):
// five treatments (foliar dose 0, 100, 200, 300, 400 mL ha-1), grain/straw/biological yield (Mg ha-1) with the printed letters and LSD,
// grain N, P, K uptake (kg ha-1). NPK applied to every plot: N 180, P2O5 120, K2O 90 kg ha-1.
const DOSE = [0, 100, 200, 300, 400];
const T = {
  grain: { v: [5.15, 5.93, 6.03, 6.53, 6.23], l: ['e', 'c', 'c', 'a', 'b'], lsd: 0.19 },
  straw: { v: [6.10, 6.95, 7.03, 7.21, 7.30], l: ['d', 'b', 'b', 'a', 'a'], lsd: 0.27 },
  bio: { v: [11.25, 12.88, 13.06, 13.74, 13.53], l: ['d', 'c', 'b', 'a', 'ab'], lsd: 0.34 },
  hi: { v: [45.8, 46.0, 46.2, 47.5, 46.0], l: ['c', 'b', 'b', 'a', 'b'], lsd: 0.11 },
};
const UPT = { N: [115.9, 136.4, 141.1, 153.1, 146.4], P: [47.6, 54.9, 56.2, 59.1, 59.1], K: [158.6, 182.9, 186.8, 199.2, 194.8] };
const NC = [22.5, 23.0, 23.4, 23.45, 23.5]; // grain N, kg per Mg (the paper's 'requirement per Mg grain' table)

// 1. Do the printed letters agree with the printed LSD? A pair that shares a letter must differ by no more than the LSD.
const share = (a, b) => [...a].some((c) => b.includes(c));
const mism = {};
for (const [k, o] of Object.entries(T)) {
  mism[k] = [];
  for (let i = 0; i < 5; i++) for (let j = i + 1; j < 5; j++) {
    const d = Math.abs(o.v[i] - o.v[j]), sameLetter = share(o.l[i], o.l[j]);
    if (sameLetter && d > o.lsd + 0.005) mism[k].push(`${DOSE[i]} vs ${DOSE[j]}: ${d.toFixed(2)} > LSD but share a letter`);
    if (!sameLetter && d < o.lsd - 0.005) mism[k].push(`${DOSE[i]} vs ${DOSE[j]}: ${d.toFixed(2)} < LSD but letters differ`);
  }
}
// 2. Arithmetic checks.
const hi = T.grain.v.map((g, i) => 100 * g / T.bio.v[i]);
const gain = 100 * (T.grain.v[3] / T.grain.v[0] - 1);
const nUp = T.grain.v.map((g, i) => g * NC[i]);
const perMg = (u) => u.map((x, i) => x / T.grain.v[i]);
// 3. Applied vs taken up.
const Papplied = 120 / P2O5_PER_P, Kapplied = 90 / K2O_PER_K;
const pct = (u, a) => u.map((x) => 100 * x / a);
// 4. Blend for the applied rates with three common products (no prices: lightest blend).
const prods = ['Urea, 46-0-0', 'DAP, 18-46-0', 'Muriate of potash, 0-0-60'].map(parseProduct);
const bl = blend(prods, [180, 120, 90, null]);
// 5. What the LSD implies for the error, if it came from one 5-treatment, 3-block randomised block trial (our assumption; the paper pools two seasons).
const t8 = tInv(0.975, 8), sed = T.grain.lsd / t8, mse = sed * sed * 3 / 2, mean5 = T.grain.v.reduce((s, x) => s + x, 0) / 5;
const cv = 100 * Math.sqrt(mse) / mean5;
const t16 = tInv(0.975, 16), cv16 = 100 * Math.sqrt((T.grain.lsd / t16) ** 2 * 3 / 2) / mean5;
const t4 = tInv(0.975, 4);

const r2 = (v) => +v.toFixed(2);
console.log(JSON.stringify({ mism, hi: hi.map((x) => +x.toFixed(1)), gain: +gain.toFixed(1), nUp: nUp.map((x) => +x.toFixed(1)),
  Nperc: pct(UPT.N, 180).map(Math.round), Pper: pct(UPT.P, Papplied).map(Math.round), PperP2O5: pct(UPT.P, 120).map(Math.round), Kper: pct(UPT.K, Kapplied).map(Math.round), KperK2O: pct(UPT.K, 90).map(Math.round),
  Papplied: r2(Papplied), Kapplied: r2(Kapplied), perMgP: perMg(UPT.P).map(r2), perMgK: perMg(UPT.K).map(r2), perMgN: perMg(UPT.N).map(r2),
  blend: bl.x.map((x) => +x.toFixed(1)), supplied: bl.supplied.map((x) => +x.toFixed(1)), exact: bl.exact, t8: +t8.toFixed(3), sed: +sed.toFixed(3), mse: +mse.toFixed(4), cv: +cv.toFixed(2), cv16: +cv16.toFixed(2), t4: +t4.toFixed(3),
  lsdMultipleOfSE: 0 }));

const fig1 = chart({
  title: 'Winter wheat grain yield against foliar dose', xLabel: 'Foliar spray (mL per hectare)', yLabel: 'Grain (Mg per hectare)',
  series: [{ name: 'Grain, as printed', kind: 'dots', x: DOSE, y: T.grain.v, size: 4, errors: T.grain.v.map(() => T.grain.lsd / 2) }, { name: '', noLegend: true, kind: 'line', x: DOSE, y: T.grain.v, colour: 'var(--c-blog)' }],
  xDomain: [-20, 420], yDomain: [4.8, 7], xTicks: DOSE,
  desc: `Grain yield rises from ${T.grain.v[0]} Mg per hectare with no spray to ${T.grain.v[3]} at 300 mL per hectare and falls to ${T.grain.v[4]} at 400. Each bar is as long as the paper's least significant difference of ${T.grain.lsd}.`, height: 270,
});
const fig2 = chart({
  title: 'Grain uptake as a share of the fertiliser applied', xLabel: 'Foliar spray (mL per hectare)', yLabel: 'Uptake ÷ applied (%)',
  series: [
    { name: 'N (180 kg N)', kind: 'line', x: DOSE, y: pct(UPT.N, 180) },
    { name: 'P (as P, 52.4 kg)', kind: 'line', x: DOSE, y: pct(UPT.P, Papplied) },
    { name: 'K (as K, 74.7 kg)', kind: 'line', x: DOSE, y: pct(UPT.K, Kapplied) },
  ],
  xDomain: [0, 400], yDomain: [50, 280], xTicks: DOSE, hlines: [{ y: 100, text: 'uptake = applied' }],
  desc: 'Nutrient uptake printed in the paper divided by the nutrient applied, taking the printed P and K as elemental. N stays under 100 per cent; P is near or just over 100 per cent; K is more than twice what was applied, so the soil supplied the rest.', height: 280,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'yield', figure(fig1, 'Figure 1. Grain yield at each foliar dose, as printed in the paper. Each vertical bar is as long as the paper\'s least significant difference (LSD, 0.19 Mg per hectare): two means closer together than one bar length are not significantly different.'));
  md = inject(md, 'balance', figure(fig2, 'Figure 2. Grain nutrient uptake from the paper divided by the nutrient applied (N 180, P2O5 120 and K2O 90 kg per hectare, converted to elemental P and K with the tool\'s factors). Our recomputation, reading the printed P and K as elemental.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
