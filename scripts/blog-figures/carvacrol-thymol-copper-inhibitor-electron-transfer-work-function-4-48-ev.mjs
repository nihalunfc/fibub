// Figures and numbers for src/blog/discoveries/carvacrol-thymol-copper-inhibitor-electron-transfer-work-function-4-48-ev.md
// The frontier orbital numbers go through the QC output reader itself (src/lib/sci/qcout.ts: parseOutput and frontier),
// by writing the paper's HOMO and LUMO energies into a minimal ORCA-shaped output and reading them back.
// Run: node scripts/blog-figures/carvacrol-thymol-copper-inhibitor-electron-transfer-work-function-4-48-ev.mjs
import fs from 'node:fs';
import { parseOutput, frontier, EH_EV } from '../../src/lib/sci/qcout.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/carvacrol-thymol-copper-inhibitor-electron-transfer-work-function-4-48-ev.md', import.meta.url);

// --- Table 1 of the paper (Hadisaputra et al. 2024, E3S Web Conf. 481, 05004, CC BY 4.0), in eV ---
const T1 = [
  { name: 'Carvacrol', method: 'B3LYP', homo: -6.0011, lumo: -0.1578, gap: -5.8433, I: 6.0011, A: 0.1578, chi: 3.0795, eta: 2.9216, dN: 0.2396 },
  { name: 'Carvacrol', method: 'MP2', homo: -8.2828, lumo: 3.6392, gap: -11.9220, I: 8.2828, A: -3.6392, chi: 2.3218, eta: 5.9610, dN: 0.1810 },
  { name: 'Thymol', method: 'B3LYP', homo: -5.9788, lumo: -0.1945, gap: -5.7843, I: 5.9788, A: 0.1945, chi: 3.0867, eta: 2.8921, dN: -3.0867 },
  { name: 'Thymol', method: 'MP2', homo: -8.2080, lumo: 3.5948, gap: -11.8029, I: 8.2080, A: -3.5948, chi: 2.3065, eta: 5.9014, dN: 0.1841 },
  { name: 'Thymohydroquinone', method: 'B3LYP', homo: -5.4648, lumo: -0.1722, gap: -5.2926, I: 5.4648, A: 0.1722, chi: 2.8185, eta: 2.6463, dN: 0.3139 },
  { name: 'Thymohydroquinone', method: 'MP2', homo: -7.8246, lumo: 3.5415, gap: -11.3661, I: 7.8246, A: -3.5415, chi: 2.1415, eta: 5.6830, dN: 0.2057 },
];
const CHI_CU_PAPER = 7.0;   // the value the paper's text states for copper
const ETA_CU = 0;           // the paper's text: hardness of a metal surface is zero
const PHI_CU = 4.48;        // the copper work function, eV: the usual reference value
// Monte Carlo adsorption energies printed in Table 2 (units not stated on the page).
const MC = { Carvacrol: { inh: -63.90, water: -16.73 }, Thymol: { inh: -67.84, water: -15.62 }, Thymohydroquinone: { inh: -79.43, water: -16.83 } };

// --- The paper's frontier energies through the real parser ---
// A minimal ORCA-shaped output with the two frontier orbitals in it; the reader converts Eh to eV itself.
function orcaFile(homoEV, lumoEV) {
  const eh = (v) => (v / EH_EV).toFixed(6), ev = (v) => v.toFixed(4);
  return [
    '                                 *****************',
    '                                 * O   R   C   A *',
    '                                 *****************',
    'Program Version 5.0.4',
    '',
    'FINAL SINGLE POINT ENERGY      -1.000000000000',
    '',
    'ORBITAL ENERGIES',
    '----------------',
    '  NO   OCC          E(Eh)            E(eV)',
    `   0   2.0000      ${eh(homoEV - 1)}       ${ev(homoEV - 1)}`,
    `   1   2.0000      ${eh(homoEV)}       ${ev(homoEV)}`,
    `   2   0.0000      ${eh(lumoEV)}       ${ev(lumoEV)}`,
    `   3   0.0000      ${eh(lumoEV + 1)}       ${ev(lumoEV + 1)}`,
    '',
    '                             ****ORCA TERMINATED NORMALLY****',
  ].join('\n');
}

const rows = T1.map((r) => {
  const res = parseOutput(orcaFile(r.homo, r.lumo));
  const fr = frontier(res.orbitals);
  const chi = (r.I + r.A) / 2, eta = (r.I - r.A) / 2;
  return {
    ...r,
    toolHomo: fr.homo * EH_EV, toolLumo: fr.lumo * EH_EV, toolGap: fr.gapEV,
    chiCalc: chi, etaCalc: eta,
    dnWork: (PHI_CU - chi) / (2 * (ETA_CU + eta)),
    dnPaperChi: (CHI_CU_PAPER - chi) / (2 * (ETA_CU + eta)),
    softness: 1 / eta, omega: chi * chi / (2 * eta),
  };
});

// --- Figure 1: delta N against whatever copper reference is used ---
const xs = []; for (let x = 4.0; x <= 7.6; x += 0.02) xs.push(x);
const b3 = rows.filter((r) => r.method === 'B3LYP');
const fig1 = chart({
  title: 'Electrons transferred to copper, against the copper reference used',
  xLabel: 'Copper reference electronegativity or work function (eV)', yLabel: 'ΔN (electrons)',
  xDomain: [4.0, 7.6], yDomain: [0, 0.95],
  series: [
    ...b3.map((r, i) => ({ name: r.name, x: xs, y: xs.map((x) => (x - r.chiCalc) / (2 * r.etaCalc)), kind: 'line', colour: ['var(--c-blog)', 'var(--c-tools)', 'var(--ink)'][i] })),
    { name: 'printed values', x: b3.map(() => PHI_CU), y: b3.map((r) => r.dN > 0 ? r.dN : r.dnWork), kind: 'dots', size: 4.5, colour: 'var(--muted)', noLegend: true },
  ],
  vlines: [{ x: PHI_CU, text: 'work function 4.48' }, { x: CHI_CU_PAPER, text: 'the paper’s 7.0', left: true, dy: 16 }],
  desc: 'Delta N rises linearly with the copper reference value. The three printed B3LYP values sit on the lines at 4.48 eV, the copper work function, not at the 7.0 eV the paper states for the electronegativity of copper.',
});

// --- Figure 2: the frontier levels the reader gives back, by method ---
const idx = [1, 2, 3];
const fig2 = chart({
  title: 'Frontier orbital levels read back by the QC output reader',
  xLabel: 'Carvacrol (1), thymol (2), thymohydroquinone (3)', yLabel: 'Orbital energy (eV)',
  xDomain: [0.7, 3.3], yDomain: [-9, 4.5], xTicks: idx, xFmt: (v) => String(v),
  series: [
    { name: 'B3LYP LUMO', x: idx, y: rows.filter((r) => r.method === 'B3LYP').map((r) => r.toolLumo), kind: 'dots', size: 4.5, colour: 'var(--c-blog)' },
    { name: 'B3LYP HOMO', x: idx, y: rows.filter((r) => r.method === 'B3LYP').map((r) => r.toolHomo), kind: 'dots', size: 4.5, colour: 'var(--c-tools)' },
    { name: 'MP2 LUMO', x: idx, y: rows.filter((r) => r.method === 'MP2').map((r) => r.toolLumo), kind: 'line', dash: '4 3', colour: 'var(--c-blog)' },
    { name: 'MP2 HOMO', x: idx, y: rows.filter((r) => r.method === 'MP2').map((r) => r.toolHomo), kind: 'line', dash: '4 3', colour: 'var(--c-tools)' },
  ],
  hlines: [{ y: 0, text: 'vacuum level' }],
  desc: 'B3LYP puts every LUMO just below the vacuum level, so Koopmans electron affinities are small and positive. The MP2 (Hartree-Fock) LUMOs sit three and a half electronvolts above it, which makes the electron affinity negative and doubles the hardness.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'dn', figure(fig1, 'Figure 1. The fraction of electrons transferred, ΔN = (χ_Cu − χ)/2(η_Cu + η), for the three B3LYP molecules as the copper reference is varied, with the paper’s own χ and η. The printed ΔN values land on the lines at 4.48 eV, the copper work function, not at the 7.0 eV the paper names.'));
md = inject(md, 'levels', figure(fig2, 'Figure 2. The six calculations’ HOMO and LUMO energies as the QC output reader gives them back, after the paper’s electronvolt values were written into an ORCA-shaped file in hartree. The MP2 LUMOs lie above the vacuum level, where Koopmans’ theorem no longer gives a meaningful electron affinity.'));
fs.writeFileSync(ART, md);

const f = (v, n = 4) => Number(v).toFixed(n);
for (const r of rows) console.log(`${r.name} ${r.method}: tool HOMO ${f(r.toolHomo)} LUMO ${f(r.toolLumo)} gap ${f(r.toolGap)} (printed gap ${r.gap}) | chi ${f(r.chiCalc)} vs ${r.chi} | eta ${f(r.etaCalc)} vs ${r.eta} | eta vs gap/2 ${f(r.etaCalc - r.toolGap / 2, 6)} | dN(work function 4.48) ${f(r.dnWork)} vs printed ${r.dN} | dN(chi_Cu 7.0) ${f(r.dnPaperChi)} | softness ${f(r.softness)} | omega ${f(r.omega)}`);
console.log('worst |tool gap - (-printed gap)|', f(Math.max(...rows.map((r) => Math.abs(r.toolGap + r.gap))), 6));
console.log('worst |chi calc - printed|', f(Math.max(...rows.map((r) => Math.abs(r.chiCalc - r.chi))), 6), ' worst |eta calc - printed|', f(Math.max(...rows.map((r) => Math.abs(r.etaCalc - r.eta))), 6));
const good = rows.filter((r) => r.dN > 0);
console.log('worst |dN(4.48) - printed| over the five usable cells', f(Math.max(...good.map((r) => Math.abs(r.dnWork - r.dN))), 6));
console.log('thymol B3LYP: printed dN', rows[2].dN, '= minus its own electronegativity', -rows[2].chi, '; correct dN', f(rows[2].dnWork));
console.log('ratio dN(7.0)/dN(4.48) at carvacrol B3LYP', f(rows[0].dnPaperChi / rows[0].dnWork, 3));
console.log('MP2 / B3LYP hardness ratio:', rows.filter((r) => r.method === 'MP2').map((r, i) => f(r.etaCalc / rows.filter((q) => q.method === 'B3LYP')[i].etaCalc, 3)).join(' '));
console.log('ranking by dN(4.48), B3LYP:', b3.map((r) => `${r.name} ${f(r.dnWork)}`).join(' | '));
console.log('ranking by dN(7.0), B3LYP:', b3.map((r) => `${r.name} ${f(r.dnPaperChi)}`).join(' | '));
console.log('Monte Carlo inhibitor minus water:', Object.entries(MC).map(([k, v]) => `${k} ${f(v.inh - v.water, 2)}`).join(' | '));
console.log('hartree equivalents of the carvacrol B3LYP frontier energies:', f(-6.0011 / EH_EV, 6), f(-0.1578 / EH_EV, 6), ' 1 Eh =', EH_EV, 'eV');
