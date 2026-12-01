// Figures for src/blog/discoveries/metformin-lactic-acidosis-case-lab-values-unit-and-acid-base-audit.md.
// Maths: src/lib/sci/labunits.ts (the Lab unit converter: convert, byId) and src/lib/sci/acidbase.ts (the Blood gas
// interpreter: interpretAbg, Henderson-Hasselbalch pK 6.1 and solubility 0.03 mmol/L per mmHg).
// Inputs: Kortli, Amathieu and Ghalayini (2025), Front. Med. 12:1604360, doi:10.3389/fmed.2025.1604360 (CC BY 4.0):
// admission pH 6.78, pCO2 19 mmHg (text; the Figure 1 caption says 79), HCO3 8.5 mmol/L (text), Na 133, Cl 102,
// lactate 29 mmol/L, creatinine 3.2 mg/dL (text) and 164 umol/L = 1.92 mg/dL at peak, 99 umol/L = 1.12 mg/dL later.
// Run: node scripts/blog-figures/metformin-lactic-acidosis-case-lab-values-unit-and-acid-base-audit.mjs
import fs from 'node:fs';
import { convert, byId } from '../../src/lib/sci/labunits.ts';
import { interpretAbg } from '../../src/lib/sci/acidbase.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/metformin-lactic-acidosis-case-lab-values-unit-and-acid-base-audit.md', import.meta.url);
const PH = 6.78, HCO3 = 8.5, NA = 133, CL = 102, LACT = 29;
const creat = byId('creat'), bun = byId('bun'), glu = byId('glucose');
const hhPh = (h, p) => 6.1 + Math.log10(h / (0.03 * p));
const hhPco2 = (ph, h) => h / (0.03 * 10 ** (ph - 6.1));
const hhHco3 = (ph, p) => 0.03 * p * 10 ** (ph - 6.1);

// Figure 1: implied pH if bicarbonate is 8.5, as pCO2 varies. The paper's three pCO2-type numbers are marked.
const pcs = Array.from({ length: 111 }, (_, i) => 10 + i);
const fig1 = chart({
  title: 'The pH that a bicarbonate of 8.5 allows, by pCO₂',
  xLabel: 'pCO₂ (mmHg)', yLabel: 'pH from Henderson-Hasselbalch',
  series: [
    { name: 'HCO₃ 8.5 mmol/L', kind: 'line', x: pcs, y: pcs.map((p) => +hhPh(HCO3, p).toFixed(3)) },
    { name: '', noLegend: true, kind: 'dots', x: [19], y: [+hhPh(HCO3, 19).toFixed(3)], size: 5, colour: 'var(--ink)', label: { text: 'text: 19', dx: 8, dy: -8 } },
    { name: '', noLegend: true, kind: 'dots', x: [79], y: [+hhPh(HCO3, 79).toFixed(3)], size: 5, colour: 'var(--ink)', label: { text: 'caption: 79', dx: -8, dy: -10, anchor: 'end' } },
    { name: '', noLegend: true, kind: 'dots', x: [+hhPco2(PH, HCO3).toFixed(1)], y: [PH], size: 5, colour: 'var(--c-tools)', label: { text: 'needed for pH 6.78', dx: 8, dy: 16 } },
  ],
  xDomain: [10, 120], yDomain: [6.5, 7.5],
  hlines: [{ y: PH, text: 'reported pH 6.78' }],
  desc: 'With bicarbonate fixed at 8.5 mmol/L, the Henderson-Hasselbalch pH falls as pCO2 rises. A pCO2 of 19 gives pH 7.27, a pCO2 of 79 gives 6.65, and the reported pH of 6.78 needs a pCO2 of 59 mmHg.',
  height: 275,
});

// Figure 2: bicarbonate needed for the reported pH, as pCO2 varies (the other way round), with Winter's line.
const fig2 = chart({
  title: 'Bicarbonate that pH 6.78 requires, by pCO₂',
  xLabel: 'pCO₂ (mmHg)', yLabel: 'HCO₃ (mmol/L)',
  series: [
    { name: 'pH 6.78 curve', kind: 'line', x: pcs, y: pcs.map((p) => +hhHco3(PH, p).toFixed(3)) },
    { name: "Winter's line", kind: 'line', x: pcs, y: pcs.map((p) => +((p - 8) / 1.5).toFixed(3)), colour: 'var(--muted)' },
    { name: '', noLegend: true, kind: 'dots', x: [19], y: [HCO3], size: 5, colour: 'var(--ink)', label: { text: 'text: 19 and 8.5', dx: 8, dy: -8 } },
  ],
  xDomain: [10, 120], yDomain: [0, 30],
  desc: 'The bicarbonate that pH 6.78 requires at each pCO2, with Winters expected-compensation line. The reported pair of pCO2 19 and HCO3 8.5 sits on Winters line but far from the pH 6.78 curve.',
  height: 275,
});

const base = { ph: PH, pco2: 19, hco3: HCO3, na: NA, cl: CL, alb: 4, lactate: LACT };
const rr = (x) => { const r = interpretAbg(x); return { phCalc: +r.phCalc.toFixed(2), ag: +r.ag.toFixed(1), primary: r.primary, comp: r.comp, expected: r.expected && [+r.expected.lo.toFixed(2), +r.expected.hi.toFixed(2)], dr: r.deltaRatio && +r.deltaRatio.toFixed(2) }; };
const out = {
  creat_mgdl_to_umol: [3.2, 1.66, 0.95, 0.9, 1.92, 1.12].map((x) => +convert(creat, x, 'mg/dL', 'µmol/L').toFixed(1)),
  creat_umol_to_mgdl: [164, 99].map((x) => +convert(creat, x, 'µmol/L', 'mg/dL').toFixed(3)),
  bun_mgdl_to_urea_mmol: [58, 21, 13.2].map((x) => +convert(bun, x, 'mg/dL', 'mmol/L').toFixed(2)),
  glucose_mgdl: +convert(glu, 3.2, 'mmol/L', 'mg/dL').toFixed(1),
  pco2_for_ph678_hco3_85: +hhPco2(PH, HCO3).toFixed(1),
  hco3_for_ph678_pco2_19: +hhHco3(PH, 19).toFixed(2),
  ph_for_85_19: +hhPh(HCO3, 19).toFixed(2), ph_for_85_79: +hhPh(HCO3, 79).toFixed(2),
  as_printed: rr(base), ph727: rr({ ...base, ph: 7.27 }), pco2_59: rr({ ...base, pco2: 59 }), hco3_27: rr({ ...base, hco3: 2.7 }),
  winter_85: [1.5 * 8.5 + 8 - 2, 1.5 * 8.5 + 8 + 2],
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'ph', figure(fig1, 'Figure 1. The pH the Henderson-Hasselbalch relation allows when bicarbonate is the 8.5 mmol/L printed in the text. The pCO₂ of 19 mmHg in the text gives 7.27; the 79 in a figure caption gives 6.65; the reported 6.78 needs 59 mmHg.'));
  md = inject(md, 'hco3', figure(fig2, 'Figure 2. The same relation turned round: the bicarbonate that pH 6.78 requires at each pCO₂. The text\'s pair (19 and 8.5) sits on Winter\'s line, which is why it reads as a well-compensated metabolic acidosis, but it is nowhere near the pH curve.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
