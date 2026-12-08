import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/sound-meter.ts';
// IEC 61672-1 table A-weighting values (dB)
for (const [f, v] of [[31.5, -39.4], [63, -26.2], [125, -16.1], [250, -8.6], [500, -3.2], [1000, 0], [2000, 1.2], [4000, 1.0], [8000, -1.1], [16000, -6.6]]) near(L.aWeightDb(f), v, 0.15, 'A weight ' + f);
for (const f of [125, 500, 1000, 4000]) near(L.aWeightDigitalDb(f, 48000), L.aWeightDb(f), 0.4, 'digital matches analogue at ' + f);
// Run a 1 kHz sine through the filter: gain 1; a 100 Hz sine loses about 19 dB
const fs = 48000, N = 16384, mk = (f) => Float32Array.from({ length: N }, (_, i) => Math.sin(2 * Math.PI * f * i / fs));
const F = L.aWeightFilter(fs);
near(L.dbfs(L.rms(L.applyFilter(F, mk(1000)), 8192)) - L.dbfs(L.rms(mk(1000), 8192)), 0, 0.2, '1 kHz sine unchanged');
near(L.dbfs(L.rms(L.applyFilter(F, mk(100)), 8192)) - L.dbfs(L.rms(mk(100), 8192)), -19.1, 0.5, '100 Hz sine -19 dB');
near(L.dbfs(1), 0, 1e-9, 'full scale 0 dBFS'); near(L.dbfs(0.1), -20, 1e-9, '0.1 = -20 dBFS'); near(L.dbfs(Math.SQRT1_2), -3.01, 0.01, 'sine -3 dBFS');
near(L.estimateDb(-34, 94), 60, 1e-9, 'offset');
let s = L.newStats(); for (const v of [60, 60, 70]) s = L.addLevel(s, v);
eq([s.min, s.max, s.n], [60, 70, 3], 'min max n'); near(L.avgDb(s), 63.33, 0.01, 'arithmetic avg');
near(L.leq(s), 10 * Math.log10((2e6 + 1e7) / 3), 1e-9, 'Leq energy average'); near(L.leq(L.addLevel(L.addLevel(L.newStats(), 80), 80)), 80, 1e-9, 'Leq of constant');
near(L.safeHours(85), 8, 1e-9, '85 dB 8 h'); near(L.safeHours(91), 2, 1e-9, '91 dB 2 h');
eq(L.REFERENCE[L.nearestRef(62)].db, 60, 'nearest reference');
