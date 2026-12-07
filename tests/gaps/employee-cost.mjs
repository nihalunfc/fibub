import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/employee-cost.ts';
const us = L.PRESETS.find((p) => p.id === 'us');
const lines = us.lines.map((l) => (l.kind === 'fixed' ? { ...l, value: 6000 } : l));
const r = L.compute({ salary: 60000, lines, otherFixed: 0, hoursPerWeek: 40, paidWeeks: 52, leaveWeeks: 4 });
ok(r.ok, 'ok');
near(r.lines[0].amount, 3720, 1e-9, 'social security');
near(r.lines[1].amount, 870, 1e-9, 'medicare');
near(r.lines[2].amount, 42, 1e-9, 'FUTA 0.6% of 7000');
near(r.lines[3].amount, 243, 1e-9, 'SUTA');
near(r.total, 70875, 1e-9, 'total cost');
near(r.extraPct, 18.125, 1e-9, 'extra percent');
near(r.hours, 1920, 1e-9, 'hours worked');
near(r.perHour, 36.914, 0.001, 'cost per hour');
near(r.salaryPerHour, 31.25, 1e-9, 'salary per hour');
// Canada CPP: (60000-3500)*5.95% = 3361.75
near(L.lineCost(60000, L.PRESETS.find((p) => p.id === 'ca').lines[0]), 3361.75, 1e-9, 'CPP employer');
near(L.lineCost(100000, L.PRESETS.find((p) => p.id === 'ca').lines[0]), (74600 - 3500) * 0.0595, 1e-9, 'CPP cap');
// UK NI: (60000-5000)*15% = 8250 ; India EPF 12% of 600000 = 72000
near(L.lineCost(60000, L.PRESETS.find((p) => p.id === 'uk').lines[0]), 8250, 1e-9, 'UK NI');
near(L.lineCost(600000, L.PRESETS.find((p) => p.id === 'in').lines[0]), 72000, 1e-9, 'India EPF');
eq(L.compute({ salary: 1, lines: [], otherFixed: 0, hoursPerWeek: 40, paidWeeks: 4, leaveWeeks: 4 }).ok, false, 'leave must be below paid weeks');
