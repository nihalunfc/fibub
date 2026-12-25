// #907 coupled oscillators: normal modes checked against SciPy eigh (generalised problem) and the closed form for a uniform
// chain; motion checked against the matrix exponential of the state-space system (SciPy expm).
import { normalModes, uniformFixedOmega, project, motionAt, modeEnergy, stiffness, jacobiEigen } from '../../src/lib/sci/phcoupled.ts';
export default async (check) => {
  const near = (a, b, t = 1e-10) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const m = [1, 2, 1.5], k = [10, 20, 15, 5];
  const md = normalModes(m, k, 'fixed-fixed');
  check('coupled: 3 unequal masses between walls, ω vs SciPy eigh', [1.7076339856216651, 4.22090314427565, 6.332558420664363].every((w, i) => near(md[i].omega, w)));
  const shapes = [[0.7384437384370028, 1.0, 0.9599398382373121], [0.735833652678166, 0.4482690020022739, -1.0], [1.0, -0.5050648075563562, 0.18868257214576614]];
  check('coupled: mode shapes vs SciPy eigh', shapes.every((s, i) => s.every((x, j) => near(md[i].shape[j], x, 1e-9))));
  check('coupled: one end free, ω vs SciPy', [1.2527157266624647, 3.9913285141882944, 6.324555320336759].every((w, i) => near(normalModes(m, [10, 20, 15], 'fixed-free')[i].omega, w)));
  { const ff = normalModes(m, [20, 15], 'free-free'); check('coupled: both ends free, a zero (rigid) mode and ω vs SciPy', ff[0].omega === 0 && near(ff[1].omega, 3.6152448490182634) && near(ff[2].omega, 5.8677086398053975) && ff[0].shape.every((x) => near(x, 1))); }
  { const u = normalModes(new Array(6).fill(0.5), new Array(7).fill(8), 'fixed-fixed'); check('coupled: uniform chain of 6 matches 2√(k/m) sin(jπ/2(N+1))', u.every((x, j) => near(x.omega, uniformFixedOmega(6, 0.5, 8, j + 1)))); }
  { const o = normalModes(m, k, 'fixed-fixed'); let ok = true; for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const d = o[a].massNorm.reduce((s, u, i) => s + u * m[i] * o[b].massNorm[i], 0); if (!near(d, a === b ? 1 : 0, 1e-10)) ok = false; } check('coupled: modes are M-orthonormal', ok); }
  const c = project(md, m, [0.1, 0, 0], [0, 0.2, 0]), x = motionAt(md, c, 1.7);
  check('coupled: motion at t = 1.7 s from x₀, v₀ vs SciPy expm', near(x[0], 0.026057484034739974, 1e-9) && near(x[1], 0.00770571072606524, 1e-9) && near(x[2], -0.035447158731616205, 1e-9));
  { const E = modeEnergy(md, c).reduce((s, e) => s + e, 0), K = stiffness(3, k, 'fixed-fixed'), x0 = [0.1, 0, 0], v0 = [0, 0.2, 0];
    const pe = 0.5 * x0.reduce((s, xi, i) => s + xi * K[i].reduce((t, kij, j) => t + kij * x0[j], 0), 0), ke = 0.5 * v0.reduce((s, v, i) => s + m[i] * v * v, 0);
    check('coupled: energy in the modes adds up to ½xᵀKx + ½vᵀMv', near(E, pe + ke, 1e-12)); }
  { const e = jacobiEigen([[2, 1], [1, 2]]); check('coupled: Jacobi on [[2,1],[1,2]] gives 1 and 3', near(e.values[0], 1) && near(e.values[1], 3)); }
  // New with /blog/discoveries/dynamic-vibration-absorber-series-parallel-normal-mode-frequencies/:
  // the two-absorber bench rig of Jabbar, Rao and Khafaji (2024), ETASR 14(5), doi:10.48084/etasr.7990 (CC BY 4.0).
  // Table III baseline: M1 = 0.01, M2 = 0.002, M3 = 2e-4 kg; K1 = 39.438, K2 = 7.887, K3 = 0.788 N/m.
  // `near` above is a RELATIVE tolerance, so use an absolute one here (frequencies in Hz).
  { const abs = (a, b, t) => Math.abs(a - b) <= t;
    const mv = [0.01, 0.002, 2e-4], k1 = 39.438, k2 = 7.887, k3 = 0.788;
    // Series chain (wall-K1-M1-K2-M2-K3-M3): the paper's Table I column credited to its reference.
    const ch = normalModes(mv, [k1, k2, k3], 'fixed-free');
    check('coupled: ETASR 7990 series chain gives 7.4796, 10.3239, 12.9236 Hz',
      [7.4796, 10.3239, 12.9236].every((f, i) => abs(ch[i].f, f, 5e-4)));
    // Parallel star (both absorbers hung on M1): the paper's own Table I column, via the tool's own Jacobi solver.
    const K = [[k1 + k2 + k3, -k2, -k3], [-k2, k2, 0], [-k3, 0, k3]], s = mv.map((x) => 1 / Math.sqrt(x));
    const hz = jacobiEigen(K.map((row, i) => row.map((v, j) => v * s[i] * s[j]))).values
      .map((v) => Math.sqrt(Math.max(0, v)) / (2 * Math.PI)).sort((a, b) => a - b);
    check('coupled: ETASR 7990 parallel star gives 7.9218, 9.9905, 12.6095 Hz',
      [7.9218, 9.9905, 12.6095].every((f, i) => abs(hz[i], f, 5e-4)));
    // Each spring-mass pair alone sits on the same 9.99 Hz, so the spread is pure mode splitting.
    check('coupled: ETASR 7990 three pairs are degenerate at about 9.99 Hz',
      [k1 / mv[0], k2 / mv[1], k3 / mv[2]].every((r) => abs(Math.sqrt(r) / (2 * Math.PI), 9.99, 6e-3)));
    // The optimised row of Table III drops two modes far below the baseline.
    const opt = jacobiEigen((() => { const a = 39.538, b = 7.987, c = 0.888, m = [0.01, 0.068, 0.033467], t = m.map((x) => 1 / Math.sqrt(x));
      return [[a + b + c, -b, -c], [-b, b, 0], [-c, 0, c]].map((row, i) => row.map((v, j) => v * t[i] * t[j])); })())
      .values.map((v) => Math.sqrt(Math.max(0, v)) / (2 * Math.PI)).sort((a, b) => a - b);
    check('coupled: ETASR 7990 optimised row gives 0.8102, 1.5741, 11.0971 Hz',
      [0.8102, 1.5741, 11.0971].every((f, i) => abs(opt[i], f, 5e-4))); }
};
