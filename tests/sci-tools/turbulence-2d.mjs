// #turbulence-2d checked against recent papers (one headline value each).
// Sengupta and Suman (arXiv 2505.18696): 2D Taylor-Green vortex, Re = 2000, 128 x 128, dt = 0.025: amplitude decays as exp(-2t/Re).
// Zhao, Protas and Shvydkoy (2024, arXiv 2404.17957): the 2D Taylor-Green flow is linearly unstable, growth rate 0.1425 (their eigenvalue 0.1424 + 0.5875i).
// Vinograd, Cullen and Clark Di Leoni (2026, arXiv 2602.08960): Kolmogorov flow k_f = 4, f0 = 1, Re = 1/nu: regular (negative Lyapunov) up to Re = 28, first transition there.
import * as T from '../../src/lib/sci/turbulence-2d.ts';

export default async (check) => {
  { const N = 128, s = new T.Turbulence2D({ N, nu: 1 / 2000 }); s.setVorticity(T.taylorGreen(N)); const E0 = s.energy(); for (let i = 0; i < 400; i++) s.step(0.025);
    check('turbulence-2d: Taylor-Green amplitude at t = 10, Re = 2000 equals exp(-2t/Re) (Sengupta and Suman 2025)', Math.abs(Math.sqrt(s.energy() / E0) - Math.exp(-2 * s.t / 2000)) < 1e-10); }
  { const N = 64, dt = 0.04, mk = () => new T.Turbulence2D({ N, nu: 0, nuH: 1e-10, pH: 4 }), a = mk(), b = mk(), w = T.taylorGreen(N), r = T.randomVorticity(N, 4, 1, 3);
    a.setVorticity(w); b.setVorticity(Float64Array.from(w, (v, i) => v + 1e-7 * r[i]));
    const d = () => { const x = a.vorticity(), y = b.vorticity(); let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - y[i]) ** 2; return Math.log(Math.sqrt(s / x.length)); };
    let L1 = 0, t1 = 0; for (let k = 1; k <= 1000; k++) { a.step(dt); b.step(dt); if (k === 600) { L1 = d(); t1 = a.t; } }
    const rate = (d() - L1) / (a.t - t1);
    check(`turbulence-2d: Taylor-Green perturbation grows at ${rate.toFixed(4)}, within 10% of 0.1425 (Zhao, Protas and Shvydkoy 2024; truncation and hyperviscosity set the last digit)`, Math.abs(rate / 0.1425 - 1) < 0.1); }
  { const twin = (N, Re) => { const nu = 1 / Re, mk = () => new T.Turbulence2D({ N, nu, forcing: { kind: 'kolmogorov', amp: 1, n: 4 } }), a = mk(), b = mk(); a.setVorticity(T.kolmogorovFlow(N, 1, nu * 16, 4, 0.05, 2));
      for (let k = 0; k < 3000; k++) a.step(0.05); const w = a.vorticity(), r = T.randomVorticity(N, 6, 1, 9); b.setVorticity(Float64Array.from(w, (v, i) => v + 1e-6 * r[i]));
      const d = () => { const x = a.vorticity(), y = b.vorticity(); let s = 0; for (let i = 0; i < x.length; i++) s += (x[i] - y[i]) ** 2; return Math.sqrt(s / x.length); }; const d0 = d(); for (let k = 0; k < 3000; k++) { a.step(0.05); b.step(0.05); } return d() / d0; };
    check('turbulence-2d: Kolmogorov flow k_f = 4 at Re = 28 is regular, two nearby runs do not separate (Vinograd et al. 2026)', twin(32, 28) < 1);
    check('turbulence-2d: ... and at Re = 40 it is chaotic, they separate by more than 1000 times', twin(32, 40) > 1000); }
};
