// #T2021 Nuclear burning, pinned to recent papers:
//  - arXiv:2405.06470 (Solar fusion III, 2025 Rev. Mod. Phys.), Table I and Sec. III: "Gamow peak energy E ~ 6 keV for temperatures characteristic of the solar core";
//    S(0) of 3He(3He,2p)4He = 5.21 MeV b with S'(0) = -4.90 b and S''(0) = 22.42 b/MeV; 14N(p,g)15O S(0) = 1.68 keV b.
//  - arXiv:2410.16086 (2024), abstract: S(0) of 14N(p,g)15O = 1.92 +- 0.08 keV b, "14% higher" than the Solar Fusion III value of 1.68 +- 0.14 keV b.
import { gamow, rateFromS, S_PRESETS } from '../../src/lib/sci/nuclear-burning.ts';

export default async (check) => {
  const g = gamow(1, 1, 1, 1, 0.0157);
  check(`nuclear-burning: p+p Gamow peak at the solar core (15.7 MK) is ${g.E0.toFixed(2)} keV (Solar Fusion III: about 6 keV)`, Math.abs(g.E0 - 6) < 0.15);
  const h = S_PRESETS.find((p) => p.id === 'he3he3').s;
  check(`nuclear-burning: 3He+3He S-factor preset S(0) ${h.S0} keV b, S' ${h.S1} b, S'' ${h.S2} b/keV (Solar Fusion III: 5210, -4.90, 0.02242)`, Math.abs(h.S0 - 5210) < 1 && Math.abs(h.S1 + 4.9) < 0.01 && Math.abs(h.S2 - 0.02242) < 0.0005);
  const n = S_PRESETS.find((p) => p.id === 'n14p'), r = (S0) => rateFromS({ ...n.s, S0 }, 7, 14, 1, 1, 0.025);
  check(`nuclear-burning: raising 14N(p,g) S(0) from 1.68 to 1.92 keV b raises the rate at 25 MK by ${(100 * (r(1.92) / r(1.68) - 1)).toFixed(1)} % (paper: S(0) 14 % higher)`, Math.abs(r(1.92) / r(1.68) - 1 - 0.143) < 0.01);
  const p = S_PRESETS.find((x) => x.id === 'pp').s;
  check('nuclear-burning: pp rate changes by about 1.8 % from S(0) 4.01 (Solar Fusion II) to 4.09e-22 keV b (Solar Fusion III, Table I)', Math.abs(rateFromS({ ...p, S0: 4.09e-22 }, 1, 1, 1, 1, 0.0157) / rateFromS(p, 1, 1, 1, 1, 0.0157) - 4.09 / 4.01) < 0.003);
};
