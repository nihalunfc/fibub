import { near, ok, eq } from './_h.mjs';
import * as L from '../../src/lib/gaps/power-calculator.ts';
// Three-phase 400 V, 50 A, pf 0.8: kVA = 1.7320508*400*50/1000 = 34.641, kW = 27.713, kVAR = 20.785
let r = L.solvePower(3, { V: 400, A: 50, pf: 0.8 });
near(r.kVA, 34.641, 0.001, 'kVA 3ph'); near(r.kW, 27.713, 0.001, 'kW 3ph'); near(r.kVAR, 20.785, 0.001, 'kVAR 3ph');
// single phase 230 V, 10 A, pf 1 = 2.3 kW
r = L.solvePower(1, { V: 230, A: 10, pf: 1 });
near(r.kW, 2.3, 1e-9, 'single phase 2.3 kW'); near(r.kVAR, 0, 1e-9, 'no reactive power at pf 1');
// kW and kVA known -> pf and kVAR (3-4-5 triangle)
r = L.solvePower(1, { kW: 30, kVA: 50 });
near(r.pf, 0.6, 1e-9, 'pf 0.6'); near(r.kVAR, 40, 1e-9, 'kVAR 40');
// kW and kVAR -> kVA and pf
r = L.solvePower(1, { kW: 30, kVAR: 40 }); near(r.kVA, 50, 1e-9, 'kVA from kW and kVAR'); near(r.pf, 0.6, 1e-9, 'pf from kW and kVAR');
// kVAR and pf -> kW
r = L.solvePower(1, { kVAR: 40, pf: 0.6 }); near(r.kW, 30, 1e-9, 'kW from kVAR and pf'); near(r.kVA, 50, 1e-9, 'kVA from kVAR and pf');
// amps from kW, V, pf (3 phase 11 kW 400 V pf 0.85 -> 18.68 A)
r = L.solvePower(3, { kW: 11, V: 400, pf: 0.85 }); near(r.A, 18.68, 0.01, 'amps from kW');
ok(L.solvePower(1, { kW: 60, kVA: 50 }).warnings.length > 0, 'kW above kVA warns');
// motor: 10 hp, 400 V, 3 phase, 90% efficient, pf 0.85 -> 14.07 A
const m = L.motorCurrent({ power: 10, unit: 'hp', V: 400, ph: 3, eff: 0.9, pf: 0.85 });
near(m.outKw, 7.457, 1e-9, 'hp to kW'); near(m.A, 14.07, 0.01, 'motor full-load current');
// pf correction: 100 kW 0.80 -> 0.95 needs 42.13 kVAR
const c = L.pfCorrection({ kW: 100, pf1: 0.8, pf2: 0.95 });
near(c.kvar, 42.13, 0.01, 'capacitor kVAR'); near(c.kvaBefore, 125, 1e-9, 'kVA before'); near(c.kvaAfter, 105.26, 0.01, 'kVA after');
