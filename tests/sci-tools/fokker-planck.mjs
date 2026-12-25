// #T2012 Fokker-Planck, pinned to recent papers:
//  - arXiv:2507.11456 (Timescales for stochastic barrier crossing), Eqs. 4, 31, 32, 34: V = eps (x+1)^2 (x-1)^2, D = 1, equilibration time t_eq = 1 + 4.6/(r_LR + r_RL) with r = 1 / (2 MFPT to the barrier top);
//    reported t_eq of about 12, 40 and 1008 for beta*eps = 2, 4, 8; Kramers rate Eq. 32 sqrt(V''(xL)|V''(xB)|)/(2 pi) exp(-beta eps).
//  - arXiv:2510.21096 (Kramers rate in deformable double wells), Eq. 2 and Table: DDWP II with a0 = 1.2, mu = 1 has barrier a0/8 mu^2/((1+mu^2) asinh(mu)^2) and Gaussian rate beta D m w0 wm / (2 pi) exp(-beta Eb).
import { kramers, criticalPoints } from '../../src/lib/sci/fokker-planck.ts';

export default async (check) => {
  const teq = [];
  for (const e of [2, 4, 8]) { const k = kramers({ U: (x) => e * (x * x - 1) ** 2, kT: 1, gamma: 1 }, -3, -1, 0, 0, 1); const r = 1 / (2 * k.mfpt); teq.push(1 + 4.6 / (2 * r)); }
  check(`fokker-planck: equilibration times ${teq.map((t) => t.toFixed(1)).join(', ')} for beta*eps = 2, 4, 8 (paper: about 12, 40, 1008)`, Math.abs(teq[0] - 12) < 0.6 && Math.abs(teq[1] - 40) < 1 && Math.abs(teq[2] / 1008 - 1) < 0.01);
  { const e = 4, k = kramers({ U: (x) => e * (x * x - 1) ** 2, kT: 1, gamma: 1 }, -3, -1, 0, 0, 1), rK = Math.sqrt(32) * e / (2 * Math.PI) * Math.exp(-e);
    check(`fokker-planck: Kramers rate ${k.rate.toFixed(5)} equals the paper's Eq. 32 value ${rK.toFixed(5)}`, Math.abs(k.rate / rK - 1) < 1e-6); }
  { const a0 = 1.2, mu = 1, al = Math.asinh(mu), q = mu * mu / ((1 + mu * mu) * al * al), U = (x) => a0 * q / 8 * ((Math.sinh(al * x) / mu) ** 2 - 1) ** 2, Eb = a0 / 8 * mu * mu / ((1 + mu * mu) * al * al);
    const c = criticalPoints(U, -3, 3), kT = 0.02, k = kramers({ U, kT, gamma: 1 }, -3, -1, 0, 0, 1), rG = Math.sqrt(a0 / (2 * (1 + mu * mu))) * Math.sqrt(a0) / (2 * Math.PI) * Math.exp(-Eb / kT);
    check(`fokker-planck: deformable well has minima at +-1 (${c.minima.map((x) => x.toFixed(4))}) and barrier ${k.barrier.toFixed(5)} (paper: ${Eb.toFixed(5)})`, Math.abs(c.minima[0] + 1) < 1e-6 && Math.abs(k.barrier / Eb - 1) < 1e-6);
    check(`fokker-planck: Gaussian Kramers rate ${k.rate.toExponential(4)} equals the paper's ${rG.toExponential(4)}; the exact rate is finite on a steep wide domain (${k.exactRate.toExponential(3)}; was NaN from overflow)`, Math.abs(k.rate / rG - 1) < 1e-6 && Number.isFinite(k.exactRate) && Math.abs(0.5 * k.exactRate / k.rate - 1) < 0.2); }
};
