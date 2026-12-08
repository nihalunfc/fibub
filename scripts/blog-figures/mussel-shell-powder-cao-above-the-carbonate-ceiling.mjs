// Figures for src/blog/discoveries/mussel-shell-powder-cao-above-the-carbonate-ceiling.md, made with the maths of
// the Mineral formula calculator (src/lib/sci/mineral.ts: the oxide table, its molar masses, the oxide total and
// cations per formula unit), with CO2 and CaCO3 masses from src/lib/sci/chem.ts (Molar mass calculator) and the
// BET equivalent diameter from src/lib/sci/nano.ts (Nanoparticle calculator).
// Run: node scripts/blog-figures/mussel-shell-powder-cao-above-the-carbonate-ceiling.mjs
import fs from 'node:fs';
import * as MF from '../../src/lib/sci/mineral.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { betDiameter, specificSurface } from '../../src/lib/sci/nano.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/mussel-shell-powder-cao-above-the-carbonate-ceiling.md', import.meta.url);
const M = (s) => molarMass(parseFormula(s));
const oxM = (k) => MF.molarMass(MF.BY_KEY.get(k));

// --- Values stated in the paper (Vitale et al. 2025, E3S Web Conf. 642: 05008) ---
const OXIDES = { CaO: 58.57, SiO2: 0.36, Na2O: 0.37, MgO: 0.19, Fe2O3: 0.13 };   // wt %, no total and no LOI printed
const MINERALS = { calcite: 73, aragonite: 26.7, quartz: 0.3 };                   // wt %
const SSA = 3.43, D50 = 6.32;                                                     // m2/g and micrometres
const RHO_CALCITE = 2.71;                                                         // g/cm3, handbook: OUR value

// --- What the mineral formula calculator makes of the printed analysis ---
const res = MF.formula(OXIDES, 1, { fe: 'analysed' });   // cations per one oxygen
const total = res.total;                                  // the oxide sum, 59.620 wt %
const carbonateWt = MINERALS.calcite + MINERALS.aragonite;

// Carbonate stoichiometry, from molar masses only.
const fCO2 = M('CO2') / M('CaCO3');       // 0.43971
const fCaO = M('CaO') / M('CaCO3');       // 0.56029
// Moles of carbonate-forming divalent cations in 100 g, as the analysis reports them.
const nCa = OXIDES.CaO / oxM('CaO'), nMg = OXIDES.MgO / oxM('MgO');
const co2Needed = (nCa + nMg) * M('CO2');
const closure = total + co2Needed;        // grams per 100 g of powder, if every Ca and Mg is a carbonate
// The most CaO a wholly carbonate powder can carry, with the other printed oxides held fixed.
const otherOx = OXIDES.SiO2 + OXIDES.Na2O + OXIDES.Fe2O3;
const caoMax = (100 - otherOx - OXIDES.MgO - nMg * M('CO2')) / (1 + M('CO2') / oxM('CaO'));
// Read the other way: CO2 can be at most whatever the oxides leave, so the carbonate has a ceiling too.
const co2Room = 100 - total, carbMax = co2Room / fCO2;
// Free (non-carbonate) lime that would reconcile the printed CaO with a 100 % closure.
const limeNeeded = OXIDES.CaO - fCaO * carbMax;

// --- Chart 1: the printed CaO against what a carbonate powder can give ---
const cs = []; for (let c = 80; c <= 112; c += 1) cs.push(c);
const fig1 = figure(
  chart({
    title: 'Calcium oxide against carbonate content',
    xLabel: 'CaCO₃ in the powder (wt %)', yLabel: 'CaO in an oxide analysis (wt %)',
    xDomain: [80, 112], yDomain: [44, 64],
    series: [
      { name: 'Stoichiometric CaO of pure calcite', x: cs, y: cs.map((c) => c * fCaO) },
      { name: 'The paper’s two statements', x: [carbonateWt, OXIDES.CaO / fCaO], y: [carbonateWt * fCaO, OXIDES.CaO], kind: 'dots', size: 4.5 },
    ],
    hlines: [{ y: OXIDES.CaO, text: 'printed CaO 58.57 %' }],
    vlines: [{ x: carbonateWt, text: '99.7 % carbonate', left: true }, { x: 100, text: 'all of it', dy: 16 }],
    desc: 'A straight line giving the calcium oxide content of a calcite powder. The printed 58.57 per cent sits above the line even at 100 per cent carbonate.',
  }),
  `Figure 1. Calcite is ${(100 * fCaO).toFixed(3)} % CaO by mass, so the dashed line at 58.57 % can only be reached at ${(OXIDES.CaO / fCaO).toFixed(2)} % carbonate. The paper's own mineralogy puts the carbonate at ${carbonateWt.toFixed(1)} %, which gives ${(carbonateWt * fCaO).toFixed(2)} %.`,
);

// --- Chart 2: the mass closure ---
const caos = []; for (let x = 48; x <= 62; x += 0.25) caos.push(x);
const closeAt = (cao) => otherOx + OXIDES.MgO + cao + ((cao / oxM('CaO')) + nMg) * M('CO2');
const fig2 = figure(
  chart({
    title: 'Does the analysis plus its own CO₂ weigh 100 g?',
    xLabel: 'CaO in the analysis (wt %)', yLabel: 'Oxides + carbon dioxide (g per 100 g)',
    xDomain: [48, 62], yDomain: [90, 110],
    series: [
      { name: 'Oxides + CO₂ of every Ca and Mg', x: caos, y: caos.map(closeAt) },
      { name: 'The printed analysis', x: [OXIDES.CaO], y: [closure], kind: 'dots', size: 4.5 },
    ],
    hlines: [{ y: 100, text: '100 g' }],
    vlines: [{ x: caoMax, text: `ceiling ${caoMax.toFixed(2)} %`, left: true }, { x: OXIDES.CaO, text: 'printed 58.57 %', dy: 16 }],
    desc: 'A rising straight line crossing 100 grams at a calcium oxide content of 55.32 per cent. The printed 58.57 per cent gives 105.8 grams.',
  }),
  `Figure 2. A carbonate powder must satisfy oxides + CO₂ = 100 g per 100 g. Treating every calcium and magnesium in the printed analysis as a carbonate, the sum is ${closure.toFixed(2)} g — ${(closure - 100).toFixed(2)} g too much. The line crosses 100 g at a CaO content of ${caoMax.toFixed(2)} %.`,
);

// --- Chart 3: the mass loss the authors could read straight off their own TGA ---
const fig3 = figure(
  chart({
    title: 'The carbonate mass loss each reading predicts',
    xLabel: 'CaCO₃ in the powder (wt %)', yLabel: 'Mass lost as CO₂ (wt %)',
    xDomain: [80, 102], yDomain: [34, 46],
    series: [
      { name: 'CO₂ of the carbonate', x: cs.filter((c) => c <= 102), y: cs.filter((c) => c <= 102).map((c) => c * fCO2) },
      { name: 'The two readings', x: [carbonateWt, carbMax], y: [carbonateWt * fCO2, carbMax * fCO2], kind: 'dots', size: 4.5 },
    ],
    vlines: [{ x: carbonateWt, text: `mineralogy ${carbonateWt.toFixed(1)} %`, left: true }, { x: carbMax, text: `oxide total ${carbMax.toFixed(1)} %`, dy: 16, left: true }],
    desc: 'A straight line. The mineralogy predicts a 43.8 per cent carbon dioxide loss, the oxide analysis at most 40.4 per cent.',
  }),
  `Figure 3. One measurement separates the two readings. The stated mineralogy predicts a high-temperature mass loss of ${(carbonateWt * fCO2).toFixed(2)} wt %; the printed oxide analysis leaves room for at most ${co2Room.toFixed(2)} wt %. The paper's own TGA curve, published only as a derivative, already contains the answer.`,
);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'cao', fig1);
md = inject(md, 'closure', fig2);
md = inject(md, 'tga', fig3);
fs.writeFileSync(ART, md);

// --- Numbers quoted in the article ---
const p = (k, v) => console.log(k.padEnd(48), v);
p('oxide molar masses CaO/MgO/SiO2/Na2O/Fe2O3', ['CaO', 'MgO', 'SiO2', 'Na2O', 'Fe2O3'].map((k) => oxM(k).toFixed(3)).join(' '));
p('M(CaCO3) / M(CO2) / M(CaO)', [M('CaCO3'), M('CO2'), M('CaO')].map((x) => x.toFixed(3)).join(' '));
p('CaO share of calcite (%)', (100 * fCaO).toFixed(3));
p('CO2 share of calcite (%)', (100 * fCO2).toFixed(3));
p('mineralogy sum (wt %)', (MINERALS.calcite + MINERALS.aragonite + MINERALS.quartz).toFixed(1));
p('carbonate from the mineralogy (wt %)', carbonateWt.toFixed(1));
p('tool: oxide total (wt %)', total.toFixed(3));
p('tool: cations and charge per 1 oxygen', `${res.sumCat.toFixed(4)} cations, charge ${res.charge.toFixed(4)}`);
p('tool: Ca / Na / Mg / Si / Fe3 apfu', ['Ca', 'Na', 'Mg', 'Si', 'Fe3'].map((k) => res.apfu[k].toFixed(5)).join(' '));
p('Ca share of the cation sites (%)', ((100 * res.apfu.Ca) / res.sumCat).toFixed(2));
p('CaO predicted by the mineralogy (wt %)', (carbonateWt * fCaO).toFixed(3));
p('printed CaO over that (relative %)', ((100 * OXIDES.CaO) / (carbonateWt * fCaO) - 100).toFixed(2));
p('carbonate the printed CaO implies (wt %)', (OXIDES.CaO / fCaO).toFixed(2));
p('CO2 the printed Ca+Mg demand (wt %)', co2Needed.toFixed(2));
p('oxides + that CO2 (g per 100 g)', closure.toFixed(2));
p('room the oxides leave for CO2 (wt %)', co2Room.toFixed(2));
p('carbonate ceiling from the oxides (wt %)', carbMax.toFixed(2));
p('carbonate shortfall against 99.7 (pp)', (carbonateWt - carbMax).toFixed(2));
p('CaO ceiling for a carbonate powder (wt %)', caoMax.toFixed(2));
p('printed CaO over the ceiling (pp / %)', `${(OXIDES.CaO - caoMax).toFixed(2)} / ${((100 * OXIDES.CaO) / caoMax - 100).toFixed(2)}`);
p('free lime that reconciles them (wt %)', limeNeeded.toFixed(2));
p('as portlandite Ca(OH)2 (wt %)', ((limeNeeded / M('CaO')) * M('Ca(OH)2')).toFixed(2));
p('CO2 loss the mineralogy predicts (wt %)', (carbonateWt * fCO2).toFixed(2));
p('oxides with no host phase (wt %)', (OXIDES.Na2O + OXIDES.MgO + OXIDES.Fe2O3).toFixed(2));
p('BET equivalent diameter (micrometres)', (betDiameter(SSA, RHO_CALCITE) / 1000).toFixed(3));
p('SSA of 6.32 micrometre spheres (m2/g)', specificSurface(D50 * 1000, RHO_CALCITE).toFixed(4));
p('measured SSA over the sphere value', (SSA / specificSurface(D50 * 1000, RHO_CALCITE)).toFixed(2));
