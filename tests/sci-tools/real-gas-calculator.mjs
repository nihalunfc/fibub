// #916 real gas calculator: cubic equations of state, checked against an independent NumPy/SciPy solution
// (polynomial roots in V, fugacity by integrating the residual Helmholtz energy, saturation by Brent's method).
import * as RG from '../../src/lib/sci/phrealgas.ts';

export default async (check) => {
  const co2 = RG.GASES.find((g) => g.id === 'co2');
  const near = (a, b, tol) => Math.abs(a - b) <= tol * Math.abs(b);
  const want = { vdw: [0.7314551466, -0.2324976576, 0.5627799738, -0.6557478079, 5259392.62], rk: [0.6974474900, -0.2652975575, 0.5197617648, -0.6505079380, 4565775.46], srk: [0.6946656444, -0.2670964686, 0.5614034350, -0.5836053123, 4201424.34], pr: [0.6711773034, -0.2922656804, 0.5200106023, -0.6474447442, 4162542.39] };
  for (const [eos, w] of Object.entries(want)) {
    const a = RG.solveTP(eos, co2, 300, 50e5), b = RG.solveTP(eos, co2, 350, 200e5), s = RG.psat(eos, co2, 280);
    check(`real gas ${eos}: CO2 300 K 50 bar Z and ln phi match SciPy`, near(a.Z, w[0], 1e-8) && near(Math.log(a.phi), w[1], 1e-6));
    check(`real gas ${eos}: CO2 350 K 200 bar Z and ln phi match SciPy`, near(b.Z, w[2], 1e-8) && near(Math.log(b.phi), w[3], 1e-6));
    check(`real gas ${eos}: CO2 saturation pressure at 280 K matches SciPy`, s && near(s.P, w[4], 1e-6));
  }
  check('real gas: ideal gas gives Z = 1 and V = RT/P', (() => { const s = RG.solveTP('ideal', co2, 300, 1e5); return s.Z === 1 && near(s.V, RG.R * 300 / 1e5, 1e-12); })());
  check('real gas: pressure from V inverts solveTP', (() => { const s = RG.solveTP('pr', co2, 320, 80e5); return near(RG.pressure('pr', co2, 320, s.V), 80e5, 1e-9); })());
  check('real gas: no saturation above Tc', RG.psat('pr', co2, 310) === null);
  check('real gas: below saturation the stable root is vapour-like, above it liquid-like', (() => { const s = RG.psat('pr', co2, 280); return RG.solveTP('pr', co2, 280, s.P * 0.97).Z > 0.5 && RG.solveTP('pr', co2, 280, s.P * 1.03).Z < 0.2; })());
  check('real gas: vdW critical isotherm gives Z close to 3/8 at the critical point', near(RG.solveTP('vdw', co2, co2.Tc, co2.Pc).Z, 0.375, 1e-3));
  check('real gas: cubic roots of (x-1)(x-2)(x-3)', RG.cubicRoots(-6, 11, -6).every((r, i) => Math.abs(r - (i + 1)) < 1e-12));
  // Pinned by the blog article on hydrogen tanks (src/blog/discoveries/hydrogen-tank-equation-of-state-pressure-error.md).
  const h2 = RG.GASES.find((g) => g.id === 'h2');
  check('real gas: hydrogen at 288.15 K and 70 MPa, Z from the five equations', (() => {
    const want = [1, 1.6789, 1.5049, 1.4842, 1.3959];
    return RG.EOS_LIST.every((e, i) => Math.abs(RG.solveTP(e, h2, 288.15, 70e6).Z - want[i]) < 5e-5);
  })());
  check('real gas: 5 kg of hydrogen in a 128 litre tank at 288.15 K, pressure from each equation', (() => {
    const want = [46.42, 86.29, 69.78, 68.30, 62.45]; // MPa
    const rows = RG.containerPressures(h2, 288.15, 5000 / h2.M, 0.128);
    return rows.every((r, i) => Math.abs(r.P / 1e6 - want[i]) < 0.005);
  })());
  // Pinned by the blog article on the Challenger Deep explosive eruptions
  // (src/blog/discoveries/challenger-deep-explosive-eruption-6000-m-supercritical-water-volume-at-600-bar-checked.md).
  const h2o = RG.GASES.find((g) => g.id === 'h2o');
  check('real gas: water at 600 C and 600 bar, Peng-Robinson 0.0941 L/mol, below the ideal 0.121', (() => {
    const pr = RG.solveTP('pr', h2o, 873.15, 600e5).V * 1e3, id = RG.solveTP('ideal', h2o, 873.15, 600e5).V * 1e3;
    return Math.abs(pr - 0.09405) < 5e-5 && Math.abs(id - 0.1210) < 5e-5 && pr < id;
  })());
  check('real gas: water at 600 C and 80 bar, Peng-Robinson 0.867 L/mol', Math.abs(RG.solveTP('pr', h2o, 873.15, 80e5).V * 1e3 - 0.8666) < 5e-4);
  // Pinned by the blog article on Venus calcite and SO2: CO2 at 460 C and 93 bar is nearly ideal (Peng-Robinson Z = 1.008).
  check('real gas: CO2 at 733.15 K and 93 bar, Peng-Robinson Z = 1.0083', Math.abs(RG.solveTP('pr', co2, 733.15, 93e5).Z - 1.0083) < 5e-4);
};
