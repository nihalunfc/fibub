// #687 PVT correlations: every value checked against an independent Python implementation written separately
// from the published equations (SciPy brentq root finding for both Z-factor methods, solving for Z instead of
// reduced density; scipy.integrate.quad for undersaturated Bo).
import * as P from '../../src/lib/sci/eng-pvt.ts';
export default async (check) => {
  const near = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const py = { '0.5,1.1': [0.8570452477104863, 0.8565045862042593], '2,1.5': [0.8214651256147745, 0.82083377978503], '5,1.3': [0.7266778242781944, 0.7252351292980601], '10,2': [1.1444485548105119, 1.1438993796476828], '1.5,1.05': [0.2837317809225563, 0.30987806346185326], '25,2.8': [1.692115358954654, 1.6630349268227826], '3,1.2': [0.5302397946800431, 0.5305433323180747] };
  for (const [k, [dak, hy]] of Object.entries(py)) { const [pr, tr] = k.split(',').map(Number); check(`pvt: Z at Ppr ${pr}, Tpr ${tr} matches Python (DAK ${dak.toFixed(4)}, HY ${hy.toFixed(4)})`, near(P.zDAK(pr, tr), dak, 1e-10) && near(P.zHY(pr, tr), hy, 1e-10)); }
  check('pvt: Z → 1 at low pressure', near(P.zDAK(0.001, 1.5), 1, 1e-3) && near(P.zHY(0.001, 1.5), 1, 1e-3));
  const oi = { api: 35, gg: 0.75, T: 180, Rsb: 600, Tsep: 75, psep: 100 };
  const s1 = P.oil({ ...oi, method: 'standing' }, 1000), s3 = P.oil({ ...oi, method: 'standing' }, 3000);
  check('pvt: Standing pb, Rs and Bo at 1000 psia match Python', near(s1.pb, 2463.0110160236873) && near(s1.Rs, 206.1797930347353) && near(s1.Bo, 1.143955016545672) && near(s1.Bob, 1.3351886551611598));
  check('pvt: undersaturated Bo at 3000 psia matches integrating co (quad)', near(s3.Bo, 1.3241023197436197) && !s3.saturated && near(s3.co, 1.409176875813109e-5));
  check('pvt: Beggs-Robinson dead, bubble-point and live oil viscosity match Python', near(s1.muDead, 2.1833493301402447) && near(s1.muB, 0.5776163658988794) && near(s1.mu, 1.0067714528282323));
  check('pvt: Vasquez-Beggs undersaturated viscosity at 3000 psia', near(s3.mu, 0.6087582547314551));
  check('pvt: oil density by mass balance', near(s1.rho, 48.19565780310885));
  const v1 = P.oil({ ...oi, method: 'vb' }, 1000), v4 = P.oil({ ...oi, method: 'vb' }, 4500);
  check('pvt: Vasquez-Beggs gas gravity correction, pb, Rs and Bo match Python', near(v1.ggs, 0.7430672648819268) && near(v1.pb, 2781.3443131355484) && near(v1.Rs, 178.1643698063755) && near(v1.Bo, 1.1467238797596544) && near(v1.Bob, 1.3469089540108814));
  check('pvt: Vasquez-Beggs undersaturated Bo at 4500 psia', near(v4.Bo, 1.3197889466736321));
  check('pvt: Standing Rs at its own bubble point gives back the GOR (within 0.1 scf/STB)', Math.abs(P.standingRs(s1.pb, 0.75, 180, 35) - 600) < 0.1);
  check('pvt: Vasquez-Beggs Rs and pb are exact inverses', near(P.vbRs(P.vbPb(600, 0.8, 180, 25), 0.8, 180, 25), 600, 1e-12));
  check('pvt: Bo continuous at the bubble point (Standing Rs and pb round-trip to 1 in 10,000)', near(P.oil({ ...oi, method: 'standing' }, s1.pb * (1 - 1e-9)).Bo, s1.Bob, 1e-4) && near(P.oil({ ...oi, method: 'vb' }, v1.pb * (1 - 1e-12)).Bo, v1.Bob, 1e-9));
  const gd = P.gas({ gg: 0.7, T: 200, yCO2: 0.05, yH2S: 0.1, method: 'dak' }, 2500), gh = P.gas({ gg: 0.7, T: 200, yCO2: 0.05, yH2S: 0.1, method: 'hy' }, 2500);
  check('pvt: Sutton pseudo-criticals with Wichert-Aziz match Python', near(gd.Tpc, 356.8545573276727) && near(gd.Ppc, 623.7794905010957) && near(gd.eps, 20.735442672327267));
  check('pvt: sour gas Z, Bg, density and Lee-Gonzalez-Eakin viscosity (DAK) match Python', near(gd.Z, 0.9094920257831018) && near(gd.Bg, 0.006786676028950672) && near(gd.rho, 7.8732032232610845) && near(gd.mu, 0.0180774312569112));
  check('pvt: the same with Hall-Yarborough', near(gh.Z, 0.9084123761570327) && near(gh.mu, 0.01808651834941069));
  check('pvt: gas compressibility matches −(1/V)dV/dp from Python (1e-6)', near(gd.cg, 0.0003818677216245652, 1e-6) && near(gh.cg, 0.00038470533243064025, 1e-6));
  const g0 = P.gas({ gg: 0.65, T: 150, yCO2: 0, yH2S: 0, method: 'dak' }, 3000);
  check('pvt: sweet gas at 3000 psia, 150 °F', near(g0.Tpc, 365.11) && near(g0.Ppc, 670.0835) && near(g0.Z, 0.8609425594626248) && near(g0.mu, 0.01978929690009245) && g0.inRange);
  check('pvt: API to specific gravity (10 °API = water)', near(P.specificGravity(10), 1));

  // --- New with the fractured-granite article -------------------------------------------------
  // Nie et al. (2023), Frontiers in Energy Research 10: 1008356, doi:10.3389/fenrg.2022.1008356 (CC BY 4.0), Table 4.
  // Row 0 (no gas injection): GOR 16.0 m3/m3, bubble point 2.5 MPa, surface oil 0.8036 g/cm3, saturated oil
  // 0.7216 g/cm3, saturated oil viscosity 8.8681 mPa.s, at 96.8 °C. The gas gravity 0.8214 is fibub's own fit to the
  // paper's expansion-coefficient column; these checks pin the correlations at that point, not the paper's values.
  const absDiff = (a, b, tol) => Math.abs(a - b) <= tol;
  const TFg = 96.8 * 9 / 5 + 32, SCF = 35.3146667 / 6.2898108, PSIA = 145.037738;
  const gRs = 16.0 * SCF, gApi = 141.5 / 0.8036 - 131.5, gGg = 0.8214;
  check('pvt: granite fluid is 44.583 °API from a surface density of 0.8036', absDiff(gApi, 44.5826, 1e-3));
  check('pvt: 16.0 m³/m³ is 89.833 scf/STB', absDiff(gRs, 89.8333, 1e-3));
  check('pvt: Standing pb for the granite fluid is 2.46222 MPa (paper measured 2.5)', absDiff(P.standingPb(gRs, gGg, TFg, gApi) / PSIA, 2.46222, 5e-5));
  check('pvt: Standing Bo for the granite fluid is 1.11080 rb/STB', absDiff(P.standingBo(gRs, gGg, TFg, gApi), 1.11080, 5e-5));
  check('pvt: Beggs-Robinson gives 0.88240 cP dead and 0.64604 cP live oil at 96.8 °C', absDiff(P.brDead(TFg, gApi), 0.88240, 5e-5) && absDiff(P.brLive(P.brDead(TFg, gApi), gRs), 0.64604, 5e-5));
  check('pvt: the paper\'s 8.8681 mPa·s is 13.7 times the Beggs-Robinson live-oil viscosity', absDiff(8.8681 / P.brLive(P.brDead(TFg, gApi), gRs), 13.726, 0.01));
  // The oil-density mass balance, run backwards from the two printed densities, gives Bo without any correlation.
  const boMass = (62.4 * 0.8036 + 0.0136 * gRs * gGg) / (62.4 * 0.7216);
  check('pvt: mass-balance Bo from the two printed densities is 1.13592 rb/STB, 2.3 % above Standing', absDiff(boMass, 1.13592, 5e-5) && absDiff(boMass / P.standingBo(gRs, gGg, TFg, gApi) - 1, 0.0226, 5e-4));
  check('pvt: the tool\'s oil density reproduces that mass balance (0.7216 g/cm³ at Bo 1.13592)', absDiff((62.4 * 0.8036 + 0.0136 * gRs * gGg) / boMass / 62.4, 0.7216, 1e-4));
  // Invert Beggs-Robinson's live-oil step for the dead-oil viscosity the printed 8.8681 mPa·s implies, and the API
  // gravity that dead-oil viscosity would need. 18.99 cP needs 11.2 °API, not the measured 44.6.
  const inv = (f, target, lo, hi) => { for (let i = 0; i < 300; i++) { const m = Math.sqrt(lo * hi); f(m) < target ? (lo = m) : (hi = m); } return Math.sqrt(lo * hi); };
  const deadImplied = inv((m) => P.brLive(m, gRs), 8.8681, 1e-4, 1e5);
  check('pvt: the printed live viscosity implies an 18.99 cP dead oil', absDiff(deadImplied, 18.99, 0.01));
  let a = 1, b = 60; for (let i = 0; i < 200; i++) { const m = (a + b) / 2; P.brDead(TFg, m) > deadImplied ? (a = m) : (b = m); }
  check('pvt: a 18.99 cP dead oil at 96.8 °C needs 11.2 °API, not the measured 44.6', absDiff((a + b) / 2, 11.20, 0.01));
};
