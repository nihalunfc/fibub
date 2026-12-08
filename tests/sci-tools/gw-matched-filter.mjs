// GW matched filter pinned by recent papers (2026-12-08): Baral et al. arXiv 2304.09889 (Cosmic Explorer BNS: signal lasts about an hour in band; SNR 1000 for sources at 38 to 154 Mpc).
import { durationLO, optimalSnr, noiseFn } from '../../src/lib/sci/gw-matched-filter.ts';
export default async (check) => {
  const d6 = durationLO({ bin: { m1: 1.4, m2: 1.4 }, flow: 6 });
  check('gwmf paper: a 1.4 + 1.4 neutron-star pair from 6 Hz lasts 3914 s = 1.09 h, "about an hour" (arXiv 2304.09889)', Math.abs(d6 - 3914) < 5);
  const D = 1 / 1000 * optimalSnr({ bin: { m1: 1.4, m2: 1.4 }, D: 1, noise: noiseFn('ce'), flow: 5 });
  check('gwmf paper: SNR 1000 in the Cosmic Explorer-like curve falls at 101 Mpc, inside the paper\'s 38 to 154 Mpc range', D > 38 && D < 154 && Math.abs(D - 101.3) < 0.5);
};
