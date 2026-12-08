// #187 crystallisation screen designer. Expected values come from an independent NumPy implementation
// (linspace/geomspace grids, C1V1, and the pH mix found by bisection on the forward Henderson–Hasselbalch pH of
// the mixed stocks, not the closed form), run on the page's example screen, a 24-well version rounded to 0.5 µL,
// a straight-line pH mix and a log-spaced salt screen. Agreement was better than 1e-7 µL in every well.
import { design, levels, highFraction, mixPH, baseFraction, factorErrors, stocksOf, withSpare, dropFactor, EXAMPLE } from '../../src/lib/sci/crystalscreen.ts';

export default async (check, h) => {
  const near = (name, got, want, tol = 1e-6) => check(`${name} (got ${got}, want ${want})`, Math.abs(got - want) <= tol);
  const d = design(EXAMPLE, { size: 96, volume: 100 });
  check('cxs: example is 8 × 12 with 4 stocks', d.R === 8 && d.C === 12 && d.wells.length === 96 && d.stocks.length === 4);
  check('cxs: example stock labels', d.stocks.map((s) => s.label).join('|') === 'PEG 3350|Buffer pH 6.5|Buffer pH 8.5|Sodium chloride');
  // Wells A1, A12, B1, C3 and H12 against NumPy.
  const want = { A1: [16, 9.744473925, 0.255526075, 5, 69], A12: [60, 9.744473925, 0.255526075, 5, 25], B1: [16, 9.078096846, 0.921903154, 5, 69], E3: [24, 5.700475524, 4.299524476, 5, 61], H12: [60, 1.825315341, 8.174684659, 5, 25] };
  for (const [n, v] of Object.entries(want)) {
    const w = d.wells.find((x) => x.name === n);
    check(`cxs: well ${n} volumes match NumPy`, v.slice(0, 4).every((x, k) => Math.abs(w.vols[k] - x) < 1e-6) && Math.abs(w.water - v[4]) < 1e-6);
  }
  check('cxs: example levels (PEG 8 to 30 in 2s, pH 6.6 to 8.0 in 0.2s)', d.wells.slice(0, 12).map((w) => w.values[0]).join(',') === '8,10,12,14,16,18,20,22,24,26,28,30' && d.wells.filter((w) => w.c === 0).map((w) => w.values[1]).join(',') === '6.6,6.8,7,7.2,7.4,7.6,7.8,8');
  [3648, 585.870849, 374.129151, 480].forEach((t, k) => near(`cxs: plate total for ${d.stocks[k].label} vs NumPy`, d.totals[k], t, 1e-5));
  near('cxs: plate water total', d.water, 4512, 1e-6);
  check('cxs: nothing over-full in the example', d.over.length === 0);
  // By hand: pH 8.0 from 6.5 and 8.5 stocks with pKa 7.5: base fractions 0.0909, 0.9091 and 0.7597, so x = 0.8175.
  near('cxs: high-pH fraction for pH 8.0 by hand', highFraction(8, 6.5, 8.5, 7.5), (1 / (1 + 10 ** -0.5) - 1 / 11) / (10 / 11 - 1 / 11), 1e-12);
  near('cxs: the mix gives back the target pH', mixPH(highFraction(7.23, 6.5, 8.5, 7.5), 6.5, 8.5, 7.5), 7.23, 1e-9);
  near('cxs: half and half of pKa ± 1 stocks is the pKa', mixPH(0.5, 6.5, 8.5, 7.5), 7.5, 1e-12);
  near('cxs: base fraction at the pKa is one half', baseFraction(7.5, 7.5), 0.5, 1e-15);
  near('cxs: straight-line mix', highFraction(7, 6.5, 8.5, 7.5, 'lin'), 0.25, 1e-12);
  { const l = design(EXAMPLE.map((f) => (f.kind === 'ph' ? { ...f, mix: 'lin' } : f)), { size: 96, volume: 100 }); near('cxs: straight-line totals vs NumPy', l.totals[1], 576, 1e-6); near('cxs: straight-line totals vs NumPy (high)', l.totals[2], 384, 1e-6); }

  // 24-well plate, 500 µL, volumes rounded to 0.5 µL.
  const d24 = design(EXAMPLE, { size: 24, volume: 500, round: 0.5 });
  check('cxs: 24-well A1 rounded to 0.5 µL (NumPy)', d24.wells[0].vols.join(',') === '80,48.5,1.5,25' && d24.wells[0].water === 345);
  check('cxs: 24-well D6 rounded (NumPy)', d24.wells[23].vols.join(',') === '300,9,41,25' && d24.wells[23].water === 125);
  check('cxs: 24-well totals (NumPy)', d24.totals.join(',') === '4560,723,477,600' && d24.water === 5640);
  check('cxs: 24-well levels', d24.wells.slice(0, 6).map((w) => w.values[0]).join(',') === '8,12.4,16.8,21.2,25.6,30');

  // Log spacing against numpy.geomspace.
  const lg = levels(0.05, 2, 12, 'log');
  near('cxs: log level 2 vs geomspace', lg[1], 0.069921675, 1e-9);
  near('cxs: log level 10 vs geomspace', lg[9], 1.022695537, 1e-9);
  check('cxs: log ends exact', lg[0] === 0.05 && lg[11] === 2);
  { const g = design([{ kind: 'conc', name: 'Salt', unit: 'M', stock: 5, from: 0.05, to: 2, dir: 'col', spacing: 'log' }, { kind: 'conc', name: 'MPD', unit: '%', stock: 100, from: 10, to: 45, dir: 'row' }], { size: 96, volume: 80 }); near('cxs: log screen salt total (NumPy)', g.totals[0], 882.453357, 1e-5); near('cxs: log screen water (NumPy)', g.water, 4685.546643, 1e-5); }
  check('cxs: one level', levels(3, 9, 1).join() === '3');

  // Warnings: over-full wells and volumes too small to pipette.
  { const o = design([{ kind: 'conc', name: 'PEG', unit: '%', stock: 40, from: 10, to: 38, dir: 'col' }, { kind: 'conc', name: 'Salt', unit: 'M', stock: 2, from: 0.1, to: 0.4, dir: 'row' }], { size: 24, volume: 100 });
    check('cxs: over-full wells found', o.over.join() === 'B6,C6,D5,D6' && o.wells[23].water < 0); }
  check('cxs: small volumes flagged', design(EXAMPLE, { size: 96, volume: 100, minPip: 1 }).small.length === 24);

  // Bad input.
  const e = (f) => factorErrors(f, 0).join(' ');
  check('cxs: weak stock', e({ ...EXAMPLE[0], stock: 20 }).includes('weaker than the highest'));
  check('cxs: pH outside the stocks', e({ ...EXAMPLE[1], to: 9 }).includes('outside the two stocks'));
  check('cxs: stocks in the wrong order', e({ ...EXAMPLE[1], pHlo: 9 }).includes('higher pH'));
  check('cxs: log with 0', e({ ...EXAMPLE[0], from: 0, spacing: 'log' }).includes('above 0'));
  check('cxs: missing number', e({ ...EXAMPLE[0], stock: NaN }).includes('fill in every number'));
  check('cxs: buffer above stock', e({ ...EXAMPLE[1], final: 2 }).includes('above the stock'));
  check('cxs: good factors pass', EXAMPLE.every((f, i) => factorErrors(f, i).length === 0));
  let threw = ''; try { design([], { size: 96, volume: 100 }); } catch (x) { threw = x.message; }
  check('cxs: no factors', threw.includes('at least one factor'));
  check('cxs: stocks of a pH factor', stocksOf([EXAMPLE[1]]).length === 2);
  near('cxs: 10 % spare', withSpare(3648, 10), 4012.8, 1e-9);
  near('cxs: 1 + 1 drop is half strength', dropFactor(1, 1), 0.5, 1e-15);

  // ---------------------------------------------------------------------------
  // New with /blog/discoveries/ethoxylate-96-well-screen-stock-concentrations/: the published 96-condition
  // screen of Demmer U, Lemaire ON, Belhamri M, Ermler U (2023), Crystals 13(10): 1519,
  // doi:10.3390/cryst13101519 (CC BY 4.0). Polymer 15-45 % w/v from a 60 % stock, 0.1 M buffer from 1 M.
  // ---------------------------------------------------------------------------
  const ETH = (addName, addFinal, addStock) => [
    { kind: 'conc', name: 'Ethoxylate polymer', unit: '% w/v', stock: 60, from: 15, to: 45, dir: 'row', spacing: 'lin' },
    { kind: 'conc', name: 'HEPES pH 7.5', unit: 'M', stock: 1, from: 0.1, to: 0.1, dir: 'all', spacing: 'lin' },
    { kind: 'conc', name: addName, unit: 'M', stock: addStock, from: addFinal, to: addFinal, dir: 'all', spacing: 'lin' },
  ];
  check('cxs: the paper’s four polymer levels come straight from levels(15, 45, 4)', levels(15, 45, 4).join(',') === '15,25,35,45');
  check('cxs: even ratios instead give 15, 21.634, 31.201, 45', levels(15, 45, 4, 'log').map((x) => Math.round(x * 1000) / 1000).join(',') === '15,21.634,31.201,45');
  const kcl1 = design(ETH('KCl', 0.4, 1), { size: 24, volume: 100, minPip: 1 });
  check('cxs: KCl at 0.4 M from a 1 M stock overflows 12 of the 24 wells', kcl1.over.length === 12 && kcl1.wells.filter((w) => w.over).every((w) => w.values[0] >= 35));
  h.near('cxs: and is 25 uL over at the 45 % polymer level', kcl1.wells.find((w) => w.r === 3 && w.c === 0).water, -25, 1e-9);
  const kcl3 = design(ETH('KCl', 0.4, 3), { size: 24, volume: 100, minPip: 1 });
  check('cxs: a 3 M KCl stock fits in every well', kcl3.over.length === 0);
  const bottom = kcl3.wells.find((w) => w.r === 3 && w.c === 0);
  h.near('cxs: 45 % polymer from a 60 % stock is 75 uL of a 100 uL condition', bottom.vols[0], 75, 1e-9);
  h.near('cxs: 0.1 M buffer from a 1 M stock is 10 uL', bottom.vols[1], 10, 1e-9);
  h.near('cxs: 0.4 M KCl from a 3 M stock is 13.333 uL', bottom.vols[2], 40 / 3, 1e-9);
  // Room left in the condition, as a fraction of the well, at each of the four levels.
  const room = (pct) => 1 - pct / 60 - 0.1;
  [[15, 0.65], [25, 29 / 60], [35, 19 / 60], [45, 0.15]].forEach(([pct, want]) => h.near(`cxs: ${pct} % polymer leaves ${Math.round(want * 1000) / 10} % of the condition`, room(pct), want, 1e-12));
  // The weakest usable stock for each distinct additive concentration at the top level.
  [[0.05, 1 / 3], [0.1, 2 / 3], [0.15, 1], [0.2, 4 / 3], [0.25, 5 / 3], [0.4, 8 / 3]].forEach(([final, want]) => h.near(`cxs: a ${final} M additive needs at least a ${Math.round(want * 1000) / 1000} M stock at 45 % polymer`, final / room(45), want, 1e-12));
  // The two liquid additives come from the neat liquid and fit everywhere.
  const diol = design(ETH('Propane-1,2-diol', 10, 100), { size: 24, volume: 100, minPip: 1 });
  check('cxs: 10 % v/v from the neat liquid fits at every polymer level', diol.over.length === 0 && Math.abs(diol.wells.find((w) => w.r === 3 && w.c === 0).water - 5) < 1e-9);
  // The three buffers, each at the pH the paper uses it at.
  h.near('cxs: MES (pKa 6.10) is 0.7153 base at pH 6.5', baseFraction(6.5, 6.10), 0.7152528, 1e-7);
  h.near('cxs: HEPES (pKa 7.48) is 0.5115 base at pH 7.5', baseFraction(7.5, 7.48), 0.5115109, 1e-7);
  h.near('cxs: TRIS (pKa 8.06) is 0.7332 base at pH 8.5', baseFraction(8.5, 8.06), 0.7336337, 1e-7);
  check('cxs: all three buffers are used within 0.44 pH of their own pKa', [[6.5, 6.10], [7.5, 7.48], [8.5, 8.06]].every(([pH, pKa]) => Math.abs(pH - pKa) <= 0.44 + 1e-9));
  h.near('cxs: one HEPES pair would need 50.9 % of the high stock for pH 7.5', highFraction(7.5, 6.5, 8.5, 7.48), 0.5094180, 1e-7);
  [6.5, 7.1, 7.5, 8.0, 8.5].forEach((pH) => h.rel(`cxs: mixPH inverts highFraction at pH ${pH}`, mixPH(highFraction(pH, 6.5, 8.5, 7.48), 6.5, 8.5, 7.48), pH, 1e-12));
  // The drop: all three of the paper's drop sizes start the protein at half strength.
  [[0.1, 0.1], [0.3, 0.3], [0.6, 0.6]].forEach(([p, r]) => h.near(`cxs: a ${p} + ${r} uL drop starts at half the reservoir strength`, dropFactor(p, r), 0.5, 0));
  // The refusals, which are what stop a reconstruction going wrong silently.
  check('cxs: a pH axis wider than its two stocks is refused', factorErrors({ kind: 'ph', name: 'HEPES', unit: 'M', stock: 1, final: 0.1, pHlo: 7.0, pHhi: 8.0, pKa: 7.48, from: 6.5, to: 8.5, dir: 'row', mix: 'hh' }, 1).some((e) => e.includes('outside the two stocks')));
  check('cxs: a polymer stock weaker than the top level is refused', factorErrors({ kind: 'conc', name: 'Ethoxylate polymer', unit: '% w/v', stock: 40, from: 15, to: 45, dir: 'row', spacing: 'lin' }, 0).some((e) => e.includes('weaker than the highest final value')));
};
