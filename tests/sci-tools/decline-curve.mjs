// #686 decline curve analysis: Arps fits checked against scipy.optimize.curve_fit (SciPy 1.18) on the example
// well, closed-form cumulatives against scipy.integrate.quad, and time to the economic limit against brentq.
import * as D from '../../src/lib/sci/eng-decline.ts';
export default async (check) => {
  const ex = D.exampleWell(), t = ex.map((r) => (r.month - 1) * 30.4375), q = ex.map((r) => r.rate);
  const near = (a, b, tol = 1e-5) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  check('decline: example well is 36 made-up months starting at 808.8', ex.length === 36 && q[0] === 808.8 && q[35] === 150.7);
  const sp = {
    rate: { exponential: [728.283196, 1.71038926e-3, 12.8851148, 5.13557555e-5], hyperbolic: [799.885212, 2.91327738e-3, 0.710705673, 5.94000456, 9.23383743e-5, 3.87360153e-2], harmonic: [823.662124, 3.6175236e-3, 8.49781674, 8.40417189e-5] },
    log: { exponential: [666.981719, 1.48235226e-3, 16.16897, 3.91355893e-5], hyperbolic: [796.414146, 2.85589036e-3, 0.689407492, 10.9923567, 1.17343791e-4, 3.68266558e-2], harmonic: [859.938835, 4.00003358e-3, 17.6480034, 1.2843845e-4] },
  };
  for (const space of ['rate', 'log']) for (const m of ['exponential', 'hyperbolic', 'harmonic']) {
    const f = D.fitArps(t, q, m, space), s = sp[space][m];
    const ok = m === 'hyperbolic'
      ? near(f.p.qi, s[0]) && near(f.p.Di, s[1], 1e-4) && near(f.p.b, s[2], 1e-4) && near(f.se.qi, s[3], 1e-3) && near(f.se.Di, s[4], 1e-3) && near(f.se.b, s[5], 1e-3)
      : near(f.p.qi, s[0]) && near(f.p.Di, s[1], 1e-5) && near(f.se.qi, s[2], 1e-3) && near(f.se.Di, s[3], 1e-3);
    check(`decline: ${m} fit on ${space === 'rate' ? 'rates' : 'log rates'} matches scipy curve_fit (parameters and standard errors)`, ok);
  }
  const h = D.fitArps(t, q, 'hyperbolic');
  const tl = D.timeToRate(h.p, 20);
  check('decline: time to 20 bbl/d matches brentq (6161.749 d)', near(tl, 6161.74895, 1e-6));
  check('decline: hyperbolic cumulative to the limit matches quad (622,606.39)', near(D.cumulative(h.p, tl), 622606.3856, 1e-7));
  const term = { dMin: 0.06 / 365.25 };
  check('decline: switch to 6 %/yr nominal terminal decline at 8082.45 d (closed form vs Python)', near(D.switchTime(h.p, term), 8082.4513, 1e-6));
  check('decline: cumulative with terminal decline to 10,000 d matches quad (677,679.52)', near(D.cumulative(h.p, 10000, term), 677679.5176, 1e-7));
  check('decline: rate is continuous at the terminal switch', near(D.rate(h.p, 8082.4513 - 1e-6, term), D.rate(h.p, 8082.4513 + 1e-6, term), 1e-8));
  // Exponential and harmonic closed forms against direct numerical integration.
  const simp = (fn, a, b, n = 20000) => { const hh = (b - a) / n; let s = fn(a) + fn(b); for (let i = 1; i < n; i++) s += (i % 2 ? 4 : 2) * fn(a + i * hh); return (s * hh) / 3; };
  for (const p of [{ qi: 500, Di: 0.002, b: 0 }, { qi: 500, Di: 0.002, b: 1 }, { qi: 500, Di: 0.004, b: 1.5 }]) check(`decline: cumulative closed form, b = ${p.b}, equals Simpson integration`, near(D.cumulative(p, 3000), simp((x) => D.rate(p, x), 0, 3000), 1e-9));
  check('decline: exponential time to limit = ln(qi/q)/D', near(D.timeToRate({ qi: 500, Di: 0.002, b: 0 }, 50), Math.log(10) / 0.002, 1e-12));
  check('decline: effective first-year decline of exponential D = 1 − e^(−365.25 D)', near(D.effectiveDecline({ qi: 1, Di: 0.001, b: 0 }, 365.25), 1 - Math.exp(-0.36525), 1e-12));
  const fc = D.forecast(h.p, t[35], 20, 365.25 * 30 + t[35], { dMin: 0 }, 1000);
  check('decline: forecast EUR = produced + remaining, remaining from the last point', near(fc.remaining, D.cumulative(h.p, tl) - D.cumulative(h.p, t[35]), 1e-9) && near(fc.eur, 1000 + fc.remaining, 1e-12) && fc.reachedLimit);
  check('decline: trapezoid rule', D.trapezoid([0, 1, 3], [2, 4, 0]) === 7);
  check('decline: dates parse to days', D.parseTime('2024-03-01', Number).v - D.parseTime('2024-02-01', Number).v === 29 && D.parseTime('2024-03', Number).date);
  let threw = false; try { D.fitArps([0, 1, 2], [1, -1, 2], 'exponential'); } catch { threw = true; }
  check('decline: negative rates are refused', threw);
  // New with /blog/discoveries/jimusar-shale-oil-arps-b-exponent-above-two/: the ten Jimusar wells of Luo and Su
  // (2022, Front. Energy Res. 10: 845651, CC BY 4.0), whose fitted b runs from 1.25 to 5.06 and whose Di carries
  // no stated time unit. `near` above is a RELATIVE tolerance, which is what these checks want.
  {
    const YR = 365.25, w36 = { qi: 80, Di: 0.012, b: 1.25 };
    check('decline: JHW036 (b = 1.25) gives 47,405.69 t at 30 years and 67,492.68 t at 100 years, so there is no EUR',
      near(D.cumulative(w36, 30 * YR), 47405.6858886, 1e-9) && near(D.cumulative(w36, 100 * YR), 67492.6769303, 1e-9));
    const floor = { dMin: -Math.log(0.95) / YR };
    check('decline: a 5 %/yr decline floor switches JHW036 at 5,629.98 d and caps it at 54,470.70 t',
      near(D.switchTime(w36, floor), 5629.9843964, 1e-9) && near(D.cumulative(w36, 1e7, floor), 54470.7023009, 1e-9) && near(D.rate(w36, D.switchTime(w36, floor)), 2.2788790978, 1e-9));
    // Reading Di as per day is the only reading that reproduces the measured cumulative oil.
    const ten = [[2.56, 0.224, 69.5, 2391, 23274.3], [5.06, 0.370, 17.9, 1775, 8399.7], [2.20, 0.025, 31.0, 1328, 10252.9], [3.60, 0.105, 36.2, 1823, 17135.5],
      [2.17, 0.046, 39.7, 422, 5575.3], [1.37, 0.019, 52.1, 511, 9086.9], [2.88, 0.011, 68.9, 608, 15789.0], [1.25, 0.012, 80.0, 656, 21297.0],
      [2.77, 0.103, 31.6, 390, 3178.7], [2.65, 0.051, 74.0, 253, 7590.4]];
    const err = (f) => ten.reduce((s, [b, Di, qi, T, Np]) => s + Math.abs(D.cumulative({ qi, Di: Di / f, b }, T) / Np - 1), 0) / ten.length;
    check('decline: per day gives 14.55 % mean error on the ten wells, per month 137.1 % and per year 218.5 %',
      near(100 * err(1), 14.5546744, 1e-6) && near(100 * err(30.4375), 137.1055197, 1e-6) && near(100 * err(YR), 218.4623914, 1e-6));
    check('decline: every one of the ten fitted b values is above the Arps range of 0 to 1', ten.every(([b]) => b > 1) && ten.filter(([b]) => b > 2).length === 8);
    // Refitting JI36_H's own curve: b free to 6 recovers the published triple, b capped at 2 does not.
    const p0 = { qi: 31.0, Di: 0.025, b: 2.20 }, tt = [], qq = [];
    for (let m = 1; m <= 44; m++) { tt.push(m * 30.4375); qq.push(+D.rate(p0, m * 30.4375).toFixed(2)); }
    const free = D.fitArps(tt, qq, 'hyperbolic', 'rate', 6), cap = D.fitArps(tt, qq, 'hyperbolic', 'rate', 2);
    check('decline: a free fit recovers JI36_H (qi 30.9986, Di 0.0250157, b 2.2007)',
      near(free.p.qi, 30.9985859, 1e-6) && near(free.p.Di, 0.0250157, 1e-5) && near(free.p.b, 2.2007046, 1e-6));
    check('decline: capping b at 2 moves qi by 13 % and Di by 41 %, but the cumulative by only 0.8 %',
      cap.p.b === 2 && near(cap.p.qi, 26.8375830, 1e-6) && near(D.cumulative(cap.p, 1328) / D.cumulative(p0, 1328), 0.9922928246, 1e-8));
  }
};
