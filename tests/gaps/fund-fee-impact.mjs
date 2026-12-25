import { near, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/fund-fee-impact.ts';
const a = { start: 10000, monthly: 0, gross: 7, years: 30, feeA: 1, feeB: 0 };
const z = L.run(a, 0);
near(z.balances[30], 10000 * Math.pow(1.07, 30), 1e-6, 'no fee equals plain compounding');
near(z.fees, 0, 1e-9, 'no fee, no fees paid');
const g = Math.pow(1.07, 1 / 12), m = g * (1 - 0.01 / 12);
const o = L.run(a, 1);
near(o.balances[30], 10000 * Math.pow(m, 360), 1e-6, 'fee case matches closed form');
ok(o.fees > 0 && o.fees < 76000, 'fees paid sensible');
// with contributions: fee 0 path equals annuity formula
const c = L.run({ ...a, start: 0, monthly: 500, years: 10 }, 0);
const i = g - 1; near(c.balances[10], 500 * (Math.pow(1 + i, 120) - 1) / i, 1e-6, 'contributions annuity');
const cmp = L.compare({ start: 10000, monthly: 200, gross: 7, years: 30, feeA: 1, feeB: 0.2 });
ok(cmp.gap > 0 && cmp.endB > cmp.endA, 'cheaper fund ends higher');
near(cmp.A.contributed, 10000 + 200 * 360, 1e-9, 'contributed');
ok(L.compare({ start: -1, monthly: 0, gross: 5, years: 5, feeA: 1, feeB: 1 }) === null, 'bad input is null');
