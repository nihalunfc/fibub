// #924 wave packet: transfer-matrix transmission against the closed-form barrier formula and an independent
// SciPy solve_ivp integration; the split-step simulation against the packet-averaged transmission and a NumPy
// split-step written for the tests.
import * as P from '../../src/lib/sci/phpacket.ts';

export default async (check, h) => {
  const c = 0.5, near = (a, b, t) => Math.abs(a - b) <= t;
  check('packet: transfer matrix equals the rectangular-barrier formula (below, at and above V0)', [0.3, 1, 1.25, 2, 5].every((E) => near(P.transmission(E, [{ x0: -0.75, x1: 0.75, V: 1.25 }], c), P.rectT(E, 1.25, 1.5, c), 1e-9)));
  check('packet: rectangular T(1) = 0.2837503', near(P.rectT(1, 1.25, 1.5, c), 0.28375026623564, 1e-12));
  check('packet: double barrier T(E) matches SciPy solve_ivp', [[0.5, 0.0020174147657741], [1, 0.0016634444035459], [1.5, 0.0043462695758183], [2, 0.0674267030222918]].every(([E, t]) => near(P.transmission(E, [{ x0: -2, x1: -1, V: 3 }, { x0: 1, x1: 2, V: 3 }], c), t, 1e-9)));
  check('packet: Gaussian barrier by thin steps matches SciPy solve_ivp (0.2365217)', near(P.transmission(1, P.staircase((x) => 1.25 * Math.exp(-x * x / 2), -5, 5, 2000), c), 0.23652167201, 2e-6));
  check('packet: step T = 4k₁k₂/(k₁+k₂)²', near(P.transmission(2, [{ x0: 0, x1: Infinity, V: 1 }], c), (4 * Math.SQRT2) / (Math.SQRT2 + 1) ** 2, 1e-12) && P.transmission(0.5, [{ x0: 0, x1: Infinity, V: 1 }], c) === 0);
  const b = P.barrierV({ id: 'rect', V0: 1.25, a: 1.5, d: 0 });
  const pt = P.packetT(b.segs, c, 1.5, 4);
  check('packet: packet-averaged T = 0.356046 (SciPy quad)', near(pt, 0.35604598437, 2e-6));
  const r = P.simulate({ x0: -100, x1: 100, N: 2048, c, hbar: 1, V: b.V, xc: -20, sigma: 4, k0: 1.5, tEnd: 55, dt: 0.02, frames: 10, split: 0 });
  check('packet: split-step T matches the NumPy split-step (0.356133)', near(r.T, 0.35613276282, 2e-6));
  check('packet: split-step T within 0.001 of the packet-averaged transmission', near(r.T, pt, 1e-3));
  check('packet: probability is conserved (R + T = 1)', near(r.R + r.T, 1, 1e-9));
  check('packet: frames recorded', r.frames.length === 11 && r.frames[0].t === 0);
  { const bd = P.barrierV({ id: 'double', V0: 3, a: 1, d: 2 }); const s = P.simulate({ x0: -100, x1: 100, N: 2048, c, hbar: 1, V: bd.V, xc: -25, sigma: 6, k0: 2, tEnd: 80, dt: 0.01, frames: 4, split: 0 });
    check(`packet: double barrier simulation agrees with its packet average (${s.T.toFixed(4)} vs ${P.packetT(bd.segs, c, 2, 6).toFixed(4)})`, near(s.T, P.packetT(bd.segs, c, 2, 6), 2e-3) && near(s.R + s.T, 1, 1e-9)); }
  { const bs = P.barrierV({ id: 'step', V0: 1, a: 0, d: 0 }); const s = P.simulate({ x0: -100, x1: 100, N: 2048, c, hbar: 1, V: bs.V, xc: -25, sigma: 6, k0: 2, tEnd: 45, dt: 0.01, frames: 4, split: 0 });
    check(`packet: step simulation agrees with its packet average (${s.T.toFixed(4)})`, near(s.T, P.packetT(bs.segs, c, 2, 6), 2e-3)); }

  // --- Field emission from the triangular Fowler-Nordheim barrier, for the audit of Nanomaterials 14(11): 988
  // (doi:10.3390/nano14110988, CC BY 4.0). See
  // src/blog/discoveries/nanotube-field-emission-enhancement-factor-from-two-printed-fields.md.
  {
    const CE = 0.0380998, PHI = 5, EF = 7;                 // eV nm^2, eV, eV
    const B = 6.83e9, BPHI = B * Math.pow(PHI, 1.5);        // V/m
    // The validation that licenses the rest: a staircase of one constant step must equal the closed form exactly.
    h.rel('packet FN: staircase transfer matrix equals rectT for a 5 eV barrier 1 nm wide at 7 eV', P.transmission(EF, P.staircase(() => EF + PHI, -0.5, 0.5, 1), CE), P.rectT(EF, EF + PHI, 1, CE), 1e-12);
    h.rel('packet FN: that transmission is 4.359981e-10', P.rectT(EF, EF + PHI, 1, CE), 4.359981108763342e-10, 1e-12);
    const tri = (F, ef = EF, n = 20000, reach = 8) => {
      const xMax = (reach * PHI) / F, segs = P.staircase((x) => PHI - F * x + ef, 0, xMax, n);
      segs.push({ x0: xMax, x1: Infinity, V: PHI - F * xMax + ef });
      return P.transmission(ef, segs, CE);
    };
    const dWKB = (F) => Math.exp(-BPHI / (F * 1e9));
    h.rel('packet FN: exact transmission at 5.6912 V/nm', tri(5.691210925355209), 2.9261969351719456e-6, 1e-6);
    // The exact-to-WKB ratio is nearly flat across the paper's field range: that is why a slope-fitted
    // enhancement factor survives while the absolute scale does not.
    const rs = [5.691210925355209, 6.70173, 8.036087529793408, 10.991609083304052].map((F) => tri(F) / dWKB(F));
    check(`packet FN: exact / Fowler-Nordheim exponential stays near 2 (${rs.map((r) => r.toFixed(3)).join(', ')})`, rs.every((r) => r > 1.95 && r < 1.98));
    // Changing the assumed Fermi energy from 5 to 9 eV moves the ratio by only a few per cent.
    const efs = [5, 7, 9].map((ef) => tri(5.691210925355209, ef) / dWKB(5.691210925355209));
    check('packet FN: the ratio is insensitive to the assumed Fermi energy', efs.every((r) => r > 1.88 && r < 2.02));
    // The chord slope of ln(T_exact) against 1/F returns the elementary slope constant to better than 0.1 %.
    const F1 = 5.691210925355209, F2 = 8.036087529793408;
    const bEff = (-(Math.log(tri(F2)) - Math.log(tri(F1))) / (1 / F2 - 1 / F1)) * 1e9;
    h.rel('packet FN: exact barrier returns B phi^3/2 to 0.1 %', bEff / BPHI, 1, 1e-3);
    // The audit arithmetic: the two printed definition points fix the enhancement factor.
    const A_FN = 1.56e-6, pts = [[2.33e6, 0.1], [3.29e6, 10], [4.5e6, 205]];
    const yOf = ([E, J]) => Math.log(J / (E * E));
    const beta = -BPHI / ((yOf(pts[1]) - yOf(pts[0])) / (1 / pts[1][0] - 1 / pts[0][0]));
    h.rel('packet FN: the two printed fields imply beta = 2442.58', beta, 2442.5797962897896, 1e-9);
    const jFN = (E, b) => ((A_FN * b * b * E * E) / PHI) * Math.exp(-BPHI / (b * E));
    const al = (b) => pts.map(([E, J]) => J / jFN(E, b));
    h.rel('packet FN: at beta = 2442.58 the two definition points share one area fraction', al(beta)[0] / al(beta)[1], 1, 1e-8);
    check('packet FN: the third point agrees within 15 % at beta = 2442.58 and by a factor over 4 at 2037', al(beta)[0] / al(beta)[2] < 1.2 && al(2037)[0] / al(2037)[2] > 4);
    // The barrier is sub-nanometre at these fields.
    h.near('packet FN: barrier width at the turn-on local field is 0.8785 nm', PHI / F1, 0.8785476527893634, 1e-9);
  }
};
