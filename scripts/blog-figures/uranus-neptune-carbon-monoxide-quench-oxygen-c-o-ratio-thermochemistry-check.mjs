// Figures for src/blog/discoveries/uranus-neptune-carbon-monoxide-quench-oxygen-c-o-ratio-thermochemistry-check.md,
// made with the maths of the Thermochemistry calculator (src/lib/sci/thermo.ts) and the Equilibrium solver
// (src/lib/sci/equilibrium.ts).
// Run: node scripts/blog-figures/uranus-neptune-carbon-monoxide-quench-oxygen-c-o-ratio-thermochemistry-check.mjs
import fs from 'node:fs';
import { lookup, reaction, crossover, dGat, lnK, R } from '../../src/lib/sci/thermo.ts';
import { parseReaction, solveIce } from '../../src/lib/sci/equilibrium.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/uranus-neptune-carbon-monoxide-quench-oxygen-c-o-ratio-thermochemistry-check.md', import.meta.url);

// From the paper (Briand et al. 2026, A&A 714, A364, doi:10.1051/0004-6361/202660770, CC BY 4.0):
const CO = { U: 5.6e-9, N: 0.20e-6 };           // upper-tropospheric CO mole fractions (Uranus ALMA 2022; Neptune literature value used)
const OH = { U: [62, 177], N: [222, 342] };     // deep O/H, times protosolar, with CH4 and Kzz both varied
const CO_PAPER = { U: [0.06, 0.52], N: [0.02, 0.12] };
const OH_SUN = 10 ** (8.85 - 12);               // protosolar O/H, 8.85 dex (Lodders et al. 2025, as used in the paper)
const XCH4 = 0.04;                              // nominal upper-tropospheric CH4 mole fraction in the paper
// Not from the paper: NIST-JANAF Thermochemical Tables (4th ed.), formation enthalpy and Gibbs energy, kJ/mol.
const JANAF = { // T: [CH4 dfH, dfG, CO dfH, dfG, H2O(g) dfH, dfG]
  298.15: [-74.873, -50.768, -110.527, -137.163, -241.826, -228.582],
  800: [-87.238, -2.115, -110.905, -182.497, -246.443, -203.496],
  900: [-88.692, 8.616, -111.418, -191.416, -247.185, -198.083],
  1000: [-89.849, 19.492, -111.983, -200.275, -247.857, -192.590],
  1100: [-90.750, 30.472, -112.586, -209.075, -248.460, -187.033],
  1200: [-91.437, 41.524, -113.217, -217.819, -248.997, -181.425],
  1500: [-92.553, 74.918, -115.229, -243.740, -250.265, -164.376],
};
const He = 0.15; // our assumption: helium is 15 % of the H2 + He gas (about the Voyager value for Uranus)

// 1. The Thermochemistry calculator's own numbers for CO + 3H2 -> CH4 + H2O(g) (its built-in 298 K table).
const sp = [['CO', -1], ['H2', -3], ['CH4', 1], ['H2O', 1]].map(([f, nu]) => { const x = lookup(f, 'g'); return { nu, H: x.H, S: x.S, G: x.G }; });
const rx = reaction(sp);
const Tx = crossover(rx.dH, rx.dS);
const K1000tool = Math.exp(lnK(dGat(rx.dH, rx.dS, 1000), 1000));
// JANAF reaction values at each temperature.
const jan = Object.entries(JANAF).map(([T, v]) => ({ T: +T, dH: v[0] + v[4] - v[2], dG: v[1] + v[5] - v[3] }));
jan.forEach((j) => { j.K = Math.exp(lnK(j.dG, j.T)); });
const j8 = jan.find((j) => j.T === 800), j9 = jan.find((j) => j.T === 900);
const TxJanaf = 800 + (100 * -j8.dG) / (j9.dG - j8.dG);
const K1000 = jan.find((j) => j.T === 1000).K;
// Straight-line fit dG = dH_eff - T dS_eff over 800-1500 K: the values to use at these temperatures.
const hot = jan.filter((j) => j.T >= 800);
const n = hot.length, mx = hot.reduce((s, j) => s + j.T, 0) / n, my = hot.reduce((s, j) => s + j.dG, 0) / n;
const sl = hot.reduce((s, j) => s + (j.T - mx) * (j.dG - my), 0) / hot.reduce((s, j) => s + (j.T - mx) ** 2, 0);
const dHeff = my - sl * mx, dSeff = -sl * 1000; // kJ/mol, J/(mol K)
const fitErr = Math.max(...hot.map((j) => Math.abs(dGat(dHeff, dSeff, j.T) - j.dG)));
const Keff = (T) => Math.exp(lnK(dGat(dHeff, dSeff, T), T));

const Ts = Array.from({ length: 62 }, (_, i) => 280 + i * 20);
const fig1 = chart({
  title: 'CO + 3H₂ → CH₄ + H₂O: Gibbs energy against temperature', xLabel: 'Temperature (K)', yLabel: 'ΔrG° (kJ/mol)',
  series: [
    { name: 'Calculator, 298 K values held', kind: 'line', x: Ts, y: Ts.map((T) => +dGat(rx.dH, rx.dS, T).toFixed(2)) },
    { name: 'NIST-JANAF tables', kind: 'dots', x: jan.map((j) => j.T), y: jan.map((j) => +j.dG.toFixed(2)), size: 4 },
  ],
  xDomain: [280, 1500], xFmt: (v) => String(Math.round(v)), hlines: [{ y: 0, text: 'ΔG = 0' }],
  vlines: [{ x: TxJanaf, text: `${Math.round(TxJanaf)} K`, left: true }, { x: Tx, text: `${Math.round(Tx)} K` }],
  desc: `The calculator's line crosses zero at ${Math.round(Tx)} K and the tabulated values at about ${Math.round(TxJanaf)} K: above that, carbon monoxide is favoured over methane.`,
});

// 2. The lever the paper uses: at fixed temperature and pressure, CO grows in step with H2O (the Equilibrium solver).
const terms = parseReaction('CO(g) + 3H2(g) ⇌ CH4(g) + H2O(g)');
const ice = (h2o) => solveIce(terms, [0, 400, 20, h2o], K1000);
const coA = ice(10).eq[0], coB = ice(20).eq[0], coC = ice(40).eq[0];

// 3. How much hotter Neptune's CO must be frozen in, at the same pressure, CH4 and H2, for the paper's O/H.
const coRatio = CO.N / CO.U;
const ratios = { low: OH.N[0] / OH.U[1], high: OH.N[1] / OH.U[0], mid: Math.sqrt((OH.N[0] * OH.N[1]) / (OH.U[0] * OH.U[1])) };
const TN = (TU, r) => { // solve Keff(TN) = Keff(TU) * r / coRatio by bisection
  const target = Math.log(Keff(TU) * r / coRatio); let lo = TU, hi = TU + 1500;
  for (let i = 0; i < 80; i++) { const m = (lo + hi) / 2; if (Math.log(Keff(m)) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
};
const TU = Array.from({ length: 36 }, (_, i) => 900 + i * 20);
const fig2 = chart({
  title: 'How much hotter Neptune\'s CO must be frozen in', xLabel: 'Uranus quench temperature (K)', yLabel: 'Extra temperature for Neptune (K)',
  series: [
    { name: `O/H ratio ${ratios.low.toFixed(2)}`, kind: 'line', x: TU, y: TU.map((t) => +(TN(t, ratios.low) - t).toFixed(1)) },
    { name: `O/H ratio ${ratios.mid.toFixed(2)}`, kind: 'line', dash: true, x: TU, y: TU.map((t) => +(TN(t, ratios.mid) - t).toFixed(1)) },
    { name: `O/H ratio ${ratios.high.toFixed(2)}`, kind: 'line', x: TU, y: TU.map((t) => +(TN(t, ratios.high) - t).toFixed(1)) },
  ],
  xDomain: [900, 1600], xFmt: (v) => String(Math.round(v)), yDomain: [0, Math.ceil((TN(1600, ratios.low) - 1600) / 50) * 50 + 20], height: 300,
  desc: `Neptune has ${coRatio.toFixed(0)} times Uranus's CO. At the same pressure and methane, the paper's O/H ratios explain only a factor of ${ratios.low.toFixed(2)} to ${ratios.high.toFixed(2)}; the rest needs a quench point tens to a few hundred kelvin hotter.`,
});

// 4. C/O from the paper's O/H and the nominal methane, with our helium assumption.
const CH = (x) => { const h2 = (1 - x) * (1 - He); return x / (2 * h2 + 4 * x); };
const co = (p) => OH[p].map((o) => CH(XCH4) / (o * OH_SUN)).reverse();

const facts = {
  tool: { dH: rx.dH.toFixed(2), dS: rx.dS.toFixed(2), Tx: Tx.toFixed(1), dG1000: dGat(rx.dH, rx.dS, 1000).toFixed(2), K1000: K1000tool.toFixed(3) },
  janaf: jan.map((j) => ({ T: j.T, dH: j.dH.toFixed(2), dG: j.dG.toFixed(2), K: j.K.toExponential(3) })), TxJanaf: TxJanaf.toFixed(0),
  K1000janaf: K1000.toFixed(4), toolOverJanaf1000: (K1000tool / K1000).toFixed(1),
  eff: { dH: dHeff.toFixed(1), dS: dSeff.toFixed(1), maxErr_kJ: fitErr.toFixed(2) },
  solver: { coA: coA.toExponential(3), coB: coB.toExponential(3), coC: coC.toExponential(3), x: (coA / 500).toExponential(2), dbl: (coB / coA).toFixed(4) },
  coRatio: coRatio.toFixed(1), ratios: Object.fromEntries(Object.entries(ratios).map(([k, v]) => [k, v.toFixed(2)])),
  dT: [1000, 1200, 1400].map((t) => ({ TU: t, low: (TN(t, ratios.low) - t).toFixed(0), mid: (TN(t, ratios.mid) - t).toFixed(0), high: (TN(t, ratios.high) - t).toFixed(0) })),
  CH: CH(XCH4).toExponential(3), CHxSolar: (CH(XCH4) / 10 ** (8.56 - 12)).toFixed(0),
  CO_U: co('U').map((v) => v.toFixed(3)), CO_N: co('N').map((v) => v.toFixed(3)), paper: CO_PAPER,
};
console.log(JSON.stringify(facts, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'gibbs', figure(fig1, 'Figure 1. Gibbs energy of the methane-making reaction. Line: the Thermochemistry calculator with its 298 K values held constant. Dots: NIST-JANAF tabulated values. Above the zero crossing, carbon monoxide is the favoured form of carbon.'));
  md = inject(md, 'quench', figure(fig2, 'Figure 2. Our simplified estimate, not the paper\'s model: the extra quench temperature Neptune needs, at the same pressure, methane and hydrogen as Uranus, for its CO to be 36 times higher when its deep oxygen is only as much higher as the paper\'s O/H ranges allow. Equilibrium constants from a straight-line fit to the JANAF values from 800 to 1500 K.'));
  fs.writeFileSync(ART, md);
  console.log('Charts:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
