// #1364 Nitrogen estimation (Dumas and Kjeldahl). Checked against independent hand calculations in Python:
// Dumas 0.30 g, 50 mL N₂ at 300 K and 715 mm Hg → V(STP) 42.8059 mL, 17.8358 % N; same over water with aqueous
// tension 27 mm Hg → 17.162 %; Kjeldahl 0.50 g, 10 mL 0.5 M H₂SO₄ → 28 %; back titration 1.0 g, 50 mL 0.5 M H₂SO₄,
// 60 mL 0.5 M NaOH → 28 %; urea 46.667 % from its formula.
import * as N from '../../src/lib/sci/nitrogen-estimation.ts';
const near = (a, b, t = 1e-9) => Number.isFinite(a) && Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
export default async (check, h) => {
  const d = N.dumas(0.3, 50, 300, 715);
  check('nitrogen: Dumas V at STP 42.8059 mL, 17.8358 % (Python)', near(d.v0, 42.80592105263158) && near(d.pct, 17.835800438596493));
  check('nitrogen: Dumas over water subtracts aqueous tension', near(N.dumas(0.3, 50, 300, 715, 27).pct, 17.16228070175439) && N.dumas(0.3, 50, 300, 715, 27).pDry === 688);
  check('nitrogen: Kjeldahl direct, H₂SO₄ basicity 2 → 28 %', near(N.kjeldahl(0.5, 0.5, 10, 2).pct, 28) && N.kjeldahl(0.5, 0.5, 10, 2).mmolNH3 === 10);
  check('nitrogen: Kjeldahl back titration → 28 %', near(N.kjeldahl(1, 0.5, 50, 2, 0.5, 60).pct, 28) && N.kjeldahl(1, 0.5, 50, 2, 0.5, 60).mmolNH3 === 20);
  check('nitrogen: Kjeldahl with HCl (basicity 1)', near(N.kjeldahl(0.25, 0.1, 25, 1).pct, 14));
  check('nitrogen: urea 46.667 %, glycine 18.667 % from formula', near(N.pctFromFormula(2, 60), 46.666666666666664) && near(N.pctFromFormula(1, 75), 18.666666666666668));
  // Taro flour, from Rindiani et al. (2026), BIO Web of Conferences 210: 02006 (CC BY 4.0): protein 2.85, 3.26 and
  // 2.38 % with the paper's stated nitrogen-to-protein factor 6.25. The titres are fibub's reconstruction for a
  // 1.000 g sample and 0.1 M H2SO4; the step sizes are pinned to closed forms, not to printed decimals.
  const F = 6.25, titres = [1.6286, 1.8629, 1.36], proteins = [2.85, 3.26, 2.38];
  titres.forEach((V, i) => h.near(`nitrogen: taro flour titre ${V} mL gives ${proteins[i]} % crude protein`, N.kjeldahl(1, 0.1, V, 2).pct * F, proteins[i], 0.005));
  h.near('nitrogen: one 0.05 mL step of 0.1 M H2SO4 on 1.000 g is 1.4*2*0.1*0.05 % N', N.kjeldahl(1, 0.1, 0.05, 2).pct, 1.4 * 2 * 0.1 * 0.05, 1e-12);
  h.near('nitrogen: 0.05 mL is worth 0.01 protein points only at 8.75 g', N.kjeldahl(8.75, 0.1, 0.05, 2).pct * F, 0.01, 1e-12);
  check('nitrogen: Kjeldahl is linear in titre, so the protein span is one subtraction', Math.abs((N.kjeldahl(1, 0.1, titres[1], 2).pct - N.kjeldahl(1, 0.1, titres[2], 2).pct) * F - (proteins[1] - proteins[2])) < 0.005);
};
