// #T83 Gas law calculator. Every check below is pinned to a closed form or an exact identity, so none of them
// drifts when a CODATA constant is revised. Added with the article
// src/blog/discoveries/seawater-electrolysis-hydrogen-volumes-exactly-half-faraday-slip.md.
import { solveIdeal, combined, vdwPressure, vdwVolume, vdwCritical, VDW, R, P_UNITS, V_UNITS, MOLAR_VOLUME, toK, fromK, density, molarMassFromDensity } from '../../src/lib/sci/gas.ts';
import * as FAR from '../../src/lib/sci/faraday.ts';

export default async (check, h) => {
  // The stored molar volumes are the closed forms, not rounded decimals.
  h.rel('gas: molar volume at 0 °C, 1 atm = R·273.15/101325', MOLAR_VOLUME.stpOld, (R * 273.15) / P_UNITS.atm, 1e-15);
  h.rel('gas: molar volume at 0 °C, 1 bar = R·273.15/1e5', MOLAR_VOLUME.stpIupac, (R * 273.15) / P_UNITS.bar, 1e-15);
  h.rel('gas: molar volume at 25 °C, 1 bar = R·298.15/1e5', MOLAR_VOLUME.satp, (R * 298.15) / P_UNITS.bar, 1e-15);
  h.rel('gas: solveIdeal reproduces the stored STP molar volume', solveIdeal({ P: P_UNITS.atm, n: 1, T: 273.15 }).V, MOLAR_VOLUME.stpOld, 1e-15);

  // All four solving paths must close on each other exactly.
  const s0 = { P: P_UNITS.atm, V: 0.0224, n: 1, T: 273.15 };
  const V = solveIdeal({ P: s0.P, n: s0.n, T: s0.T }).V;
  h.rel('gas: V then P closes', solveIdeal({ V, n: s0.n, T: s0.T }).P, s0.P, 1e-12);
  h.rel('gas: V then n closes', solveIdeal({ P: s0.P, V, T: s0.T }).n, s0.n, 1e-12);
  h.rel('gas: V then T closes', solveIdeal({ P: s0.P, V, n: s0.n }).T, s0.T, 1e-12);
  check('gas: solveIdeal names the quantity it worked out', solveIdeal({ P: s0.P, n: 1, T: 300 }).solved === 'V'
    && solveIdeal({ V: 0.0224, n: 1, T: 300 }).solved === 'P');
  // One atmosphere is exactly 101325 Pa, so the volume ratio between 1 bar and 1 atm is exact.
  h.rel('gas: V(1 bar)/V(1 atm) = 101325/100000 exactly',
    solveIdeal({ P: P_UNITS.bar, n: 1, T: 300 }).V / solveIdeal({ P: P_UNITS.atm, n: 1, T: 300 }).V, P_UNITS.atm / P_UNITS.bar, 1e-15);
  // Temperature scales: 0 °C and 32 °F are the same point, and 1 K = 1.8 °F exactly.
  h.rel('gas: 0 °C and 32 °F are the same kelvin', toK(0, '°C'), toK(32, '°F'), 1e-15);
  h.rel('gas: 100 K is 180 °F apart', fromK(373.15, '°F') - fromK(273.15, '°F'), 180, 1e-13);

  // The combined gas law must agree with PV = nRT at fixed amount.
  const c = combined({ P: P_UNITS.atm, V: 2e-3, T: 298.15 }, { P: 2 * P_UNITS.atm, T: 373.15 });
  h.rel('gas: combined law V2 = V1 (P1/P2)(T2/T1)', c.value, 2e-3 * 0.5 * (373.15 / 298.15), 1e-14);
  check('gas: combined law says which value it filled in', c.key === 'V');

  // van der Waals: with a = b = 0 it is the ideal gas, exactly; and its critical point always has Z_c = 3/8.
  h.rel('gas: van der Waals with a = b = 0 is ideal', vdwPressure(1, 0.0224, 273.15, 0, 0), solveIdeal({ V: 0.0224, n: 1, T: 273.15 }).P, 1e-15);
  for (const g of [VDW[0], VDW[7], VDW[12]]) {
    const { Tc, Pc, Vc } = vdwCritical(g.a, g.b);
    h.rel(`gas: ${g.id} critical compressibility Pc·Vc/RTc = 3/8`, (Pc * Vc) / (R * Tc), 3 / 8, 1e-13);
    // The gas-like root of the cubic must return the pressure it was asked for.
    const Vm = vdwVolume(1, 10 * P_UNITS.bar, 2 * Tc, g.a, g.b);
    h.rel(`gas: ${g.id} vdW volume inverts vdW pressure`, vdwPressure(1, Vm, 2 * Tc, g.a, g.b), 10 * P_UNITS.bar, 1e-9);
  }

  // Density and molar mass are exact inverses of each other.
  const rho = density(P_UNITS.atm, 300, 28.014);
  h.rel('gas: density and molar mass invert', molarMassFromDensity(rho, P_UNITS.atm, 300), 28.014, 1e-12);

  // Unit tables: the volume units are exact decimal definitions.
  check('gas: 1 L = 1e-3 m³, 1 mL = 1e-6 m³, 1 cm³ = 1 mL', V_UNITS.L === 1e-3 && V_UNITS.mL === 1e-6 && V_UNITS['cm³'] === V_UNITS.mL);
  h.rel('gas: torr is 1/760 atm exactly', P_UNITS.torr * 760, P_UNITS.atm, 1e-15);

  // The electrolysis slip of the seawater-hydrogen article, as an exact identity rather than a decimal.
  // Faraday's law gives the same mass of hydrogen whether you count atoms (1 electron, 1.008 g/mol) or
  // molecules (2 electrons, 2.016 g/mol). Pairing the atomic mass with the molecular stoichiometry halves it.
  const H2 = FAR.sub('H2');
  check('gas: the Faraday table pairs 2 electrons with the H₂ molar mass', H2.n === 2 && H2.gas === true);
  for (const Q of [128.82, 121.60, 113.82, 93.29, 181.77, 221.93, 263.72]) {
    h.rel(`gas: H₂ mass from ${Q} C is the same counting atoms or molecules`,
      FAR.moles(Q, 2) * H2.M, FAR.moles(Q, 1) * (H2.M / 2), 1e-15);
    // moles(Q, 2) must be exactly Q/2F, which is what makes the paper's Ar = 1 with n = 2 exactly half.
    h.rel(`gas: Ar = 1 g/mol with n = 2 gives exactly half the moles of H₂ at ${Q} C`,
      FAR.moles(Q, 2), 2 * (((Q * 1) / (2 * FAR.F)) / 2), 1e-15);
    // faraday.ts and gas.ts must agree on the volume to the last bit: both are nRT/P.
    h.rel(`gas: faraday.gasVolume and solveIdeal agree at ${Q} C`,
      FAR.gasVolume(FAR.moles(Q, 2), 300, P_UNITS.atm / 1000), solveIdeal({ P: P_UNITS.atm, n: FAR.moles(Q, 2), T: 300 }).V * 1000, 1e-13);
  }
  // The thermoneutral voltage of water electrolysis, 285.83 kJ/mol over two faradays, to the millivolt.
  h.near('gas: thermoneutral voltage ΔH/2F', 285830 / (2 * FAR.F), 1.4812, 5e-4);
};
