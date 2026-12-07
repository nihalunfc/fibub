import { near, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/tvm-calculator.ts';
const base = { pv: 0, fv: 0, pmt: 0, rate: 0.005, nper: 120, begin: false };
// Spreadsheet: FV(0.005,120,-100) = 16387.93
near(L.solve('fv', { ...base, pmt: -100 }), 16387.9345, 0.01, 'FV of 100 a month');
// PMT(0.05/12,360,200000) = -1073.64
near(L.solve('pmt', { ...base, rate: 0.05 / 12, nper: 360, pv: 200000 }), -1073.6432, 0.001, 'PMT mortgage');
// PV(0.05/12,360,-1073.64)
near(L.solve('pv', { ...base, rate: 0.05 / 12, nper: 360, pmt: -1073.6432 }), 200000, 0.01, 'PV');
// NPER(0.05/12,-1073.6432,200000) = 360
near(L.solve('nper', { ...base, rate: 0.05 / 12, pmt: -1073.6432, pv: 200000 }), 360, 0.001, 'NPER');
// RATE(360,-1073.6432,200000) = 0.05/12
near(L.solve('rate', { ...base, nper: 360, pmt: -1073.6432, pv: 200000 }), 0.05 / 12, 1e-8, 'RATE');
// Lump sum: FV(0.04,5,0,-1000) = 1216.65
near(L.solve('fv', { ...base, rate: 0.04, nper: 5, pv: -1000 }), 1216.6529, 0.001, 'lump sum FV');
// Annuity due: FV(0.005,120,-100,0,1) = 16470.09
near(L.solve('fv', { ...base, pmt: -100, begin: true }), 16469.8744, 0.01, 'FV due');
// Zero rate
near(L.solve('fv', { ...base, rate: 0, pmt: -100 }), 12000, 1e-9, 'FV zero rate');
const s = L.schedule({ ...base, pmt: -100 }, 120); near(s[120].balance, -16387.9345, 0.01, 'schedule matches (sign flipped)');
ok(Number.isNaN(L.solve('nper', { ...base, rate: 0.01, pmt: 0, pv: -100, fv: -100 })), 'impossible nper is NaN');
