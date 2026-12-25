// #394 Brine, cure and fermentation salt calculator. Expected values worked by hand and in Python (scratch br.py).
import { saltForBrine, brineStrength, salFromPct, pctFromSal, equilibrium, saltToAdd, dryCure, cureForPpm, ppmFromCure } from '../../src/lib/sci/brine.ts';
export default async (check) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  check('brine: 5 % of total from 1 kg water', near(saltForBrine(1000, 5, 'total'), 52.631578947));
  check('brine: 5 % of water', near(saltForBrine(1000, 5, 'water'), 50));
  const b = brineStrength(60, 940);
  check('brine: strength both ways and salinometer', near(b.pctTotal, 6) && near(b.pctWater, 6.3829787234) && near(b.sal, 22.727272727) && !b.saturated);
  check('brine: round trip', near(brineStrength(saltForBrine(800, 12, 'total'), 800).pctTotal, 12));
  check('brine: saturated flag', brineStrength(400, 1000).saturated && near(salFromPct(26.4), 100) && near(pctFromSal(50), 13.2));
  const e = equilibrium(1000, 500, 2);
  check('brine: equilibrium salt for a ferment', near(e.salt, 30) && near(e.ofAll, 1.9607843137));
  const d = dryCure(2000, 2.5, 1);
  check('brine: dry cure', near(d.salt, 50) && near(d.sugar, 20));
  const c = cureForPpm(2000, 10, 100);
  check('brine: cure for a target ppm', near(c.cure, 2) && near(c.nitriteMg, 200));
  check('brine: ppm from cure', near(ppmFromCure(2000, 10, 3), 150) && near(ppmFromCure(1000, 6, cureForPpm(1000, 6, 123).cure), 123));
  let m = ''; try { cureForPpm(1000, 0, 100); } catch (x) { m = x.message; } check('brine: cure needs a nitrite %', m.includes('more than 0'));
  m = ''; try { saltForBrine(1000, 100, 'total'); } catch (x) { m = x.message; } check('brine: 100 % of total refused', m.includes('under 100'));

  // New with the article on the 2025 Foods pickled-cucumber trial (doi:10.3390/foods14030336): the paper's own jar
  // (0.4 kg of cucumbers covered 1:1 with a 6 % brine), and the exact halving a 1:1 pack gives.
  const abs = (a, b, t) => Math.abs(a - b) <= t;
  check('brine: the paper jar, 376 g water at 6 % of the brine, needs exactly 24 g of salt', abs(saltForBrine(376, 6, 'total'), 24, 1e-12));
  const jar = brineStrength(24, 376);
  check('brine: that brine is 6.00 % of the brine, 6.383 % of the water and 22.7273 SAL', abs(jar.pctTotal, 6, 1e-12) && abs(jar.pctWater, 6.3829787234, 1e-9) && abs(jar.sal, 22.7272727273, 1e-9));
  const settled = (coverPct, cukeG, brineG) => { const w = brineG * (1 - coverPct / 100); return (100 * saltForBrine(w, coverPct, 'total')) / (cukeG + brineG); };
  check('brine: a 1:1 pack halves a 4, 6 or 8 % cover brine exactly', [4, 6, 8].every((p) => abs(settled(p, 400, 400), p / 2, 1e-12)));
  check('brine: at any pack ratio a cover brine settles at cover % x brine share', [0.25, 1 / 3, 0.5, 0.6, 0.75].every((f) => abs(settled(6, 1 - f, f), 6 * f, 1e-12)));
  const eq = equilibrium(400, 376, (100 * 24) / 776);
  check('brine: the same jar as a 3.0928 % equilibrium brine gives 24 g of salt and 3.000 % of everything', abs(eq.salt, 24, 1e-9) && abs(eq.ofAll, 3, 1e-12));
  check('brine: reading a cover % as an equilibrium % nearly doubles the salt (46.56 g at 6 %)', abs(equilibrium(400, 376, 6).salt, 46.56, 5e-3));
  check('brine: the two bases differ by exactly (100 - p) / 100 at every strength', [1, 6, 12, 20, 26.4].every((p) => abs(saltForBrine(100, p, 'total') * (100 - p) / 100, saltForBrine(100, p, 'water'), 1e-12)));
  check('brine: topping 400 g of 3 % brine back to 6 % takes 12.77 g of salt', abs(saltToAdd(400, 3, 6), 12.7659574468, 1e-9));
};
