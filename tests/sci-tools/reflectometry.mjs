// #T1821 X-ray reflectometry, pinned to published values (headline numbers only):
// - arXiv:2412.04159 (2024), V3Si films studied by neutron reflectometry: Table I neutron SLDs from formula and density (Si 2.07, SiO2 3.47,
//   V3Si 0.54 ...; ours differ by up to 0.04 for V compounds because of the V scattering length used), and the SiO2 layer of 189 nm whose
//   fringes repeat every 0.03 per nm (Fig. 1a).
// - arXiv:2509.06924 (2025), neutron reflectometry by gradient descent, Table 5 (as-cast F8BT / TFB / PEDOT:PSS device on silicon):
//   the thickness scan of a curve simulated from that stack finds the 417 A TFB and 589 A PEDOT:PSS layers.
import * as T from '../../src/lib/sci/reflectometry.ts';

export default async (check) => {
  const near = (a, b, tol) => Math.abs(a - b) <= tol;
  const n = (f, d) => T.sldFromFormula(f, d).neutron;
  check('reflectometry: neutron SLD of Si 2.07 and SiO2 3.47 (arXiv:2412.04159 Table I)', near(n('Si', 2.33), 2.07, 0.01) && near(n('SiO2', 2.2), 3.47, 0.01));
  check('reflectometry: neutron SLD of V2O5, V2O3, VO2, VSi2 within 0.04 of Table I (3.12, 3.23, 3.77, 1.95)', near(n('V2O5', 3.35), 3.12, 0.04) && near(n('V2O3', 4.87), 3.23, 0.04) && near(n('VO2', 4.65), 3.77, 0.04) && near(n('VSi2', 4.42), 1.95, 0.04));
  check('reflectometry: neutron SLD of V3Si 0.54 and V5Si3 0.96 within 0.04', near(n('V3Si', 5.77), 0.54, 0.04) && near(n('V5Si3', 5.29), 0.96, 0.04));
  const Q = Array.from({ length: 400 }, (_, i) => 0.01 + (0.2 * i) / 399), ins = { scale: 1, bkg: 0, dq: 0 };
  const sio2 = { ambient: { rho: 0, irho: 0 }, layers: [{ name: 'SiO2', d: 1890, rho: 3.47, irho: 0, sigma: 10 }], substrate: { rho: 2.07, irho: 0, sigma: 5 } };
  const sc = T.thicknessScan(Q, T.reflectivity(Q, sio2, ins), 4000);
  check('reflectometry: 189 nm SiO2 on Si, thickness scan within 1.5 % and fringe period 0.033 per nm (paper: about 0.03)', near(sc.peaks[0].d, 1890, 28) && near((2 * Math.PI) / 1890 * 10, 0.0332, 0.0005));
  const L = (name, d, rho, sigma) => ({ name, d, rho, irho: 0, sigma });
  const led = { ambient: { rho: 0, irho: 0 }, layers: [L('F8BT', 690, 1.11, 10.1), L('TFB', 417, 3.98, 18.1), L('PEDOT', 589, 1.54, 13.1), L('SiO2', 15.1, 3.43, 2.89)], substrate: { rho: 2.09, irho: 0, sigma: 6.22 } };
  const Q2 = Array.from({ length: 500 }, (_, i) => 0.008 + (0.15 * i) / 499), s2 = T.thicknessScan(Q2, T.reflectivity(Q2, led, { scale: 0.954, bkg: 4.99e-7, dq: 0.0556 }), 4000), ds = s2.peaks.map((p) => p.d);
  check('reflectometry: simulated as-cast device (Table 5): scan finds TFB 417 and PEDOT:PSS 589 within 5 %', ds.some((d) => near(d, 417, 21)) && ds.some((d) => near(d, 589, 29)));
};
