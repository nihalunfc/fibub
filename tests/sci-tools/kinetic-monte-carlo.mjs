// #T1941 kinetic Monte Carlo: pinned checks against two recent papers.
// Island formation in heteroepitaxial growth (2024), arXiv:2411.09288: SOS KMC, F = 1 monolayer per time unit, R = k/F from 1e3 to 1e7,
//   island density n ~ t^(1/(i*+2)) R^(-i*/(i*+2)): exponents 1/3 for stable dimers (i* = 1).
// Kimari, Djurabekova and Sarakinos (2026), arXiv:2605.31144: coverage 0.1 ML at 10 ML/s is "simulated time of 10 ms".
import * as K from '../../src/lib/sci/kinetic-monte-carlo.ts';
export default async (check, h) => {
  const nu = 1e13, Ed = 0.3, Eb = 0.6, T = 300, D = K.diffusion({ nu, Ed, T });
  { const xs = [], ys = []; for (const R of [1e3, 1e4, 1e5, 1e6, 1e7, 1e8]) { const F = D / R, L = R > 1e6 ? 256 : 128, reps = R > 1e6 ? 4 : 6; let s = 0; for (let r = 0; r < reps; r++) s += K.islandDensityAt({ L, nu, Ed, Eb, Es: 0, T, F, seed: 5 * r + 2 }, 0.05).density; xs.push(Math.log(R)); ys.push(Math.log(s / reps)); }
    const fit = K.linfit(xs, ys); h.near('kmc paper 2411.09288: island density exponent against R over 1e3 to 1e8 is -1/3 (tool: -0.32)', fit.slope, -1 / 3, 0.03); }
  { const F = D / 1e6, ths = [0.01, 0.02], acc = [0, 0], reps = 10; for (let r = 0; r < reps; r++) { const k = new K.Kmc({ L: 128, nu, Ed, Eb, Es: 0, T, F, seed: 3 * r + 1 }); ths.forEach((th, i) => { k.run(1e9, th); acc[i] += k.islands().length / k.N; }); }
    h.near('kmc paper 2411.09288: early island density grows as coverage^(1/3) (tool: 0.31)', Math.log(acc[1] / acc[0]) / Math.log(2), 1 / 3, 0.04); }
  { const r = K.islandDensityAt({ L: 64, nu: 1.25e12, Ed: 0.1653, Eb: 0.179, Es: 0, T: 100, F: 10, seed: 1 }, 0.1); h.near('kmc paper 2605.31144: 0.1 ML at 10 ML/s takes 10 ms of simulated time', r.t, 0.01, 0.0004); h.near('kmc paper 2605.31144: D/F for the fitted 0.1653 eV barrier at 100 K', Math.log10(r.DoverF), Math.log10(1.25e12 * Math.exp(-0.1653 / (8.617333262145179e-5 * 100)) / 10), 1e-9); }
};
