// #T2011 Stellar evolution, pinned to recent papers:
//  - arXiv:2510.24877 (The white dwarf initial-final mass relation from open clusters in Gaia DR3), Eqs. 3-4: M_f = 0.179 M_i + 0.244 for 2.67 to 3.84 and 0.079 M_i + 0.628 for 3.84 to 8.39 solar masses, intrinsic scatter 0.049.
//  - arXiv:2412.13039 (Evolution and final fates of low- and intermediate-mass stars), Secs. 6.2-7: RGB tip helium core about 0.5 and luminosity up to about 2500 Lsun for 1 Msun, globular-cluster turn-off about 0.85 Msun,
//    a 0.85 Msun star outlives the Hubble time (13.7 Gyr) at solar composition, helium flash below about 2.0 Msun.
import { evolve, turnoffMass } from '../../src/lib/sci/stellar-evolution.ts';

export default async (check) => {
  const wd = (m) => evolve(m, 0.02, {}).remnant.mass, f = (m) => (m < 3.84 ? 0.179 * m + 0.244 : 0.079 * m + 0.628);
  const rows = [3, 5, 6].map((m) => [m, wd(m), f(m)]);
  check(`stellar-evolution: white dwarf masses ${rows.map((r) => `${r[0]}: ${r[1].toFixed(3)} vs ${r[2].toFixed(3)}`).join('; ')} are within the paper's 0.049 scatter`, rows.every((r) => Math.abs(r[1] - r[2]) < 0.049));
  const g = evolve(1, 0.02, {}).pts.filter((p) => p.kw === 3).pop();
  check(`stellar-evolution: 1 Msun red-giant tip has a helium core of ${g.mc.toFixed(3)} (paper: about 0.5) and ${g.lum.toFixed(0)} Lsun (paper: up to about 2500)`, Math.abs(g.mc - 0.5) < 0.05 && Math.abs(g.lum / 2500 - 1) < 0.2);
  const tip = (m) => Math.max(...evolve(m, 0.02, {}).pts.filter((p) => p.kw === 3).map((p) => p.lum));
  check(`stellar-evolution: the red-giant tip is far brighter below the flash mass of about 2 (tip ${tip(1.8).toFixed(0)} Lsun at 1.8 against ${tip(2.05).toFixed(0)} at 2.05)`, tip(1.8) > 4 * tip(2.05));
  const t = turnoffMass(12000, 0.001), l = evolve(0.85, 0.02, {}).tMS;
  check(`stellar-evolution: 12 Gyr globular-cluster turn-off ${t.toFixed(3)} Msun (paper: about 0.85); 0.85 Msun at Z = 0.02 lives ${(l / 1000).toFixed(1)} Gyr (paper: beyond 13.7)`, Math.abs(t - 0.85) < 0.03 && l > 13700);
};
