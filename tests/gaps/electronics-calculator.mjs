import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/electronics-calculator.ts';
// 555 astable R1 1k, R2 10k, C 100 nF: f = 1/(ln2 x 21000 x 1e-7) = 686.9 Hz
const a = L.astable555(1000, 10000, 100e-9);
near(a.freq, 686.9, 0.1, '555 frequency'); near(a.high * 1000, 0.7624, 0.001, 'high time ms'); near(a.low * 1000, 0.6931, 0.001, 'low time ms'); near(a.duty, 52.38, 0.01, 'duty');
near(L.astable555(1000, 10000, 100e-9).freq, 1.4427 / (21000 * 100e-9), 0.1, 'matches 1.44/((R1+2R2)C)');
near(L.astableR2(686.9, 1000, 100e-9), 10000, 5, 'solve R2');
near(L.monostable555(10000, 100e-6), 1.0986, 0.0005, 'monostable 1.1 s');
// divider: 12 V, 10k and 5k gives 4 V; need 5 V from 12 V with R1 = 10k -> R2 = 7142.9
near(L.dividerOut(12, 10000, 5000), 4, 1e-9, 'divider');
near(L.dividerR2(12, 5, 10000), 7142.857, 0.001, 'solve R2'); near(L.dividerR1(12, 4, 5000), 10000, 1e-9, 'solve R1');
// RC 10k x 100 nF = 1 ms; 63.2% at 1 tau; cutoff 159.15 Hz; RL 10 mH / 100 ohm = 100 us
near(L.tauRC(10000, 100e-9), 1e-3, 1e-12, 'tau RC'); near(L.charged(1e-3, 1e-3), 0.63212, 1e-5, '63.2%');
near(L.timeTo(0.9, 1e-3), 2.302585e-3, 1e-8, 'time to 90%'); near(L.cutoffRC(10000, 100e-9), 159.155, 0.001, 'cutoff'); near(L.tauRL(0.01, 100), 1e-4, 1e-12, 'tau RL');
// LC: 10 uH and 100 pF -> 5.033 MHz; 1 mH and 1 uF -> 5.033 kHz
near(L.resonance(10e-6, 100e-12), 5.0329e6, 100, 'LC 5.03 MHz'); near(L.resonance(1e-3, 1e-6), 5032.9, 0.1, 'LC 5.03 kHz');
near(L.resonanceC(5032.9, 1e-3), 1e-6, 1e-9, 'solve C');
// SMD resistors
eq(L.decodeResistor('472').value, 4700, '472'); eq(L.decodeResistor('1002').value, 10000, '1002'); near(L.decodeResistor('4R7').value, 4.7, 1e-9, '4R7');
near(L.decodeResistor('R47').value, 0.47, 1e-9, 'R47'); eq(L.decodeResistor('000').value, 0, '000'); eq(L.decodeResistor('4K7').value, 4700, '4K7');
near(L.decodeResistor('01C').value, 10000, 1e-6, 'EIA-96 01C = 10k'); near(L.decodeResistor('49B').value, 3160, 1e-6, 'EIA-96 49B = 3.16k');
near(L.decodeResistor('25A').value, 178, 1e-9, '25A'); ok('error' in L.decodeResistor('xyz'), 'bad code');
eq(L.E96.length, 96, '96 values'); eq(L.E96[95], 976, 'last'); eq(L.E96[49], 324, 'code 50');
eq(L.encodeResistor(4700).three, '472', 'encode 3'); eq(L.encodeResistor(10000).four, '1002', 'encode 4'); eq(L.encodeResistor(10000).eia96, '01C', 'encode EIA-96');
// capacitors: 104 = 100 nF, 473 = 47 nF, 4R7 = 4.7 pF, 224K = 220 nF +/-10%
eq(L.decodeCapacitor('104').pF, 100000, '104'); eq(L.decodeCapacitor('473').pF, 47000, '473'); near(L.decodeCapacitor('4R7').pF, 4.7, 1e-9, '4R7');
const k = L.decodeCapacitor('224K'); eq(k.pF, 220000, '224K'); eq(k.tol, '+/-10%', 'tolerance K');
near(L.decodeCapacitor('109').pF, 1, 1e-9, '109 = 1 pF'); eq(L.encodeCapacitor(100000), '104', 'encode 104'); eq(L.capNames(100000), '100 nF', 'name');
eq(L.eng(0.0001, 'F'), '100 uF', 'eng');
near(L.parseVal('10k'), 10000, 1e-9, 'parse 10k'); near(L.parseVal('100nF'), 1e-7, 1e-18, 'parse 100nF'); near(L.parseVal('4.7 uF'), 4.7e-6, 1e-15, 'parse 4.7uF');
near(L.parseVal('1M'), 1e6, 1e-6, 'parse 1M'); near(L.parseVal('2.2mH'), 2.2e-3, 1e-12, 'parse mH'); near(L.parseVal('330'), 330, 1e-9, 'plain'); ok(Number.isNaN(L.parseVal('abc')), 'parse bad');
