// #T2019 Spin glass, pinned to recent papers:
//  - arXiv:2412.18358 (Das, Biswas and Chakrabarti, 2024/25): SK ground-state energy per spin E0 = -0.7629 +- 0.0002 from N up to 10,000 with E0_N - E0 ~ N^(-2/3); exact Parisi value -0.7631667265.
//  - arXiv:2605.25872 (2026), Eqs. 9-11: 3D Edwards-Anderson spin glass with Gaussian couplings, L = 14, T = 0.2: <H>/V = -1.6978(3) (equilibrated parallel tempering with cluster moves).
import { makeSample, runSample, aggregate, fitLine, geometricTemps, E0_PARISI } from '../../src/lib/sci/spin-glass.ts';
import { makeRng } from '../../src/lib/sci/lattice-monte-carlo.ts';

export default async (check) => {
  { const sizes = [16, 32, 64], temps = geometricTemps(0.12, 1, 10), e = [];
    for (const N of sizes) { const u = makeRng(12345 + 7919 * N); let s = 0; const n = 30; for (let k = 0; k < n; k++) s += runSample(makeSample('sk-gauss', N, u), { temps, h: 0, equil: 300, meas: 400, nbins: 11, seed: 0 }, u).emin; e.push(s / n); }
    const f = fitLine(sizes.map((N) => N ** (-2 / 3)), e);
    check(`spin-glass: SK ground state extrapolated with N^(-2/3) is ${f.a.toFixed(4)} (paper: -0.7629(2); Parisi ${E0_PARISI})`, Math.abs(f.a - E0_PARISI) < 0.03 && f.b > 0); }
  { const temps = geometricTemps(0.2, 2, 8), u = makeRng(81), arr = [];
    for (let k = 0; k < 30; k++) arr.push(runSample(makeSample('ea3-gauss', 4, u), { temps, h: 0, equil: 600, meas: 1200, nbins: 11, seed: 0 }, u));
    const e = aggregate(arr, temps, 64, 'ea3-gauss')[0].e.v;
    check(`spin-glass: 3D Gaussian EA energy per spin at T = 0.2 is ${e.toFixed(3)} for L = 4 (paper, L = 14, equilibrated parallel tempering: -1.6978(3); small lattices are a little higher)`, Math.abs(e + 1.698) < 0.04); }
};
