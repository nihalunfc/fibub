// #T1434 Rainwater harvesting calculator. Closed-form checks of the catch identity, the driest-stretch tank rule
// and the month-by-month tank simulation, plus the published case of Badriyyah et al. (2024), BIO Web of
// Conferences 148: 02031, doi:10.1051/bioconf/202414802031 (CC BY 4.0): roof 627.969 m2, runoff coefficient 0.95.
import { monthYield, tankNeeded, simulate, ROOFS, DAYS } from '../../src/lib/gaps/rainwater-harvesting.ts';

export default async (check, h) => {
  // 1 mm of rain on 1 m2 is 1 litre, and the coefficient scales it.
  h.near('rainwater: 1 mm on 1 m2 at c = 1 is exactly 1 litre', monthYield(1, 1, 1, 0, 0).net, 1, 0);
  h.near('rainwater: a metal roof keeps 19/20 of it', monthYield(1, 1, ROOFS[0].c, 0, 0).net, 19 / 20, 1e-15);
  // The first flush can never take more than the month's gross catch.
  const ff = monthYield(100, 5, 0.9, 50, 3);
  check('rainwater: the first flush loss is capped at the gross catch', ff.lost === ff.gross && ff.net === 0);
  h.near('rainwater: two 2 mm flushes off 100 m2 at c = 0.8 lose 320 L', monthYield(100, 10, 0.8, 2, 2).lost, 2 * 100 * 2 * 0.8, 1e-12);

  // A single run of consecutive deficits: the tank is exactly that run's total.
  const ys = [10, 10, 10, 0, 0, 10, 10, 10, 10, 10, 10, 10], ds = Array(12).fill(5);
  h.near('rainwater: one deficit run of two months at 5 each needs exactly 10', tankNeeded(ys, ds), 10, 0);
  h.near('rainwater: no tank is needed when every month is in surplus', tankNeeded(Array(12).fill(9), Array(12).fill(4)), 0, 0);
  // When every month is in deficit, the rule returns the whole year's shortfall. This is the identity behind the
  // 2,645.98 m3 "tank" the paper rejected: a yearly deficit, which no tank can store its way out of.
  const lean = [1, 2, 3, 1, 2, 3, 1, 2, 3, 1, 2, 3], want = Array(12).fill(9);
  h.near('rainwater: all-deficit year gives annual demand minus annual supply', tankNeeded(lean, want), 12 * 9 - lean.reduce((a, b) => a + b, 0), 1e-12);
  check('rainwater: and that size still cannot meet the demand', simulate(lean, want, tankNeeded(lean, want)).coverage < 25);

  // The simulation's own whole-year balance: what is met plus what overflows plus what is left is the supply.
  const sim = simulate(ys, ds, 10);
  h.near('rainwater: suggested size meets all of the demand and no more', sim.coverage, 100, 1e-9);
  h.near('rainwater: met + overflow accounts for the supply', sim.met + sim.overflow, ys.reduce((a, b) => a + b, 0), 1e-9);

  // The published case. Catch = area x rain x c, month by month.
  const AREA = 627.969, C = 0.95;
  const RAIN = [186, 205, 352, 218, 150, 61, 0, 26, 0, 37, 422, 262];
  const PAPER = [110.96, 122.30, 209.99, 130.05, 89.49, 36.39, 0, 15.51, 0, 22.07, 251.75, 156.30];
  const DEM = [73.77, 67.07, 77.13, 67.07, 77.13, 73.77, 70.42, 77.13, 70.42, 73.77, 73.77, 70.42];
  const got = RAIN.map((r) => monthYield(AREA, r, C, 0, 0).net / 1000);
  check('rainwater: all twelve published monthly catches reproduce within 0.005 m3', got.every((v, i) => Math.abs(v - PAPER[i]) < 0.005));
  h.near('rainwater: the published annual catch of 1144.82 m3 reproduces', got.reduce((a, b) => a + b, 0), 1144.82, 0.01);
  // June to October is the only deficit run, so the tank must equal its total, and that is the paper's 291.55 m3.
  const run = [5, 6, 7, 8, 9].reduce((a, i) => a + (DEM[i] - got[i]), 0);
  h.near('rainwater: the tank rule returns the June-to-October shortfall', tankNeeded(got, DEM), run, 1e-9);
  h.near('rainwater: which is the published 291.55 m3 reservoir', tankNeeded(got, DEM), 291.55, 0.02);
  // The full demand table is in deficit every month, so the rule returns the year's gap: the rejected 2645.98 m3.
  const FULL = [320.76, 291.6, 335.34, 291.6, 335.34, 320.76, 306.18, 335.34, 306.18, 320.76, 320.76, 306.18];
  h.near('rainwater: the full demand table gives the rejected 2645.98 m3', tankNeeded(got, FULL), FULL.reduce((a, b) => a + b, 0) - got.reduce((a, b) => a + b, 0), 1e-9);
  h.near('rainwater: and with it only 30.2 % of the full demand is met', simulate(got, FULL, 2645.98).coverage, 30.2, 0.05);
  check('rainwater: with no tank at all two thirds of the served demand is still met', Math.abs(simulate(got, DEM, 0).coverage - 66.56) < 0.05);
  // The paper's demand table counts whole working days of 14.58 m3, 260 of them.
  check('rainwater: the demand table is 260 working days of 14.58 m3', FULL.every((d) => Math.abs(d / 14.58 - Math.round(d / 14.58)) < 0.002) && Math.abs(FULL.reduce((a, b) => a + b, 0) / 14.58 - 260) < 0.01);
  h.near('rainwater: the tool spreads a daily use over 365.25 days', DAYS.reduce((a, b) => a + b, 0), 365.25, 0);
};
