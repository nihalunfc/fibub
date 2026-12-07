// #T1304-era root locus tool against numbers in recent open papers.
//  - Horsuwan (2025), "A Spectral-Based Tuning Criterion for PI Controllers in IPDT Processes ..." (arXiv 2507.01197): loop (0.4614 s + 0.0793)/s^2 * exp(-s):
//    gain crossover 0.4891 rad/s, phase margin 42.6 deg, phase crossover 1.4531 rad/s, gain margin 3.13 (9.9 dB).
//  - Daskin (2025), "Optimization of Weighted Geometrical Center Method for PI and PI-PD Controllers", Processes 13(3), 749 (CC BY 3.0):
//    plant exp(-0.5 s)/(s + 1) with PI (1.0539, 1.1811) settles in 3.39 s and with (0.9939, 0.9311) in 1.94 s.
//  - Yanuar et al. (2025), JURRITEK 4(2), 28-40: K/(s^2 + 5 s + 6) with first-order Pade delay: stable for all K at T = 0, a critical gain appears and falls as T grows.
import * as R from '../../src/lib/sci/root-locus.ts';
export default async (check) => {
  { const m = R.margins(R.makeLoop({ num: [0.4614, 0.0793], den: [1, 0, 0] }, { num: [1], den: [1] }, 1, 6), 1, 0.01, 10);
    check('root-locus paper: Horsuwan 2025 margins (GM 3.13, PM 42.6 deg, w_pc 1.4531, w_gc 0.4891)', Math.abs(m.gm - 3.13) < 0.01 && Math.abs(m.pm - 42.6) < 0.05 && Math.abs(m.wpc - 1.4531) < 5e-4 && Math.abs(m.wgc - 0.4891) < 5e-4 && Math.abs(m.gmDb - 9.9) < 0.02); }
  for (const [kp, ki, want] of [[1.0539, 1.1811, 3.39], [0.9939, 0.9311, 1.94]]) {
    const l = R.makeLoop({ num: [kp, ki], den: [1, 1, 0] }, { num: [1], den: [1] }, 0.5, 6), r = R.timeResponse(R.closedLoopTF(l, 1), 15, 'step', 3000), m = R.stepMetrics(r, 1, true);
    check(`root-locus paper: Daskin 2025 PI (${kp}, ${ki}) 2 % settling time ${m.settling.toFixed(3)} s vs ${want} s`, Math.abs(m.settling - want) < 0.02);
  }
  { const kc = (T) => { const l = R.makeLoop({ num: [1], den: [1, 5, 6] }, { num: [1], den: [1] }, T, 1), c = R.jwCrossings(l, 500); return c.length ? c[0].K : Infinity; };
    const exact = (T) => { const a = 1 + 2.5 * T; return (a * (5 + 3 * T) - 3 * T) / (a * T / 2 + T / 2); };
    check('root-locus paper: Yanuar 2025 delay example, critical gain falls with delay (16.15, 11.11, 9.42) and matches the Routh result', kc(0) === Infinity && [0.5, 1, 1.5].every((T) => Math.abs(kc(T) - exact(T)) < 1e-5) && kc(0.5) > kc(1) && kc(1) > kc(1.5)); }
};
