// #886 eruption column height and mass eruption rate.
// MTT: an independent scipy solve_ivp integration of the dimensional top-hat plume equations (rtol 1e-11) with events
// for the top and neutral buoyancy, 13 random (F0, α, N): agreed to 3e-6 relative. PL and TH: numpy values of the
// power law and the thermal buoyancy flux.
import * as E from '../../src/lib/sci/eruption.ts';

const MTT = [[1000000000,0.1,0.01,24293.4689915,18454.3364603],[876385416.813,0.0606399414065,0.0143481407208,23024.3412226,17490.2538557],[16756557.3966,0.0859891412825,0.0163288034602,6525.26504642,4956.86460838],[3071381.80143,0.148150911127,0.00618868385099,6733.98430325,5115.41649707],[123461048668,0.0780228837916,0.0274801821346,42953.2787673,32629.1094417],[10497782.7493,0.119351007274,0.0139346075178,5549.83190974,4215.88474647],[2120705.32753,0.0970015859093,0.00581362140295,7950.32970259,6039.40340314],[17175214.7994,0.0786589006327,0.011335876927,9026.09293834,6856.59821015],[46659674502.1,0.1369321031,0.0253588712177,27000.6912512,20510.8558676],[52618051.352,0.0809454726969,0.0175467245042,8482.61780372,6443.75173707],[40474667030.7,0.129371142434,0.00543508778162,85106.3033195,64650.3122668],[1537853.38672,0.129778482316,0.0235782130661,2219.39067165,1685.94210262],[1284110.61244,0.0633512399982,0.00571738284133,8787.485629,6675.34210507]];
const PL = [[3826.05644596,2.45046369633,0.214415961272,14.3696884553],[4370651.00856,1.81183145201,0.242332644897,73.6781820823],[622183.023068,1.90919913637,0.254959368767,57.2881694333],[1.55924296294,2.25351310867,0.253814331322,2.52246049879],[203.2928084,2.28842870343,0.230319482929,7.78292518221],[1494.46320352,1.63404169725,0.240311298645,9.46515656],[26.5574690933,1.76231334044,0.275036467263,4.34296573879],[91.8039369237,1.98519097443,0.29807371998,7.63624165062],[5390143.85035,2.22478994077,0.254122685555,114.272406306],[86.7437969796,1.66065200878,0.296992541322,6.2505896958],[4097.13334628,1.61586561247,0.262348975554,14.32635445],[273389.480914,2.11300330105,0.291729770479,81.4650413536],[1.89299791949,2.02858926326,0.245933588289,2.37331098919],[2.73178838427,2.14132816914,0.285263283848,2.85223661034],[14144.484586,1.76009744774,0.283988152103,26.5616030101],[3685.28577365,2.01088888447,0.27530302077,19.2862752329],[10.8506124095,2.31962671912,0.2683286906,4.39805023723],[323354.262972,1.69161625902,0.280236416113,59.1990085017],[21.8407467143,1.58155261736,0.285522697429,3.81482754128],[1069016.6594,2.37653709642,0.247190971936,73.4945490529]];
const TH = [[234553.513615,1100,802.127548581,1.05828835823,1000,278.79637534,6881069.20908],[150607320.699,1100,884.563348209,0.886087266865,1000,275.573255203,5887394711.25],[105992263.248,1100,1089.10126185,0.860209932168,1000,269.288495528,5377517926.05],[297563262.013,1100,926.815072084,1.03580082483,1000,250.9796271,11447729769],[23296969.7497,1100,1075.72658589,1.13073013182,1000,285.420810668,837950625.733],[20034425.9303,1100,873.665680173,1.10740679956,1000,258.466989704,659890081.086],[143342235.526,1100,818.815376771,1.13019512536,1000,256.580290659,4367622886.89],[751164.374564,1100,895.021449967,1.07653481411,1000,257.142875127,26207617.656],[957813.184902,1100,801.747378532,0.9049978851,1000,266.847552569,34313835.4226],[33853.7032912,1100,989.947983811,0.952169707955,1000,279.011757523,1361267.21783]];

export default async (check) => {
  check('eruption: MTT top and neutral-buoyancy heights equal scipy solve_ivp for ' + MTT.length + ' plumes', MTT.every(([F, a, N, top, nb]) => { const h = E.mttHeight(F, a, N); return Math.abs(h.top / top - 1) < 1e-5 && Math.abs(h.nb / nb - 1) < 1e-5; }));
  { const h1 = E.mttHeight(1e9, 0.1, 0.01), h2 = E.mttHeight(16e9, 0.1, 0.01), h3 = E.mttHeight(1e9, 0.4, 0.01), h4 = E.mttHeight(1e9, 0.1, 0.08);
    check('eruption: MTT scaling H ∝ F0^1/4, α^−1/2, N^−3/4', Math.abs(h2.top / h1.top - 2) < 1e-12 && Math.abs(h3.top / h1.top - 0.5) < 1e-12 && Math.abs(h4.top / h1.top - Math.pow(8, -0.75)) < 1e-12); }
  { const c = E.mttConstants();
    check('eruption: neutral buoyancy is about 0.76 of the top, as in plume theory', Math.abs(c.nb / c.top - 0.76) < 0.01); }
  check('eruption: MTT inverse (buoyancy flux from height) round trip', [1e6, 3e8, 5e11].every((F) => Math.abs(E.mttFlux(E.mttHeight(F, 0.1, 0.012).top, 0.1, 0.012) / F - 1) < 1e-12));
  check('eruption: power law H = a V^b equals numpy for ' + PL.length + ' cases, and inverts', PL.every(([V, a, b, H]) => Math.abs(E.heightFromV(V, a, b) / H - 1) < 1e-10 && Math.abs(E.vFromHeight(H, a, b) / V - 1) < 1e-9));
  check('eruption: Mastin et al. (2009) form: 4000 m³/s DRE gives 14.76 km', Math.abs(E.heightFromV(4000, 2, 0.241) - 14.7614) < 1e-4);
  check('eruption: buoyancy flux from mass rate equals numpy, and inverts', TH.every(([Q, cp, dT, rA, cA, tA, F]) => { const t = { cp, dT, rhoA: rA, cA, tA }; return Math.abs(E.fluxFromQ(Q, t) / F - 1) < 1e-10 && Math.abs(E.qFromFlux(F, t) / Q - 1) < 1e-10; }));
  { const r = E.totals(1e7, 3 * 3600, 2500, 1000);
    check('eruption: 1e7 kg/s for 3 h is 1.08e11 kg, 4.32e7 m³ DRE, 1.08e8 m³ bulk', Math.abs(r.mass - 1.08e11) < 1 && Math.abs(r.dre - 4.32e7) < 1e-3 && Math.abs(r.bulk - 1.08e8) < 1e-3 && E.totals(1, 1, 2500).bulk === undefined); }
  // New with the Mazama article (Wiejaczka and Giachetti 2022, Front. Earth Sci. 10:853021, CC BY): plume heights of 19, 25 and 30 km
  // with mass eruption rates of 3.1e7, 8.6e7 and 2e8 kg/s. The Mastin power law at 2500 kg/m3 must land within 9 % of all three.
  { const q = (H) => E.vFromHeight(H, 2, 0.241) * 2500, ok = [[19, 3.1e7], [25, 8.6e7], [30, 2e8]].every(([H, Q]) => Math.abs(q(H) / Q - 1) < 0.09);
    check('eruption: Mastin power law gives 2.85e7, 8.90e7 and 1.90e8 kg/s for 19, 25 and 30 km, within 9 % of the Mazama paper', ok && Math.abs(q(19) / 2.85e7 - 1) < 2e-3 && Math.abs(q(25) / 8.90e7 - 1) < 2e-3 && Math.abs(q(30) / 1.897e8 - 1) < 2e-3); }
  // New with the Etna 12 March 2021 article (Kampouri et al. 2025, Atmos. Chem. Phys. 25, 7343-7368, CC BY 4.0):
  // mass eruption rates of 12,000, 58,800 and 6,300 kg/s with plume heights of 5.8 and 10 km above sea level.
  // With a 3.3 km vent (our assumption) and a dense-rock density of 2500 kg/m3, two of the three pairs agree with the
  // power law and the 10 km one is out by a factor of 6.4; plume theory cannot close that gap at a normal stratification.
  { const ad = (a, b, t) => Math.abs(a - b) <= t, RHO = 2500, VENT = 3.3;
    const TH = { cp: 1100, dT: 1000, rhoA: 1.0, cA: 1000, tA: 273 };
    const hv = (Q) => E.heightFromV(Q / RHO, 2, 0.241), qh = (hAsl) => E.vFromHeight(hAsl - VENT, 2, 0.241) * RHO;
    const top = (Q, N) => E.mttHeight(E.fluxFromQ(Q, TH), 0.1, N).top / 1000;
    check('eruption: 12,000 kg/s gives 2.919 km above the vent, 6.22 km above sea level', ad(hv(12000), 2.919, 5e-4) && ad(hv(12000) + VENT, 6.22, 5e-3));
    check('eruption: 6,300 kg/s reproduces the paper’s own 5.80 km above sea level', ad(hv(6300) + VENT, 5.80, 5e-3) && ad(qh(5.8), 6310, 5));
    check('eruption: a 10 km a.s.l. top over a 3.3 km vent needs 377,180 kg/s, 6.4 times the printed 58,800', ad(qh(10), 377180, 5) && ad(qh(10) / 58800, 6.41, 0.01) && ad(hv(58800) + VENT, 7.58, 5e-3));
    check('eruption: plume theory at alpha 0.1 reaches 8.63 km a.s.l. on 58,800 kg/s with N = 0.010, and needs N = 0.00738 for 10 km', ad(top(58800, 0.010) + VENT, 8.63, 5e-3) && ad(top(58800, 0.012) + VENT, 7.95, 5e-3) && ad(top(58800, 0.00738) + VENT, 10, 5e-3));
    check('eruption: 58,800 kg/s for 1 h 45 min is 3.704e8 kg, and 377,180 kg/s would be 2.376e9 kg', ad(E.totals(58800, 1.75 * 3600, RHO).mass, 3.7044e8, 1) && ad(E.totals(377180, 1.75 * 3600, RHO).mass / 1e6, 2376, 1));
  }
};
