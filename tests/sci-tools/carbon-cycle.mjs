// #1271 Carbon cycle sandbox. Checked by conservation of carbon over 500 model years, by the pre-industrial
// balance staying still, and by the share of a year's emissions that stays in the air (about half).
import { PRE, start2025, run, step, flows, budget, ppm, total, GTC_PER_PPM } from '../../src/lib/sci/carbon-cycle.ts';
import { parseFormula, molarMass } from '../../src/lib/sci/chem.ts';
import { propagate } from '../../src/lib/sci/uncertainty.ts';

export default async (check) => {
  const still = run(PRE, { burn: 0, clear: 0, plant: 0 }, 200).at(-1);
  check('carbon cycle: pre-industrial balance stays still', Object.keys(PRE).every((k) => Math.abs(still[k] - PRE[k]) < 1e-6));
  const f = flows(PRE, { burn: 0, clear: 0, plant: 0 });
  check('carbon cycle: balanced gross flows at the start', Math.abs(f.photo - f.resp) < 1e-9 && Math.abs(f.seaIn - f.seaOut) < 1e-9 && Math.abs(f.down - f.up) < 1e-9);
  const s = start2025();
  check('carbon cycle: total carbon is conserved through the history', Math.abs(total(s) - total(PRE)) < 1e-6);
  check(`carbon cycle: model 2025 near 428 ppm (${ppm(s.air).toFixed(1)})`, Math.abs(ppm(s.air) - 428) < 3);
  const b = budget(s, { burn: 10, clear: 1, plant: 0 });
  const frac = b.air / 11;
  check(`carbon cycle: about half stays in the air (${frac.toFixed(2)})`, frac > 0.4 && frac < 0.6 && b.land > 0 && b.sea > 0);
  check('carbon cycle: a year\'s budget adds up', Math.abs(b.air + b.land + b.sea + b.fossil) < 1e-6);
  const r = run(s, { burn: 15, clear: 2, plant: 1 }, 500);
  check('carbon cycle: conserved over 500 years', r.every((x) => Math.abs(total(x) - total(PRE)) < 1e-6));
  const hi = run(s, { burn: 10, clear: 1, plant: 0 }, 75).at(-1), lo = run(s, { burn: 0, clear: 0, plant: 0 }, 75).at(-1), pl = run(s, { burn: 10, clear: 1, plant: 3 }, 75).at(-1);
  check('carbon cycle: more burning, more CO₂; stopping lowers it; planting helps', ppm(hi.air) > 550 && ppm(lo.air) < ppm(s.air) && ppm(lo.air) > 300 && ppm(pl.air) < ppm(hi.air));
  const out = step({ ...s, fossil: 3 }, { burn: 10, clear: 0, plant: 0 });
  check('carbon cycle: cannot burn more fossil fuel than is left', out.fossil >= -1e-9);

  // New with /blog/discoveries/global-carbon-budget-2026-fossil-co2-falls-0-4-percent-budget-and-ppm-checked/
  // (Global Carbon Budget 2026, ESSD Discussions, doi:10.5194/essd-2026-895, CC BY 4.0).
  { const r = molarMass(parseFormula('CO2')) / molarMass(parseFormula('C'));
    check(`carbon cycle: CO2/C mass ratio 3.664 (${r.toFixed(4)})`, Math.abs(r - 3.664) < 0.001);
    check(`carbon cycle: GCB 2025 total 11.7 GtC is 42.87 GtCO2 (${(11.7 * r).toFixed(2)})`, Math.abs(11.7 * r - 42.87) < 0.01);
    const p = propagate((v) => v[0] + v[1] - v[2] - v[3] - v[4], [[10.5, 0.5], [1.2, 0.7], [4.4, 0.2], [3.2, 0.7], [3.6, 0.9]].map(([value, spread], i) => ({ name: 'x' + i, value, spread, dist: 'normal' })));
    check(`carbon cycle: GCB 2025 budget imbalance 0.5 ± 1.44 GtC (${p.y.toFixed(2)} ± ${p.uc.toFixed(3)})`, Math.abs(p.y - 0.5) < 1e-9 && Math.abs(p.uc - 1.4422) < 0.001);
    check(`carbon cycle: 4.4 GtC in the air is about 2.06 ppm (${(4.4 / GTC_PER_PPM).toFixed(3)})`, Math.abs(4.4 / GTC_PER_PPM - 2.06) < 0.1); }
};
