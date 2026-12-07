import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/rainwater-harvesting.ts';
// 100 m2 roof, 100 mm rain, C 0.9: 9000 L gross. 10 events x 1 mm first flush x 100 m2 x 0.9 = 900 L lost.
const m = L.monthYield(100, 100, 0.9, 10, 1);
near(m.gross, 9000, 1e-9, 'gross'); near(m.lost, 900, 1e-9, 'first flush loss'); near(m.net, 8100, 1e-9, 'net');
near(L.monthYield(100, 0.5, 0.9, 3, 1).net, 0, 1e-9, 'light rain is all first flush');
near(L.monthYield(100, 800, 0.9, 0, 1).net, 72000, 1e-9, '800 mm on 100 m2 at 0.9 = 72000 L');
eq(L.ROOFS.find((r) => r.id === 'metal').c, 0.95, 'metal');
near(100 * L.SQFT_M2, 9.290304, 1e-9, 'sq ft'); near(L.GAL_L * 264.172, 1000, 0.01, 'gallons');
// 300 L in each of 4 wet months, none in 8 dry months, demand 100 L a month
const y = [300, 300, 300, 300, 0, 0, 0, 0, 0, 0, 0, 0], d = Array(12).fill(100);
near(L.tankNeeded(y, d), 800, 1e-9, 'tank needed');
near(L.simulate(y, d, 800).coverage, 100, 1e-9, 'full coverage with 800 L');
near(L.simulate(y, d, 400).coverage, 66.667, 0.01, '400 L covers two thirds');
ok(L.simulate(y, d, 400).overflow > 0, 'overflow with a small tank');
near(L.tankNeeded(Array(12).fill(500), d), 0, 1e-9, 'steady rain needs no tank');
