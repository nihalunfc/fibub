// Pinned checks of src/lib/sci/photonic-bands.ts against published gap values (headline numbers only, see /mnt/project-files/fibub/ideas/paper-tests/photonic-bands.md).
import * as P from '../../src/lib/sci/photonic-bands.ts';
export default async (check) => {
const ok = (c, m) => check(`${'photonic-bands'}: ${m}`, c);
const gaps = (lattice, r, epsIn, pol) => P.findGaps(P.bandPath({ lattice, r, epsIn, epsOut: 1, pol, N: 8 }, 8, 12).bands);
// Darthy et al. (2023), Sci. Rep. 13, 17077 (CC BY 4.0): circular rod r = 0.252a, eps 12.96 in air; their "TE" is E along the rods = our TM. Gap/midgap 35.29 % (square), 17.04 % (square, second), 41.65 % (triangular).
{ const s = gaps('square', 0.252, 12.96, 'TM'), t = gaps('triangular', 0.252, 12.96, 'TM'); ok(Math.abs(100 * s[0].ratio - 35.29) < 0.1, `square lattice gap/midgap ${(100 * s[0].ratio).toFixed(2)} % vs 35.29 %`); ok(Math.abs(100 * s[1].ratio - 17.04) < 0.1, `square lattice second gap ${(100 * s[1].ratio).toFixed(2)} % vs 17.04 %`); ok(Math.abs(100 * t[0].ratio - 41.65) < 0.1, `triangular lattice gap/midgap ${(100 * t[0].ratio).toFixed(2)} % vs 41.65 %`); }
// Asakura, Yamamoto and Koga (2025), arXiv:2510.20374: Si rods (eps 11.9) in a triangular lattice, TM gap 0.28 to 0.45 (their rods are slightly elliptical, so a circle of the same area is close but not identical).
{ const g = gaps('triangular', 0.2, 11.9, 'TM')[0]; ok(Math.abs(g.min - 0.28) < 0.01 && Math.abs(g.max - 0.45) < 0.01, `triangular Si rods TM gap ${g.min.toFixed(3)} to ${g.max.toFixed(3)} vs about 0.28 to 0.45`); }
// New with src/blog/discoveries/knbo3-rod-photonic-crystal-band-gap-polarisation.md:
// Zhang et al. (2025), Micromachines 16(5), 597 (CC BY 4.0): square lattice, KNbO3 rods r = 0.2a, eps 6.2 in air.
// Their "TE" gap (0.3784 to 0.4681) is the E-along-the-rods gap, which is our TM; our TE has no gap between bands 1 and 2.
{
  const first = (g) => g.find((x) => x.lower === 1) ?? null;
  const tm = first(gaps('square', 0.2, 6.2, 'TM'));
  ok(tm !== null && Math.abs(tm.min - 0.3793) < 2e-3 && Math.abs(tm.max - 0.4643) < 2e-3, `KNbO3 rods, E along the rods: gap ${tm ? tm.min.toFixed(4) + ' to ' + tm.max.toFixed(4) : 'none'} vs 0.3793 to 0.4643`);
  ok(first(gaps('square', 0.2, 6.2, 'TE')) === null, 'KNbO3 rods, H along the rods: no complete gap between bands 1 and 2');
  ok(first(gaps('square', 0.11, 6.2, 'TM')) === null, 'eps 6.2 rods: no gap yet at r/a = 0.11');
  ok(first(gaps('square', 0.12, 6.2, 'TM')) !== null, 'eps 6.2 rods: the gap has opened by r/a = 0.12');
}
};
