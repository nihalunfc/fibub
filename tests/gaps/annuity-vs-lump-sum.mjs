import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/annuity-vs-lump-sum.ts';
// 120,000 at 0% return, 1,000 a month: lasts exactly 10 years
const s0 = L.simulate(120000, 1000, 0, 0, 10);
near(s0.lastsMonths, 120, 1e-6, 'zero return lasts 120 months');
near(s0.balances[5], 60000, 1e-6, 'balance after 5 years');
// PV of 1,000 a month for 20 years at 5% effective: ordinary annuity formula
const i = Math.pow(1.05, 1 / 12) - 1;
near(L.presentValue(1000, 0, 20, 5), 1000 * (1 - Math.pow(1 + i, -240)) / i, 1e-6, 'PV matches annuity formula');
near(L.presentValue(1000, 0, 20, 0), 240000, 1e-6, 'PV at 0% is the total');
near(L.totalPayments(1000, 2, 2), 12000 + 12240, 1e-6, 'increase steps each year');
// A lump sum equal to the PV lasts exactly the years, and break-even return equals the discount rate
const pv = L.presentValue(1000, 0, 20, 5);
const sim = L.simulate(pv, 1000, 0, 5, 20);
near(sim.lastsMonths / 12, 20, 0.01, 'PV lump lasts 20 years at the same rate');
near(L.breakEvenReturn(pv, 1000, 0, 20), 5, 1e-6, 'break-even return is the discount rate');
const c = L.compare({ payment: 1000, increase: 0, years: 20, lump: 150000, ret: 5, discount: 5, startAge: 65 });
eq(c.better, 'annuity', 'lump 150k is below the PV of 152,943');
near(c.lastsYears, 19.358, 0.01, 'lump 150k lasts 19.36 years');
near(c.breakEvenAge, 84.358, 0.01, 'break-even age');
eq(L.compare({ payment: 1000, increase: 0, years: 20, lump: 160000, ret: 5, discount: 5 }).better, 'lump', 'lump 160k is better');
ok(!L.compare({ payment: 0, increase: 0, years: 20, lump: 1, ret: 5, discount: 5 }).ok, 'rejects zero payment');
ok(L.simulate(1e6, 1000, 0, 5, 20).forever, 'big lump never runs out');
