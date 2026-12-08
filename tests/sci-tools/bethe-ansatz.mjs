// #T2117 Bethe ansatz, pinned to Ristivojevic, "The Lieb-Liniger model" (arXiv:2604.24784, 2026):
//  weak-coupling series (eq. 3.13, first five terms) and strong-coupling series (eq. 4.5, to gamma^-4) for e(gamma).
import { liebLiniger } from '../../src/lib/sci/bethe-ansatz.ts';

const z3 = 1.2020569031595942, P = Math.PI ** 2;
const weak = (g) => g - (4 / (3 * Math.PI)) * g ** 1.5 + ((P - 6) / (6 * P)) * g * g - ((4 - 3 * z3) / (8 * Math.PI ** 3)) * g ** 2.5 - ((4 - 3 * z3) / (24 * Math.PI ** 4)) * g ** 3;
const strong = (g) => P / 3 - (4 * P) / (3 * g) + (4 * P) / g ** 2 - (32 * P * (15 - P)) / (45 * g ** 3) - (16 * P * (4 * P - 15)) / (9 * g ** 4);

export default async (check) => {
  { const e = liebLiniger(0.1).e, w = weak(0.1);
    check(`bethe-ansatz: e(0.1) = ${e.toFixed(9)} vs weak series ${w.toFixed(9)}`, Math.abs(e / w - 1) < 1e-6); }
  { const e = liebLiniger(100).e, s = strong(100);
    check(`bethe-ansatz: e(100) = ${e.toFixed(7)} vs strong series ${s.toFixed(7)}`, Math.abs(e / s - 1) < 1e-6); }
};
