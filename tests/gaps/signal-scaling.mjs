import { near, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/signal-scaling.ts';
// 12 mA on 4-20 mA is half of the span: 0-200 psi gives 100 psi, 50%
near(L.signalToEng(12, 4, 20, 0, 200), 100, 1e-9, '12 mA = 100 psi');
near(L.percentOfSpan(12, 4, 20), 50, 1e-9, '50 percent');
near(L.signalToEng(5, 1, 5, 0, 100), 100, 1e-9, '5 V on 1-5 V is full scale');
ok(L.loopStatus(3.5).includes('fault') && L.loopStatus(12) === 'Normal range', 'NE43 bands');
// NIST Monograph 175 table values (mV)
near(L.tcMv('K', 100), 4.096, 0.0006, 'K 100 C');
near(L.tcMv('K', 1000), 41.276, 0.0006, 'K 1000 C');
near(L.tcMv('K', -200), -5.891, 0.0006, 'K -200 C');
near(L.tcMv('K', 0), 0, 1e-9, 'K 0 C');
near(L.tcMv('J', 100), 5.269, 0.0006, 'J 100 C');
near(L.tcMv('J', 500), 27.393, 0.0006, 'J 500 C');
near(L.tcMv('T', 100), 4.279, 0.0006, 'T 100 C');
near(L.tcMv('T', -100), -3.379, 0.0006, 'T -100 C');
near(L.tcTemp('K', 4.096), 100, 0.02, 'K 4.096 mV = 100 C');
near(L.tcHot('K', 4.096 - 0.798, 20), 100, 0.05, 'cold junction compensation, 20 C terminals');
ok(Number.isNaN(L.tcMv('T', 500)), 'T outside range is NaN');
// IEC 60751 Pt100 table
near(L.rtdOhms(100, 100), 138.51, 0.005, 'Pt100 100 C');
near(L.rtdOhms(100, 0), 100, 1e-9, 'Pt100 0 C');
near(L.rtdOhms(100, -100), 60.26, 0.005, 'Pt100 -100 C');
near(L.rtdOhms(100, 200), 175.86, 0.005, 'Pt100 200 C');
near(L.rtdOhms(1000, 100), 1385.06, 0.05, 'Pt1000 100 C');
near(L.rtdTemp(100, 138.51), 100, 0.02, 'inverse 100 C');
near(L.rtdTemp(100, 60.26), -100, 0.02, 'inverse -100 C');
near(L.engToSignal(150, 4, 20, 0, 200), 16, 1e-9, '150 psi on 0-200 psi = 16 mA');
