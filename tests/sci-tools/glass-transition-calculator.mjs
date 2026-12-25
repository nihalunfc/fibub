// #T102 Glass transition calculator: src/lib/sci/glass.ts (Fox, the weight average, Gordon-Taylor with the
// Simha-Boyer k and a Kwei q, the inverse solvers, mole fractions and Flory-Fox), pinned to closed forms and to
// the cases in the blog article
// src/blog/discoveries/hard-candy-glass-transition-couchman-karasz-recovered.md.
import { fox, linear, gordonTaylor, simhaBoyer, solveGT, foxTrade, moleFractions, floryFox, floryFoxMn, material, MATERIALS, K0 } from '../../src/lib/sci/glass.ts';

export default async (check, h) => {
  // --- Closed forms ---
  h.near('glass: one component is its own Tg under Fox', fox([3.7], [400]), 400, 1e-12);
  h.near('glass: one component is its own Tg as a weight average', linear([3.7], [400]), 400, 1e-12);
  // Equal weights: Fox is the harmonic mean in kelvin, the weight average the arithmetic mean.
  const A = 378.15, B = 138.15;
  h.near('glass: equal weights put Fox at the harmonic mean of the two kelvin values',
    fox([1, 1], [A, B]), (2 * A * B) / (A + B), 1e-10);
  h.near('glass: and the weight average at the arithmetic mean', linear([1, 1], [A, B]), (A + B) / 2, 1e-12);
  h.near('glass: Fox normalises its weights, so 50/50 and 7/7 agree', fox([7, 7], [A, B]), fox([0.5, 0.5], [A, B]), 1e-12);
  h.near('glass: Gordon-Taylor with k = 1 is the weight average', gordonTaylor(0.37, A, B, 1), 0.63 * A + 0.37 * B, 1e-12);
  h.near('glass: Gordon-Taylor at w2 = 0 is Tg1', gordonTaylor(0, A, B, 2.5), A, 1e-12);
  h.near('glass: Gordon-Taylor at w2 = 1 is Tg2', gordonTaylor(1, A, B, 2.5), B, 1e-12);
  // A Kwei q adds q*w1*w2, which is largest at the half-way point.
  h.near('glass: a Kwei q of 40 K adds exactly 10 K at w2 = 0.5',
    gordonTaylor(0.5, A, B, 1.7, 40) - gordonTaylor(0.5, A, B, 1.7), 10, 1e-12);
  // Simha-Boyer is a plain ratio.
  h.near('glass: Simha-Boyer k is rho1.Tg1 / rho2.Tg2', simhaBoyer(1.25, A, 1.0, B), (1.25 * A) / B, 1e-12);
  // Flory-Fox is linear in 1/Mn, and the molar mass for a d-degree drop is K/d.
  h.near('glass: Flory-Fox drops Tg by K/Mn', floryFox(400, 1e5, 2e4) - 400, -5, 1e-12);
  h.near('glass: and reaches a 5 K drop at Mn = K/5', floryFoxMn(1e5, 5), 2e4, 1e-12);
  // Mole fractions of equal masses go as the reciprocals of the unit molar masses.
  const mf = moleFractions([50, 50], [100, 50]);
  h.near('glass: equal masses of M = 100 and M = 50 are one third and two thirds', mf[0], 1 / 3, 1e-12);

  // --- The materials table the tool ships with ---
  check('glass: every stored Tg is above absolute zero and every density positive',
    MATERIALS.every((m) => m.tg + K0 > 0 && m.rho > 0 && m.M > 0));
  check('glass: sucrose and water are in the table, as the Gordon-Taylor card assumes',
    !!material('SUC') && !!material('H2O'));

  // --- Blog article: nine hard candies (Ozel et al. 2024, Front. Food Sci. Technol. 4: 1263380) ---
  const TG = [-135, 5, 31, 87, 66, 112, 180].map((t) => t + K0);          // Table 2, converted to kelvin
  const DCP = [1.94, 0.75, 0.63, 0.61, 0.60, 0.47, 0.40];                 // Table 2
  const CANDY = [                                                          // Table 3 composition, Table 5 Tg (degC)
    [[4.97, 38.40, 50.81, 3.87, 0.00, 1.21, 0.75], 2.13],
    [[7.08, 25.44, 33.65, 2.56, 29.97, 0.80, 0.49], 4.03],
    [[6.43, 15.57, 20.60, 1.57, 55.04, 0.49, 0.30], 15.21],
    [[5.83, 7.20, 9.53, 0.73, 76.35, 0.23, 0.14], 25.61],
    [[2.04, 0, 0, 0, 97.96, 0, 0], 53.32],
    [[5.93, 0.12, 6.15, 7.80, 73.88, 2.27, 3.85], 34.30],
    [[4.64, 0.25, 13.09, 16.59, 52.40, 4.84, 8.19], 44.02],
    [[5.31, 0.39, 20.51, 26.00, 27.37, 7.58, 12.83], 43.38],
    [[5.60, 0.55, 28.76, 36.46, 0.00, 10.63, 18.00], 45.23],
  ];
  const w8 = (w, f) => w.reduce((a, wi, i) => a + wi * f(i), 0);
  const ckLin = (w) => w8(w, (i) => DCP[i] * TG[i]) / w8(w, (i) => DCP[i]) - K0;
  check('candy: every printed composition adds to 100.00 +/- 0.01 %',
    CANDY.every(([w]) => Math.abs(w.reduce((a, b) => a + b, 0) - 100) <= 0.011));
  const ckGap = Math.max(...CANDY.map(([w, m]) => Math.abs(ckLin(w) - m)));
  check(`candy: the linear Couchman-Karasz rule reproduces all nine printed Tg to 0.01 degC (worst ${ckGap.toFixed(3)})`, ckGap <= 0.011);
  const foxErr = CANDY.map(([w, m]) => fox(w, TG) - K0 - m);
  h.near('candy: Fox is high by 6.60 degC on average', foxErr.reduce((a, b) => a + b, 0) / 9, 6.6, 0.01);
  h.near('candy: and by 8.81 degC at worst', Math.max(...foxErr.map(Math.abs)), 8.81, 0.01);
  check('candy: Fox is high for every one of the nine, never low', foxErr.every((e) => e > 0));
  const linErr = CANDY.map(([w, m]) => linear(w, TG) - K0 - m);
  h.near('candy: the plain weight average is 21.85 degC high on average', linErr.reduce((a, b) => a + b, 0) / 9, 21.85, 0.01);

  // The one-sugar candy: the multicomponent rule collapses to Gordon-Taylor with k = dcp(water)/dcp(sucrose).
  const Tg1 = 66 + K0, Tg2 = -135 + K0, k = DCP[0] / DCP[4];
  h.near('candy: that k is exactly 97/30', k, 97 / 30, 1e-12);
  h.near('candy: Gordon-Taylor at 2.04 % water gives the printed 53.32 degC', gordonTaylor(0.0204, Tg1, Tg2, k) - K0, 53.32, 0.005);
  h.near('candy: and the two-component Couchman-Karasz form agrees with it exactly',
    gordonTaylor(0.0204, Tg1, Tg2, k) - K0, ckLin([2.04, 0, 0, 0, 97.96, 0, 0]), 1e-9);
  h.near('candy: solving backwards returns the 2.0400 % water', 100 * solveGT(53.32 + K0, Tg1, Tg2, k), 2.04, 5e-4);
  h.near('candy: the Simha-Boyer k from 1.58 and 1.00 g/cm3 is 3.8788', simhaBoyer(1.58, Tg1, 1.0, Tg2), 3.8788, 1e-4);
  h.near('candy: which puts the glass transition at 50.98 degC', gordonTaylor(0.0204, Tg1, Tg2, simhaBoyer(1.58, Tg1, 1.0, Tg2)) - K0, 50.98, 0.01);
  h.near('candy: one extra wt % of water near 2 % costs 5.96 degC',
    gordonTaylor(0.025, Tg1, Tg2, k) - gordonTaylor(0.015, Tg1, Tg2, k), -5.956, 0.002);
  h.near('candy: Fox on the same two components gives 56.224 degC', fox([2.04, 97.96], [Tg2, Tg1]) - K0, 56.224, 0.002);

  // foxTrade: trading two components against a target must land on the target.
  const tr = foxTrade(320, A, B, [{ w: 0.2, Tg: 300 }]);
  check('glass: foxTrade returns a split of the free 80 %', !!tr && Math.abs(tr.wA + tr.wB - 0.8) < 1e-12);
  if (tr) h.near('glass: and that split hits the target under Fox',
    fox([tr.wA, tr.wB, 0.2], [A, B, 300]), 320, 1e-9);
};
