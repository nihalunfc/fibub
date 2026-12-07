// Figures and numbers for src/blog/discoveries/eggshell-hydroxyapatite-ca-p-ratio-above-hap-maximum-equation-typo.md,
// made with the maths of the Equation balancer (src/lib/sci/chem.ts: parseEquation, balance, stoichiometry, molarMass).
// Run: node scripts/blog-figures/eggshell-hydroxyapatite-ca-p-ratio-above-hap-maximum-equation-typo.mjs
import fs from 'node:fs';
import { parseEquation, balance, stoichiometry, parseFormula, molarMass, byElement } from '../../src/lib/sci/chem.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/eggshell-hydroxyapatite-ca-p-ratio-above-hap-maximum-equation-typo.md', import.meta.url);

// --- Inputs from the paper (Odusote et al. 2023, E3S Web Conf. 430, 01299, CC BY 4.0) ---
// Table 1: aging time (h) and the EDX Ca/P molar ratio, with the phases the authors read from XRD.
const ROWS = [
  { t: 0, cap: 1.9561, phases: 'HAp + CaO' },
  { t: 6, cap: 1.8214, phases: 'HAp + CaO' },
  { t: 16, cap: 1.6981, phases: 'HAp + beta-TCP' },
  { t: 24, cap: 1.6815, phases: 'HAp + beta-TCP' },
];
const TARGET = 1.667; // the Ca/P the authors aimed for

// --- Molar masses, straight from the tool's formula parser ---
const M = (f) => molarMass(parseFormula(f));
const mHAp = M('Ca10(PO4)6(OH)2'), mTCP = M('Ca3(PO4)2'), mCaO = M('CaO'), mCaOH2 = M('Ca(OH)2');
const mAcid = M('H3PO4'), mCaCO3 = M('CaCO3'), mPrinted = M('Ca10(PO)4(OH)2');

// --- 1. The three printed equations through the balancer ---
const tryBalance = (t) => { try { const b = balance(parseEquation(t)); return { ok: true, eq: b.equation, unique: b.unique, b }; } catch (e) { return { ok: false, msg: e.message }; } };
const eq1 = tryBalance('CaCO3 = CaO + CO2');
const eq2 = tryBalance('CaO + H2O = Ca(OH)2');
const eq3 = tryBalance('Ca(OH)2 + H3PO4 = Ca10(PO4)6(OH)2 + H2O');
const eq3bad = tryBalance('Ca(OH)2 + H3PO4 = Ca10(PO)4(OH)2 + H2O');
const atoms = (f) => Object.fromEntries(byElement(parseFormula(f)));
const leftAtoms = { Ca: 10, O: 10 * 2 + 6 * 4, H: 10 * 2 + 6 * 3, P: 6 };
const rightPrinted = (() => { const a = atoms('Ca10(PO)4(OH)2'); return { Ca: a.Ca, O: a.O + 18, H: a.H + 36, P: a.P }; })();

// --- 2. Phase bookkeeping from Ca/P ---
// Stoichiometric Ca/P: hydroxyapatite 10/6, beta-tricalcium phosphate 3/2.
const CAP_HAP = 10 / 6, CAP_TCP = 3 / 2;
// A HAp + CaO mixture: per mole of HAp (6 P, 10 Ca), the excess calcium must sit in CaO.
const caoFrom = (cap) => {
  const nCaO = 6 * cap - 10;                     // mol CaO per mol HAp
  const wt = (nCaO * mCaO) / (mHAp + nCaO * mCaO) * 100;
  const molPct = (nCaO / (1 + nCaO)) * 100;
  return { nCaO, wt, molPct };
};
// With beta-TCP taking a fraction f of the phosphate, the phosphate phases alone give
// Ca/P = (10/6)(1-f) + (3/2)f, so the CaO needed rises.
const caoWithTcp = (cap, f) => {
  const capPhosphate = CAP_HAP * (1 - f) + CAP_TCP * f;
  return cap - capPhosphate;                      // mol CaO per mol P
};

const PH = ROWS.map((r) => ({ ...r, ...caoFrom(r.cap), overHap: r.cap - CAP_HAP }));

// --- 3. Stoichiometry the tool does: 10.00 g of Ca(OH)2-equivalent CaO at the target Ca/P ---
const gCaO = 10;
const nCa = gCaO / mCaO;                          // mol Ca available (CaO -> Ca(OH)2 is 1:1)
const nAcid = nCa * 6 / 10;                       // the balanced 10:6 ratio
const st = stoichiometry(eq3.b, eq3.b.species.map((s, i) => (s.side === 'reactant' ? (i === 0 ? nCa : nAcid) : undefined)));
const hApMass = st.rows[eq3.b.species.findIndex((s) => s.side === 'product' && s.text.includes('Ca10'))].grams;
const acidLitres = nAcid / 0.6;                   // the paper's 0.6 M acid
const acidMin = acidLitres * 1000 / 1;            // added at 1 mL/min
const caco3Needed = nCa * mCaCO3;

// --- Figure 1: Ca/P against ageing time, against the phase windows ---
const band = { x0: -1, x1: 25 };
const fig1 = chart({
  title: 'Measured Ca/P against the phases the paper names',
  xLabel: 'Ageing time (hours)', yLabel: 'Ca/P (molar)',
  xDomain: [-1, 25], yDomain: [1.44, 2.02], xTicks: [0, 6, 12, 16, 24],
  series: [
    { name: 'Paper, Table 1', x: ROWS.map((r) => r.t), y: ROWS.map((r) => r.cap), kind: 'dots', size: 4 },
    { name: 'Paper, Table 1 (line)', x: ROWS.map((r) => r.t), y: ROWS.map((r) => r.cap), kind: 'line', noLegend: true },
    { name: 'Target Ca/P 1.667', x: [band.x0, band.x1], y: [TARGET, TARGET], kind: 'line', dash: '5 4', colour: 'var(--ink)' },
  ],
  hlines: [{ y: CAP_TCP, text: 'beta-TCP, Ca/P = 1.500' }, { y: CAP_HAP, text: 'hydroxyapatite, Ca/P = 1.6667' }],
  desc: 'The four measured Ca/P ratios fall from 1.9561 at no ageing to 1.6815 at 24 hours, but every one of them stays above 1.6667, the highest ratio a mixture of hydroxyapatite and beta-tricalcium phosphate can have.',
});

// --- Figure 2: the residual CaO each Ca/P implies ---
const caoCurveX = []; for (let c = CAP_HAP; c <= 2.0; c += 0.002) caoCurveX.push(c);
const fig2 = chart({
  title: 'Leftover CaO implied by the measured Ca/P',
  xLabel: 'Ca/P (molar)', yLabel: 'CaO in the powder (%)',
  xDomain: [1.66, 2.0], yDomain: [0, 100],
  series: [
    { name: 'by mass', x: caoCurveX, y: caoCurveX.map((c) => caoFrom(c).wt), kind: 'line' },
    { name: 'by moles of phase', x: caoCurveX, y: caoCurveX.map((c) => caoFrom(c).molPct), kind: 'line' },
    { name: 'the four rows', x: PH.map((p) => p.cap), y: PH.map((p) => p.wt), kind: 'dots', size: 4, colour: 'var(--ink)' },
  ],
  desc: 'A hydroxyapatite plus calcium oxide mixture: how much CaO is needed to lift the Ca/P ratio above 1.6667, by mass and by mole fraction of the two phases. The four measured rows are marked on the mass curve.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cap', figure(fig1, 'Figure 1. The paper’s own Ca/P ratios (Table 1) against the stoichiometric ratios of the two phases it names. A mixture of hydroxyapatite and β-tricalcium phosphate can only sit between 1.500 and 1.6667; all four rows are above the top of that window.'));
md = inject(md, 'cao', figure(fig2, 'Figure 2. How much unreacted calcium oxide a hydroxyapatite powder must contain to show a given Ca/P ratio, worked out from the molar masses the Equation balancer reads off the formulas. The 16 h and 24 h rows need only about 1 % by mass, which is easy to miss in an X-ray pattern.'));
fs.writeFileSync(ART, md);

// --- Everything printed for the article text ---
const f = (x, n = 4) => Number(x).toFixed(n);
console.log('molar masses: HAp', f(mHAp), 'TCP', f(mTCP), 'CaO', f(mCaO), 'Ca(OH)2', f(mCaOH2), 'H3PO4', f(mAcid), 'CaCO3', f(mCaCO3), 'printed product', f(mPrinted));
console.log('printed/correct product mass ratio', f(mHAp / mPrinted, 4), ' Ca/P of printed formula', f(10 / 4, 3));
console.log('eq1', eq1.eq, '| eq2', eq2.eq, '| eq3', eq3.eq, 'unique', eq3.unique);
console.log('eq3 as printed:', eq3bad.ok ? eq3bad.eq : 'REJECTED: ' + eq3bad.msg);
console.log('atom check on the printed equation: left', JSON.stringify(leftAtoms), 'right', JSON.stringify(rightPrinted));
for (const p of PH) console.log(`t=${p.t} h Ca/P=${p.cap} phases="${p.phases}" over HAp max by ${f(p.overHap, 4)} -> CaO ${f(p.nCaO, 4)} mol per mol HAp = ${f(p.wt, 3)} wt% = ${f(p.molPct, 2)} mol%`);
console.log('if 10 mol% of the phosphate were beta-TCP, CaO needed per mol P at 16 h:', f(caoWithTcp(1.6981, 0.10), 4), 'mol; at 24 h:', f(caoWithTcp(1.6815, 0.10), 4));
console.log('stoichiometry for', gCaO, 'g CaO: Ca', f(nCa, 6), 'mol; H3PO4', f(nAcid, 6), 'mol =', f(nAcid * mAcid, 4), 'g; extent', st.extent.toExponential(6), 'limiting index', st.limiting);
console.log('theoretical HAp', f(hApMass, 4), 'g =', f(hApMass / gCaO, 4), 'g per g CaO; 0.6 M acid volume', f(acidLitres * 1000, 1), 'mL =', f(acidMin, 0), 'min at 1 mL/min =', f(acidMin / 60, 2), 'h');
console.log('CaCO3 needed for', gCaO, 'g CaO:', f(caco3Needed, 3), 'g; calcination mass loss', f(100 * (1 - mCaO / mCaCO3), 2), '%');
console.log('yield if the printed formula were used:', f(st.extent * mPrinted, 4), 'g, i.e.', f(100 * mPrinted / mHAp, 1), '% of the right answer');
