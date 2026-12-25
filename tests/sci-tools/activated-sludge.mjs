// #T157 Activated sludge sizer. Expected values worked out independently in Python from the complete-mix steady-state
// mass balances (Monod effluent BOD, biomass with endogenous decay and cell debris, tank volume from SRT and MLSS,
// oxygen demand, air flow, return and waste sludge), and from the operating point of the palm oil mill effluent
// study used in the blog article palm-oil-mill-wastewater-activated-sludge-hrt-mlss-sludge-age
// (Jagaba et al. 2023, Agriculture 13(8): 1531, CC BY 4.0).
import { size, effluentS, minSrt } from '../../src/lib/sci/asludge.ts';

const BASE = { Q: 4000, S0: 200, srt: 8, mlss: 3000, Y: 0.6, kd: 0.1, fd: 0.15, mumax: 5, Ks: 40, nbVSS: 20, iTSS: 10, vssRatio: 0.85, bcodRatio: 1.6, ote: 0.1, Xr: 8000 };

export default async (check, h) => {
  const near = (a, b, t = 1e-6) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));

  check('activated sludge: Monod effluent BOD = Ks(1 + kd SRT) / (SRT(mumax - kd) - 1)', near(effluentS(BASE), 1.884817, 1e-6) && effluentS({ ...BASE, srt: 0.2 }) === Infinity);
  check('activated sludge: washout sludge age', near(minSrt(BASE), 0.245902, 1e-6) && near(minSrt({ ...BASE, S0: 4486 }), 0.2059388, 1e-6));

  const r = size(BASE);
  check('activated sludge: BOD removed, biomass and debris', near(r.S, 1.884817, 1e-6) && near(r.removed, 792.4607, 1e-6) && near(r.bio, 264.1536, 1e-6) && near(r.debris, 31.6984, 1e-5));
  check('activated sludge: sludge production and observed yield', near(r.pxVSS, 375.852, 1e-6) && near(r.pxTSS, 468.0612, 1e-6) && near(r.yobs, 0.474285, 1e-6));
  check('activated sludge: tank volume, retention time, MLVSS and F/M', near(r.V, 1248.163, 1e-6) && near(r.hrt, 7.489, 1e-4) && near(r.mlvss, 2408.993, 1e-6) && near(r.fm, 0.266062, 1e-6));
  check('activated sludge: oxygen demand, air flow, recycle and waste flow', near(r.o2, 847.827, 1e-6) && near(r.airM3min, 21.0781, 1e-5) && near(r.R, 0.6, 1e-9) && near(r.Qw, 58.5076, 1e-6));
  check('activated sludge: volumetric load = Q S0 / V', near(r.olr, (BASE.Q * BASE.S0) / 1000 / r.V, 1e-12));

  // A longer sludge age removes more BOD, makes less sludge and needs more oxygen and a bigger tank.
  const long = size({ ...BASE, srt: 20 });
  check('activated sludge: a longer sludge age means less sludge, more oxygen, a bigger tank', long.S < r.S && long.pxTSS < r.pxTSS && long.o2 > r.o2 && long.V > r.V);

  // The palm oil mill effluent reactor: 7.5 L at a 2-day retention time, 4,486 mg/L BOD, 5,000 mg/L MLSS.
  const POME = { ...BASE, Q: 0.00375, S0: 4486, mlss: 5000, nbVSS: 0, iTSS: 0, srt: 4.2282 };
  const p = size(POME);
  check('activated sludge: POME reactor sludge age holds 7.5 L at 5,000 mg/L', Math.abs(p.V - 0.0075) < 1e-6 && near(p.hrt, 48, 1e-4));
  check('activated sludge: POME loading, F/M and oxygen', near(p.olr, 2.243, 1e-3) && near(p.fm, 0.5277, 1e-3) && near(p.o2 * 1000, 16.19, 1e-2) && near(p.S, 2.8863, 1e-3));

  // New with the article on the Shaowu Carrousel oxidation ditch (E3S Web Conf. 370, 02002): the solids chain,
  // pinned to closed forms. No debris and VSS/TSS of 1 reduce the tool's balance to the design formula.
  {
    const OD = { Q: 333 * 24, S0: 80, srt: 25, mlss: 3500, Y: 1.01, kd: 0, fd: 0, mumax: 5, Ks: 0.4, nbVSS: 0, iTSS: 0, vssRatio: 1, bcodRatio: 1.6, ote: 0.1, Xr: 7350 };
    const r = size(OD);
    // V = srt*Y*removed/(X*(1+kd*srt)); with kd = 0 that is srt*Y*removed/X.
    h.rel('activated sludge: volume is srt*Y*removed/X at zero decay', r.V, OD.srt * OD.Y * r.removed * 1000 / OD.mlss, 1e-12);
    // The solids in the tank are the daily waste times the sludge age.
    h.rel('activated sludge: tank solids = daily waste x sludge age', r.V * OD.mlss / 1000, r.pxTSS * OD.srt, 1e-12);
    // Waste flow is the daily solids divided by the return concentration.
    h.rel('activated sludge: waste flow = solids / return concentration', r.Qw, r.pxTSS * 1000 / OD.Xr, 1e-12);
    // Return ratio is X/(Xr - X), exactly 10/11 for 3500 and 7350 mg/L.
    h.rel('activated sludge: return ratio 3500/(7350-3500) is 10/11', r.R, 10 / 11, 1e-12);
    // HRT is 24 V / Q, so halving the flow doubles it.
    h.rel('activated sludge: HRT is 24 V / Q', r.hrt, 24 * r.V / OD.Q, 1e-12);
    // Doubling the MLSS halves the volume, with the removed load untouched.
    h.rel('activated sludge: doubling the MLSS halves the volume', size({ ...OD, mlss: 2 * OD.mlss }).V, r.V / 2, 1e-12);
    // At zero decay the volume per kilogram of BOD removed is proportional to the sludge age.
    { const d = size({ ...OD, srt: 50 });
      h.rel('activated sludge: volume per BOD removed is linear in sludge age at zero decay', d.V / d.removed, 2 * r.V / r.removed, 1e-12); }
    // The decay term divides the volume by exactly (1 + kd*srt).
    { const d = size({ ...OD, kd: 0.06 });
      h.rel('activated sludge: decay divides the volume by 1 + kd*srt', d.V * (1 + 0.06 * OD.srt) / d.removed, r.V / r.removed, 1e-12); }
    check('activated sludge: a yield above 1 leaves almost no oxygen demand for carbon',
      r.o2 > 0 && r.o2 < 0.3 * size({ ...OD, Y: 0.6, kd: 0.06 }).o2);
  }
};
