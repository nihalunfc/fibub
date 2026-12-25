import { near, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/stock-average-calculator.ts';
const a = L.average([{ qty: 100, price: 50, fee: 0 }, { qty: 50, price: 40, fee: 0 }]);
near(a.avg, 46.6667, 0.001, 'two buys average');
near(a.qty, 150, 0, 'qty');
const f = L.average([{ qty: 10, price: 100, fee: 10 }, { qty: 10, price: 80, fee: 10 }]);
near(f.avg, 91, 1e-9, 'fees count');
// reach 45 from 150 @ 46.6667 buying at 40: x=(7000-45*150)/(45-40)=50
const r = L.buyToReach(150, 7000, 40, 45);
near(r.shares, 50, 1e-9, 'shares needed'); near(r.spend, 2000, 1e-9, 'spend');
ok(!L.buyToReach(150, 7000, 50, 45).ok, 'price above target cannot lower average');
const raise = L.buyToReach(150, 7000, 60, 50); near(raise.shares, (7000 - 50 * 150) / (50 - 60), 1e-9, 'raise average');
near(raise.shares, 50, 1e-9, 'raise shares');
const p = L.profitAt(150, 7000, 55); near(p.profit, 1250, 1e-9, 'profit'); near(p.pct, 17.857, 0.001, 'profit %');
near(p.breakEven, 46.6667, 0.001, 'break even');
