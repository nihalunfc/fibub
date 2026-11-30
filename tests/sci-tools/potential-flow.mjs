// #959 potential flow: stagnation points against SymPy roots of dW/dz; Blasius force against the SymPy residue (Kutta-Joukowski).
import { PRESETS, stagnation, blasius, velocity, potential, contours } from '../../src/lib/sci/phpotential.ts';
export default async (check) => {
  const P = Object.fromEntries(PRESETS.map((p) => [p.id, p.flow]));
  const close = (pts, want) => pts.length === want.length && want.every((w, i) => Math.hypot(pts[i][0] - w[0], pts[i][1] - w[1]) < 1e-8);
  check('potential: cylinder stagnation points at (±1, 0) (SymPy)', close(stagnation(P.cyl, -3, 3, -2, 2), [[-1, 0], [1, 0]]));
  check('potential: cylinder top speed is 2U', Math.abs(velocity(P.cyl, 0, 1)[0] - 2) < 1e-12);
  check('potential: cylinder surface is a streamline (ψ = 0 on r = 1)', [0.3, 1.2, 2.5, 4].every((t) => Math.abs(potential(P.cyl, Math.cos(t), Math.sin(t))[1]) < 1e-12));
  check('potential: spinning cylinder stagnation at (±0.8660, −0.5) (SymPy)', close(stagnation(P.lift, -3, 3, -2, 2), [[-Math.sqrt(3) / 2, -0.5], [Math.sqrt(3) / 2, -0.5]]));
  { const F = blasius(P.lift, 0, 0, 1.5, 1.2); check('potential: Blasius lift ρUΓ = 1.2 × 2π, no drag (SymPy residue, d\'Alembert)', Math.abs(F.Fy - 1.2 * 2 * Math.PI) < 1e-9 && Math.abs(F.Fx) < 1e-9); }
  check('potential: Rankine half-body stagnation at −Q/2πU = −1 (SymPy)', close(stagnation(P.half, -3, 3, -2, 2), [[-1, 0]]));
  check('potential: Rankine oval stagnation at ±√3 (SymPy)', close(stagnation(P.oval, -3, 3, -2, 2), [[-Math.sqrt(3), 0], [Math.sqrt(3), 0]]));
  { const F = blasius(P.oval, 0, 0, 2.5, 1); check('potential: closed Rankine oval feels no force', Math.hypot(F.Fx, F.Fy) < 1e-9); }
  { const v = velocity(P.vpair, 0, 0); check('potential: midway between a vortex pair the speed is 2Γ/(πd) = 8/(1.2π) to the right', Math.abs(v[0] - 8 / (Math.PI * 1.2)) < 1e-12 && Math.abs(v[1]) < 1e-12); }
  { const f = { U: 2, alpha: 30, els: [] }, v = velocity(f, 0.3, 0.7); check('potential: uniform flow at 30°', Math.abs(v[0] - Math.sqrt(3)) < 1e-12 && Math.abs(v[1] - 1) < 1e-12); }
  { const g = new Float64Array([0, 1, 1, 0]); const c = contours(g, 2, 2, [0.5], 10); check('potential: marching squares saddle gives two segments', c.length === 2); }
  { const g = new Float64Array([0, 0, 5, 5]); check('potential: contours skip cells that jump across a branch cut', contours(g, 2, 2, [2], 4).length === 0 && contours(g, 2, 2, [2], 6).length === 1); }
  // New with the rotor-sail article (Han, Kwon, Choi and Lee 2025, Processes 13(12): 4035, doi:10.3390/pr13124035):
  // a 3 m rotor in a 10 m/s wind, as uniform flow + doublet (radius R) + vortex of circulation 2 pi R (SR U).
  { const abs = (a, b, t) => Math.abs(a - b) <= t;
    const D = 3, R = D / 2, U = 10, RHO = 1.225;
    const flow = (sr) => ({ U, alpha: 0, els: [{ kind: 'doublet', s: 2 * Math.PI * U * R * R, x: 0, y: 0, angle: 0 }, { kind: 'vortex', s: -2 * Math.PI * R * (sr * U), x: 0, y: 0 }] });
    const cf = (sr) => { const b = blasius(flow(sr), 0, 0, 2.2 * R, RHO, 8192); return { cl: b.Fy / (0.5 * RHO * U * U * D), cd: b.Fx / (0.5 * RHO * U * U * D) }; };
    const bad = [1, 1.5, 2, 2.5, 3, 3.5, 4].filter((sr) => { const c = cf(sr); return !(abs(c.cl, 2 * Math.PI * sr, 1e-9) && Math.abs(c.cd) < 1e-12); });
    check('potential: a spinning cylinder gives CL = 2 pi SR and CD = 0 for SR 1 to 4 (d\'Alembert, by Blasius integral)', bad.length === 0);
    check('potential: at SR 2.5 the ideal CL is 15.70796, 2.0400 times the paper simulated 7.700', abs(cf(2.5).cl, 15.707963, 1e-5) && abs((2 * Math.PI * 2.5) / 7.7, 2.04, 1e-4));
    const st = (sr) => stagnation(flow(sr), -6, 6, -6, 6, 40);
    const s2 = st(2), s25 = st(2.5);
    check('potential: the stagnation point sits on the rotor at SR 2 and splits to 3.000 m and 0.750 m at SR 2.5', s2.length === 1 && abs(s2[0][0], 0, 1e-6) && abs(s2[0][1], -R, 1e-6)
      && s25.length === 2 && abs(s25[0][1], -3, 1e-5) && abs(s25[1][1], -0.75, 1e-5) && abs(s25[0][1] * s25[1][1], R * R, 1e-5));
    const top = (sr) => { const [u, v] = velocity(flow(sr), 0, R * (1 + 1e-7)); return Math.hypot(u, v); };
    check('potential: the ideal surface speed at SR 2.5 is 45 m/s, so Cp = -19.25', abs(top(2.5), 45, 1e-4) && abs(1 - (top(2.5) / U) ** 2, -19.25, 1e-4));
    // The paper's drive table: speed is the definition of spin ratio, and the torque column is a straight line.
    const DR = [[1.00, 63.66, 954.55], [1.25, 79.58, 949.27], [1.50, 95.49, 943.99], [1.75, 111.41, 938.72], [2.00, 127.32, 933.44],
      [2.25, 143.24, 928.17], [2.50, 159.15, 922.89], [2.75, 175.07, 917.61], [3.00, 190.99, 912.34], [3.25, 206.90, 907.06],
      [3.50, 222.82, 901.79], [3.75, 238.73, 896.51], [4.00, 254.65, 891.23]];
    const k = (60 * U) / (2 * Math.PI * R);
    check('potential: the rotor table speed is SR x 63.6620 rev/min for all 13 rows, within half a printed unit', abs(k, 63.662, 5e-4) && DR.every(([sr, rpm]) => Math.abs(rpm - sr * k) <= 0.005));
    { const n = DR.length, mx = DR.reduce((s, r) => s + r[0], 0) / n, my = DR.reduce((s, r) => s + r[2], 0) / n;
      let sxy = 0, sxx = 0; for (const r of DR) { sxy += (r[0] - mx) * (r[2] - my); sxx += (r[0] - mx) ** 2; }
      const b = sxy / sxx, a = my - b * mx;
      check('potential: its torque column is exactly linear, 975.65 - 21.105 SR, to 0.005 N*m: a motor curve, not 13 simulations',
        abs(a, 975.6515, 1e-3) && abs(b, -21.1046, 1e-3) && DR.every(([sr, , tq]) => Math.abs(tq - (a + b * sr)) <= 0.005)); } }
};
