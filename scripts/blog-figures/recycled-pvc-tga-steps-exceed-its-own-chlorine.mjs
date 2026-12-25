// Figures for src/blog/discoveries/recycled-pvc-tga-steps-exceed-its-own-chlorine.md, made with the maths of the
// DSC TGA analyser (src/lib/sci/thermal.ts: tga(), its DTG and step finder) and the Molar mass calculator
// (src/lib/sci/chem.ts: parseFormula, molarMass).
// Run: node scripts/blog-figures/recycled-pvc-tga-steps-exceed-its-own-chlorine.mjs
import fs from 'node:fs';
import { prep, tga } from '../../src/lib/sci/thermal.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/recycled-pvc-tga-steps-exceed-its-own-chlorine.md', import.meta.url);
const M = (s) => molarMass(parseFormula(s));

// --- Inputs stated in the paper (Ait khouya et al. 2025, E3S Web Conf. 601: 00104, CC BY 4.0) ---
// Step losses and peak temperatures, the char residue, the PVC and mineral shares and the CaCO3 share.
const STEP1 = { loss: 68.0, Tp: 308.7 };     // "dehydrochlorination"
const STEP3 = { loss: 12.6, Tp: 450 };       // "cracking of dehydrochlorinated PVC"; temperature is OUR assumption
const STEP2 = { loss: 3.0, Tp: 693.37 };     // "calcium carbonate"
const RESIDUE = 16.4, PVC = 80.6, MINERAL = 19.4, CACO3 = 6.8;

// --- Stoichiometry, from molar masses only ---
const fHCl = M('HCl') / M('C2H3Cl');          // HCl share of one vinyl chloride unit
const fCO2 = M('CO2') / M('CaCO3');           // CO2 share of calcite
const hclMax = PVC * fHCl;                    // the most HCl 80.6 % PVC can give, in % of the whole sample
const polyene = PVC - hclMax;                 // the (CH)n left after full dehydrochlorination
const pvcNeeded = STEP1.loss / fHCl;          // PVC content that would make step 1 pure HCl

// --- The curve the paper's three steps imply (OUR reconstruction, not the paper's trace) ---
// Logistic steps at the stated peak temperatures. Widths are ours: 9 and 14 degC for the two organic steps and
// 6 degC for the carbonate step, which is what the tool's DTG threshold needs to see it at all (see below).
const SHAPE = [
  { c: STEP1.Tp, w: 9, l: STEP1.loss },
  { c: STEP3.Tp, w: 14, l: STEP3.loss },
  { c: STEP2.Tp, w: 6, l: STEP2.loss },
];
const S = (T, c, w) => 1 / (1 + Math.exp(-(T - c) / w));
const massPct = (T, shape = SHAPE) => 100 - shape.reduce((s, k) => s + k.l * S(T, k.c, k.w), 0);
const grid = (dT) => { const T = []; for (let t = 30; t <= 900 + 1e-9; t += dT) T.push(+t.toFixed(1)); return T; };

const T1 = grid(1), mg1 = T1.map((t) => +((10 * massPct(t)) / 100).toFixed(4));
const res = tga(prep(T1, mg1), 6, 0.5);
// Thin the 1 degC arrays to every 3rd point for the charts, so each SVG stays well under 12 kB.
const thin = (a) => a.filter((_, i) => i % 3 === 0);

// --- Chart 1: the reconstructed mass curve, with the steps the tool recovers ---
const fig1 = figure(
  chart({
    title: 'Recycled PVC: the mass curve the paper’s three steps imply',
    xLabel: 'Temperature (°C)', yLabel: 'Mass remaining (%)',
    xDomain: [30, 900], yDomain: [0, 105],
    series: [{ name: 'Reconstructed TGA', x: thin(T1), y: thin(T1.map((t) => massPct(t))) }],
    hlines: [{ y: RESIDUE, text: `residue ${RESIDUE} %` }],
    vlines: res.steps.map((s, i) => ({ x: s.Tpeak, text: `${s.loss.toFixed(1)} %`, dy: i * 16 })),
    desc: 'A reconstructed thermogravimetric curve falling from 100 per cent to 16.4 per cent in three steps, near 309, 450 and 693 degrees Celsius.',
  }),
  'Figure 2. The mass curve implied by the paper’s three printed step losses and its 16.4 % residue (our reconstruction, not the paper’s trace). The dashed lines mark the peak temperature and loss the DSC TGA analyser’s step finder recovers from it.',
);

// --- Chart 2: step 1 against the chlorine ceiling ---
const xs = []; for (let w = 55; w <= 125; w += 5) xs.push(w);
const fig2 = figure(
  chart({
    title: 'How much HCl a PVC content can give',
    xLabel: 'PVC in the sample (weight %)', yLabel: 'Mass loss as HCl (% of sample)',
    xDomain: [55, 125], yDomain: [30, 75],
    series: [
      { name: 'All the chlorine, as HCl', x: xs, y: xs.map((w) => w * fHCl) },
      { name: 'The paper’s step 1', x: [PVC], y: [STEP1.loss], kind: 'dots', size: 4.5 },
    ],
    hlines: [{ y: STEP1.loss, text: 'step 1 = 68.0 %' }],
    vlines: [{ x: PVC, text: '80.6 % PVC', left: true }, { x: pvcNeeded, text: `${pvcNeeded.toFixed(1)} % needed`, dy: 16 }],
    desc: 'A straight line giving the maximum hydrogen chloride loss for each PVC content. The paper point at 80.6 per cent PVC and 68 per cent loss lies well above the line.',
  }),
  `Figure 1. The straight line is all the chlorine in the polymer leaving as HCl, ${(100 * fHCl).toFixed(2)} % of the PVC mass. At the paper’s own 80.6 % PVC the ceiling is ${hclMax.toFixed(1)} %, so its 68.0 % first step sits above it; 68.0 % of HCl would need ${pvcNeeded.toFixed(1)} % PVC.`,
);

// --- Chart 3: the DTG, and why a small step next to a large one disappears ---
const dtgOf = (w3) => {
  const shape = SHAPE.map((s) => (s.c === STEP2.Tp ? { ...s, w: w3 } : s));
  const y = T1.map((t) => +((10 * massPct(t, shape)) / 100).toFixed(4));
  const r = tga(prep(T1, y), 6, 0.5);
  return { dtg: r.dtg, n: r.steps.length, thr: 0.05 * Math.max(...r.dtg) };
};
const sharp = dtgOf(6), broad = dtgOf(11);
// A logistic step of half-width w runs from 5 % to 95 % of its loss over w*ln(361) = 5.8889 w degrees.
const wid = (w) => Math.log(361) * w;
const fig3 = figure(
  chart({
    title: 'The carbonate step, and the 5 % detection floor',
    xLabel: 'Temperature (°C)', yLabel: 'DTG, −dm/dT (% per °C)',
    xDomain: [380, 900], yDomain: [0, 0.3],
    series: [
      { name: `Carbonate step ${wid(6).toFixed(0)} °C wide`, x: thin(T1), y: thin(sharp.dtg) },
      { name: `Same step ${wid(11).toFixed(0)} °C wide`, x: thin(T1), y: thin(broad.dtg), dash: '5 3' },
    ],
    hlines: [{ y: sharp.thr, text: `floor ${sharp.thr.toFixed(3)} % per °C` }],
    desc: 'Two derivative curves between 380 and 900 degrees Celsius. The sharper carbonate peak near 693 degrees rises above the dashed detection floor; the broader one does not.',
  }),
  `Figure 3. The tool keeps a DTG peak only if it reaches 5 % of the tallest peak, here ${sharp.thr.toFixed(3)} % per °C. A 3.0 % step spread over ${wid(11).toFixed(0)} °C stays under that floor and is merged into its neighbour, so the tool reports two steps instead of three.`,
);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'tga', fig1);
md = inject(md, 'ceiling', fig2);
md = inject(md, 'dtg', fig3);
fs.writeFileSync(ART, md);

// --- Numbers quoted in the article ---
const p = (k, v) => console.log(k.padEnd(42), v);
p('M(C2H3Cl), M(HCl), M(CaCO3), M(CO2)', [M('C2H3Cl'), M('HCl'), M('CaCO3'), M('CO2')].map((x) => x.toFixed(3)).join(' '));
p('HCl share of PVC (%)', (100 * fHCl).toFixed(3));
p('CO2 share of calcite (%)', (100 * fCO2).toFixed(3));
p('CaCO3 implied by the 3.0 % step (%)', (STEP2.loss / fCO2).toFixed(3));
p('steps + residue (%)', (STEP1.loss + STEP2.loss + STEP3.loss + RESIDUE).toFixed(2));
p('steps 1 + 3 (%) vs PVC', `${(STEP1.loss + STEP3.loss).toFixed(1)} vs ${PVC}`);
p('mineral - CO2 (%) vs residue', `${(MINERAL - STEP2.loss).toFixed(1)} vs ${RESIDUE}`);
p('HCl ceiling at 80.6 % PVC (%)', hclMax.toFixed(3));
p('step 1 excess over the ceiling (pp)', (STEP1.loss - hclMax).toFixed(3));
p('step 1 / ceiling', (STEP1.loss / hclMax).toFixed(4));
p('polyene left, (CH)n (%)', polyene.toFixed(3));
p('polyene - step 3 (pp)', (polyene - STEP3.loss).toFixed(3));
p('PVC needed for 68.0 % HCl (%)', pvcNeeded.toFixed(2));
p('step 1: HCl share / hydrocarbon share', `${((100 * hclMax) / STEP1.loss).toFixed(2)} % / ${((100 * (STEP1.loss - hclMax)) / STEP1.loss).toFixed(2)} %`);
p('filler that loses no mass (%)', (MINERAL - STEP2.loss / fCO2).toFixed(3));
p('tool: residue / T5 / T10', `${res.residue.toFixed(2)} / ${res.T5.toFixed(1)} / ${res.T10.toFixed(1)}`);
res.steps.forEach((s, i) => p(`tool step ${i + 1} peak / loss / onset / end`, `${s.Tpeak.toFixed(1)} / ${s.loss.toFixed(2)} / ${s.onset.toFixed(1)} / ${s.endset.toFixed(1)}`));
p('steps found, sharp / broad carbonate', `${sharp.n} / ${broad.n}`);
p('DTG floor (% per degC)', sharp.thr.toFixed(4));
p('widest 3.0 % step still seen (degC)', wid(STEP2.loss / (4 * sharp.thr)).toFixed(1));
p('reconstruction widths 5-95 % (degC)', [9, 14, 6].map((w) => wid(w).toFixed(0)).join(' / '));
// The 44-row table printed in "Check it yourself" (20 degC spacing).
const T20 = grid(20);
p('check-it-yourself rows', T20.length);
const r20 = tga(prep(T20, T20.map((t) => +((10 * massPct(t)) / 100).toFixed(4))), 25, 0.5);
p('20 degC grid, smoothing 25: steps', r20.steps.map((s) => `${s.Tpeak.toFixed(0)}/${s.loss.toFixed(2)}`).join(' '));
p('20 degC grid: residue / T5 / T10', `${r20.residue.toFixed(2)} / ${r20.T5.toFixed(1)} / ${r20.T10.toFixed(1)}`);
console.log(['T_C,mass_mg', ...T20.map((t) => `${t},${((10 * massPct(t)) / 100).toFixed(3)}`)].join('\n'));
