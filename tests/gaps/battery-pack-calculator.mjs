import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/battery-pack-calculator.ts';
const c = L.CHEMS.find((x) => x.id === 'lifepo4');
eq([c.nom, c.full, c.empty], [3.2, 3.65, 2.5], 'LiFePO4 preset');
const li = L.CHEMS.find((x) => x.id === 'liion'); eq([li.nom, li.full, li.empty], [3.6, 4.2, 3.0], 'Li-ion preset');
// 4S2P LiFePO4, 100 Ah cells, 1C: 12.8 V, 200 Ah, 2560 Wh, 200 A
const p = L.pack({ s: 4, p: 2, vNom: 3.2, vFull: 3.65, vEmpty: 2.5, cellAh: 100, cRate: 1 });
eq(p.cells, 8, 'cells'); near(p.vNom, 12.8, 1e-9, 'nominal'); near(p.vFull, 14.6, 1e-9, 'full'); near(p.vEmpty, 10, 1e-9, 'empty');
near(p.ah, 200, 1e-9, 'Ah'); near(p.wh, 2560, 1e-9, 'Wh'); near(p.maxA, 200, 1e-9, 'max A'); near(p.maxW, 2560, 1e-9, 'max W');
// 500 W load, 80% depth of discharge, 90% inverter: 2560 x 0.8 x 0.9 / 500 = 3.686 h
const r = L.runtime(2560, 500, 0.8, 0.9);
near(r.usable, 2048, 1e-9, 'usable Wh'); near(r.hours, 3.6864, 1e-4, 'hours'); eq(L.hm(r.hours), '3 h 41 min', 'h min'); near(r.batteryDrawW, 555.56, 0.01, 'battery draw');
// 13S4P of 3.6 V 3 Ah 18650 cells = 46.8 V, 12 Ah, 561.6 Wh
const e = L.pack({ s: 13, p: 4, vNom: 3.6, vFull: 4.2, vEmpty: 3, cellAh: 3, cRate: 2 });
near(e.wh, 561.6, 1e-9, 'e-bike Wh'); near(e.vFull, 54.6, 1e-9, 'e-bike full'); near(e.maxA, 24, 1e-9, '2C');
eq(L.plan(48, 100, 3.2, 50), { s: 15, p: 2, cells: 30 }, 'plan 48 V 100 Ah');
