// #419 light exposure budget: lux-hours, allowed days and lux, UV from µW/lm, and the example plan, checked against an
// independent Python sum (124,800 lx·h, 62.4 % of 200,000, 188 more days at 50 lux for 8 h).
import * as L from '../../src/lib/sci/lightbudget.ts';

export default async (check, h) => {
  check('light: 50 lux × 8 h × 300 days = 120,000 lx·h', L.luxHours(50, 8, 300) === 120000);
  check('light: 100,000 lx·h allows 250 days at 50 lux, 8 h', L.allowedDays(100000, 50, 8) === 250 && L.allowedDays(1, 0, 8) === Infinity);
  check('light: 100,000 lx·h over 8 h × 300 days allows 41.67 lux', Math.abs(L.allowedLux(100000, 8, 300) - 41.6667) < 1e-4);
  check('light: UV 30 µW/lm at 50 lux = 1.5 mW/m²', Math.abs(L.uvIrradiance(50, 30) - 1.5) < 1e-12);
  check('light: UV dose of 120,000 lx·h at 30 µW/lm = 12,960 J/m²', Math.abs(L.uvDose(120000, 30) - 12960) < 1e-9);
  check('light: dose and irradiance agree (1 h at 1000 lux, 75 µW/lm)', Math.abs(L.uvDose(1000, 75) - (L.uvIrradiance(1000, 75) / 1000) * 3600) < 1e-9);
  const p = L.parsePlan(L.EXAMPLE_PLAN), pl = L.plan(p.periods, 100000, 2);
  check('light: example plan read, header skipped', p.periods.length === 4 && p.bad.length === 0 && p.periods[3].hours === 0.5);
  check('light: example plan totals match Python', pl.total === 124800 && pl.left === 75200 && Math.abs(pl.pct - 62.4) < 1e-9 && pl.perYear === 62400 && pl.rows.map((r) => r.cum).join() === '72000,73800,123800,124800');
  check('light: 188 more days at 50 lux, 8 h', L.allowedDays(pl.left, 50, 8) === 188);
  const over = L.plan([{ name: 'a', lux: 200, hours: 10, days: 100 }], 100000, 1);
  check('light: over budget flagged', over.rows[0].over && over.left === -100000 && over.pct === 200);
  const b = L.parsePlan('12, 8, 10\nBad, 50, 30, 10\nShort, 5');
  check('light: unnamed period, hours over 24 and short rows rejected', b.periods.length === 1 && b.periods[0].name === 'Period 1' && b.bad.length === 2);
  const s = L.parsePlan('A;50,5;8;10');
  check('light: semicolons with decimal commas', s.periods[0].lux === 50.5 && s.periods[0].days === 10);

  // The light readings of Elnaggar et al. (2024), Heritage Science 12: 59, doi:10.1186/s40494-024-01170-z (CC BY 4.0),
  // at the museum's own 9 am to 3 pm day, as worked out in
  // src/blog/discoveries/alexandria-museum-light-survey-annual-lux-hours.md.
  check('light: 130 lux for 6 h over 365 days = 284,700 lx\u00b7h', L.luxHours(130, 6, 365) === 284700);
  check('light: 650 lux the same way = 1,423,500 lx\u00b7h', L.luxHours(650, 6, 365) === 1423500);
  h.near('light: a 50,000 lx\u00b7h budget allows 12.820 days at 650 lux', L.allowedDays(50000, 650, 6), 12.820513, 1e-6);
  h.near('light: or a steady 22.831 lux all year', L.allowedLux(50000, 6, 365), 22.831050, 1e-6);
  h.near('light: 328,500 lx\u00b7h runs out after 182.5 days at 300 lux', L.allowedDays(L.luxHours(150, 6, 365), 300, 6), 182.5, 1e-9);
  const al = L.plan([{ name: 'Ground', lux: 130, hours: 6, days: 310 }, { name: 'Paintings', lux: 650, hours: 6, days: 310 }, { name: 'Photography', lux: 1000, hours: 0.5, days: 3 }], 150000, 1);
  check('light: the museum plan totals 1,452,300 lx\u00b7h, 968.2 % of 150,000', al.total === 1452300 && al.rows[1].lxh === 1209000 && Math.abs(al.pct - 968.2) < 0.05);
};
