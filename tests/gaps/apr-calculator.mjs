import { near, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/apr-calculator.ts';
const r = L.apr({ amount: 10000, rate: 6, months: 36, feeUpfront: 300, feeFinanced: 0 });
ok(r.ok, 'apr ok');
near(r.payment, 304.2194, 0.001, 'payment 10000 at 6% 36 months');
near(r.received, 9700, 1e-9, 'received');
// independent check: payments discounted at APR/12 equal the 9700 received
const i = r.apr / 1200; let pv = 0; for (let k = 1; k <= 36; k++) pv += r.payment / Math.pow(1 + i, k);
near(pv, 9700, 1e-6, 'discounted payments equal money received');
ok(r.apr > 6 && r.apr < 8.5, 'APR above nominal: ' + r.apr);
near(r.totalCost, r.payment * 36 - 9700, 1e-6, 'total cost');
const z = L.apr({ amount: 10000, rate: 6, months: 36, feeUpfront: 0, feeFinanced: 0 });
near(z.apr, 6, 1e-6, 'no fees: APR equals rate');
const f = L.apr({ amount: 10000, rate: 6, months: 36, feeUpfront: 0, feeFinanced: 300 });
near(f.payment, L.payment(10300, 6, 36), 1e-9, 'financed fee raises the loan');
near(f.received, 10000, 1e-9, 'financed fee: received is the amount');
ok(!L.apr({ amount: 100, rate: 5, months: 0, feeUpfront: 0, feeFinanced: 0 }).ok, 'bad term');
near(L.payment(1200, 0, 12), 100, 1e-9, '0% payment');
