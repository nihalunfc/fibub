// #T1286 Inequality plotter. Reference values: the standard linear-programming example (maximise 3x + 5y
// subject to x <= 4, 2y <= 12, 3x + 2y <= 18, answer (2, 6) with value 36), closed-form regions (the unit
// triangle has area 1/2; the line y = x cuts the unit disc at +-1/sqrt2), and the production-planning
// coefficients recovered from MATEC Web of Conferences 204: 02004.
// Added with /blog/discoveries/product-mix-optimum-inside-its-own-feasible-region/.
import { parseSystem, linearSystem, feasible, optimise, solve1D, intervalText, pretty } from '../../src/lib/sci/inequality-plotter.ts';

export default async (check, h) => {
  const sysOf = (text) => { const lin = linearSystem(parseSystem(text), []); if (!lin) throw new Error('not a linear system: ' + text); return { lin, f: feasible(lin) }; };

  // ---- the textbook linear programme
  {
    const { lin, f } = sysOf('x >= 0\ny >= 0\nx <= 4\n2*y <= 12\n3*x + 2*y <= 18');
    const o = optimise(lin, f, 3, 5, true);
    check('inequality-plotter: the standard LP (max 3x + 5y, x<=4, 2y<=12, 3x+2y<=18) has 5 corners and is bounded', !f.empty && f.bounded && f.vertices.length === 5);
    h.near('inequality-plotter: its optimum is at x = 2', o.point[0], 2, 1e-9);
    h.near('inequality-plotter: its optimum is at y = 6', o.point[1], 6, 1e-9);
    h.near('inequality-plotter: its optimum value is 36', o.value, 36, 1e-9);
    check('inequality-plotter: two constraints are active at that corner', o.kind === 'point' && o.active.length === 2);
    const mn = optimise(lin, f, 3, 5, false);
    h.near('inequality-plotter: minimising the same objective gives 0 at the origin', mn.value, 0, 1e-9);
  }

  // ---- exact areas and corners
  {
    const { f } = sysOf('x >= 0\ny >= 0\nx + y <= 1');
    h.near('inequality-plotter: the unit triangle has area exactly 1/2', f.area, 0.5, 1e-9);
    check('inequality-plotter: and exactly 3 corners', f.vertices.length === 3);
  }
  {
    // a corner at the meeting of two sloping lines, pinned to exact fractions
    const { lin, f } = sysOf('x >= 0\ny >= 0\n2*y >= 3*x\nx + y <= 1');
    const corner = f.vertices.find((p) => p[0] > 0.1);
    h.near('inequality-plotter: 2y = 3x meets x + y = 1 at x = 2/5', corner[0], 0.4, 1e-9);
    h.near('inequality-plotter: and at y = 3/5', corner[1], 0.6, 1e-9);
    h.near('inequality-plotter: that region has area exactly 1/5', f.area, 0.2, 1e-9);
    h.near('inequality-plotter: maximising x over it gives 2/5', optimise(lin, f, 1, 0, true).value, 0.4, 1e-9);
  }
  // ---- empty and unbounded, reported rather than guessed
  {
    check('inequality-plotter: x >= 2 with x <= 1 is empty', sysOf('x >= 2\nx <= 1').f.empty);
    const { lin, f } = sysOf('x >= 0\ny >= 0');
    check('inequality-plotter: the first quadrant is not bounded and has infinite area', !f.empty && !f.bounded && !Number.isFinite(f.area));
    check('inequality-plotter: maximising x + y over it is reported unbounded', optimise(lin, f, 1, 1, true).kind === 'unbounded');
  }

  // ---- one variable on a number line
  {
    const s = solve1D([[{ h: (x) => 4 - x * x, strict: false }]], 'all');
    check(`inequality-plotter: x^2 <= 4 solves to [-2, 2] ("${intervalText(s.intervals)}")`, s.intervals.length === 1 && Math.abs(s.intervals[0].lo + 2) < 1e-6 && Math.abs(s.intervals[0].hi - 2) < 1e-6);
    check('inequality-plotter: pretty() writes a half and a square root the short way', pretty(0.5) === '1/2' && /2/.test(pretty(Math.SQRT2)));
  }

  // ---- the production-planning paper
  {
    const E = { X: [416944, 757031, 308750, 623675], pm11: 2465466, pm5: 2417812 };
    const P = { X: [424999, 791146, 325000, 662500], pm11: 2590176, pm5: 2556354 };
    const CAP = 2592000;
    // PD-PM5 serves two products only, so its two times follow from the two printed rows
    const det = E.X[1] * P.X[3] - E.X[3] * P.X[1];
    const tN = (E.pm5 * P.X[3] - E.X[3] * P.pm5) / det, tT = (E.X[1] * P.pm5 - E.pm5 * P.X[1]) / det;
    h.near('inequality-plotter: the paper’s PD-PM5 napkin time is 0.920064 s/pack', tN, 0.920064, 1e-6);
    h.near('inequality-plotter: its towel time is 2.759923 s/pack, three times the napkin time to one part in ten thousand', tT, 3 * tN, 4e-4);
    check('inequality-plotter: both lie inside the printed intervals 0.7-1.1 and 2.6-3.0', tN > 0.7 && tN < 1.1 && tT > 2.6 && tT < 3.0);
    h.near('inequality-plotter: 0.92 and 2.76 reproduce the printed PD-PM5 total 2,556,354 s', 0.92 * P.X[1] + 2.76 * P.X[3], P.pm5, 0.5);
    // PD-PM11: where in the printed time intervals does the plan stop fitting?
    const need = (th) => P.X[0] * (0.5 + th * 0.5) + P.X[1] * (0.4 + th * 0.4) + P.X[2] * (3 + th * 0.5) + P.X[3] * (1 + th * 0.5);
    let lo = 0, hi = 1; for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (need(m) < CAP) lo = m; else hi = m; }
    h.near('inequality-plotter: the plan fills PD-PM11 capacity at a fractional position of 0.416093', (lo + hi) / 2, 0.416093, 1e-5);
    h.near('inequality-plotter: at the interval midpoints it needs 2,677,811.85 s, over the 2,592,000 available', need(0.5), 2677811.85, 1e-2);
    // the two-variable slice, in thousands of packs
    const sliceAt = (th) => {
      const t = [0.5 + th * 0.5, 0.4 + th * 0.4, 3 + th * 0.5, 1 + th * 0.5];
      const left = CAP - (P.X[0] * t[0] + P.X[2] * t[2]);
      return sysOf(`x >= 775\nx <= 800\ny >= 650\ny <= 675\n${tN}*1000*x + ${tT}*1000*y <= ${CAP}\n${t[1]}*1000*x + ${t[3]}*1000*y <= ${left}`);
    };
    const mid = sliceAt(0.5);
    check('inequality-plotter: at the interval midpoints the napkin-towel slice of the paper’s plan is empty', mid.f.empty);
    const pr = sliceAt(0.414310);
    check('inequality-plotter: at the reading that reproduces the printed cell the slice has 4 corners', !pr.f.empty && pr.f.vertices.length === 4);
    const o = optimise(pr.lin, pr.f, 3150 * 1000, 9837.5 * 1000, true);
    h.near('inequality-plotter: the best corner is at the lower napkin bound, 775 thousand packs', o.point[0], 775, 1e-6);
    h.near('inequality-plotter: and at 671.578 thousand towel packs', o.point[1], 671.578, 1e-3);
    const paper = 3150 * P.X[1] + 9837.5 * P.X[3];
    check(`inequality-plotter: the paper’s own plan satisfies every constraint of that slice but is not a corner (the best corner earns ${((o.value - paper) / 1e6).toFixed(2)} million more)`,
      pr.lin.every((L) => L.A * 791.146 + L.B * 662.5 + L.C >= -1e-9) && o.value - paper > 3e7 && o.value - paper < 4e7);
  }
};
