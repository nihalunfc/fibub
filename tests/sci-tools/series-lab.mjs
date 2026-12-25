// #T1280 Series lab. Reference values: closed-form sums (e, 1/e, pi^2/6, ln 2, 2), the standard convergence
// verdicts, and for the Ambartsumian delay equation y' + y = (1/q) y(t/q) the exact Adomian components from
// the paper's own recurrence y_i = (1/q) e^-t int_0^t e^s y_(i-1)(s/q) ds, against which the two printed
// closed forms are off by exactly (q-1)/(q+1) and (q-1)^2.
// Added with /blog/discoveries/ambartsumian-delay-equation-two-printed-series/.
import { analyse, compileTerm, partialSums, recognise, cesaro, abelSum } from '../../src/lib/sci/series-lab.ts';

export default async (check, h) => {
  // ---- closed-form sums the tool must find and name
  const sums = [
    ['1/fact(n)', 0, Math.E, 'e'],
    ['(-1)^n/fact(n)', 0, 1 / Math.E, '1/e'],
    ['1/n^2', 1, Math.PI ** 2 / 6, 'π²/6'],
    ['(-1)^(n+1)/n', 1, Math.LN2, 'ln 2'],
    ['1/2^n', 0, 2, '2'],
  ];
  for (const [src, n0, want, label] of sums) {
    const a = analyse(src, n0);
    h.near(`series-lab: sum of ${src} from n = ${n0} is ${label}`, a.sum, want, Math.max(a.bound * 3, 1e-12));
    check(`series-lab: ${src} is called convergent and the sum is named "${label}"`, a.verdict === 'converges' && a.recognised === label);
  }
  check('series-lab: recognise names 1/e and pi^2/6 from their values alone', recognise(1 / Math.E, 1e-12) === '1/e' && recognise(Math.PI ** 2 / 6, 1e-12) === 'π²/6');

  // ---- the standard verdicts
  check('series-lab: 1/n diverges; 1/n^1.1 is honestly called unclear (p so close to 1 that no numerical test decides it)', analyse('1/n', 1).verdict === 'diverges' && analyse('1/n^1.1', 1).verdict === 'unclear');
  check('series-lab: 1/n^2 and 1/n^3 are decided by the comparison test', analyse('1/n^2', 1).tests.find((t) => t.id === 'p')?.status === 'converges' && analyse('1/n^3', 1).tests.find((t) => t.id === 'p')?.status === 'converges');
  check('series-lab: n/(n+1) fails the nth-term test', analyse('n/(n+1)', 1).tests.find((t) => t.id === 'nth')?.status === 'diverges');
  check('series-lab: 2^n and n^2*2^n both diverge by the root test', analyse('2^n', 1).tests.find((t) => t.id === 'root')?.status === 'diverges' && analyse('n^2*2^n', 1).tests.find((t) => t.id === 'root')?.status === 'diverges');

  // ---- the alternating exponential series converges at every t, however big the terms get on the way
  {
    const a = analyse('(-1)^n*40^n/fact(n)', 0);
    check('series-lab: (-1)^n 40^n/n! is called convergent (the ratio test decides it)', a.verdict === 'converges' && a.tests.find((t) => t.id === 'ratio')?.status === 'converges');
    check('series-lab: its root test does not claim divergence while |a_n|^(1/n) is still falling', a.tests.find((t) => t.id === 'root')?.status !== 'diverges');
    check(`series-lab: the cancellation bound on (-1)^n 40^n/n! exceeds 1 (it is ${a.bound.toExponential(2)}), because the terms reach 1e16 on the way to a 1e-18 answer`, a.bound > 1);
    const b = analyse('(-1)^n/fact(n)', 0);
    check('series-lab: the same bound stays at the arithmetic floor for (-1)^n/n!', b.bound > 0 && b.bound < 1e-14);
  }

  // ---- compileTerm: factorials, and where they run out
  {
    const f = compileTerm('fact(n)');
    check('series-lab: compileTerm reads n! and gives 120 at n = 5 and a finite value at n = 170, then overflows', Math.abs(f(5) - 120) < 1e-9 && Number.isFinite(f(170)) && !Number.isFinite(f(171)));
    h.rel('series-lab: compileTerm handles 170! = 7.2574e306', f(170), 7.257415615307994e306, 1e-12);
    const g = compileTerm('a_n = (-1)^n*2^n/n!');
    h.near('series-lab: partialSums of (-1)^n 2^n/n! from n = 0 reaches 1/e^2', partialSums(g, 0, 60)[59], Math.exp(-2), 1e-14);
  }

  // ---- divergent-series machinery
  {
    const c = cesaro([1, -1, 1, -1, 1, -1, 1, -1]);
    h.near('series-lab: the Cesaro mean of Grandi’s series after 8 terms is 1/2', c[7], 0.5, 1e-12);
    h.near('series-lab: the Abel sum of (-1)^(n+1) at x = 0.5 is 1/3', abelSum('(-1)^(n+1)', 0.5, 1), 1 / 3, 1e-12);
  }

  // ---- the Ambartsumian components: the paper's recurrence in exact coefficients
  {
    const LAM = 1;
    const coef = (q, N) => { const c = [[LAM]];
      for (let n = 0; n < N; n++) { const p = c[n], x = new Array(p.length + 1).fill(0); let z = 0;
        for (let j = 0; j < p.length; j++) { const w = (1 / q) * p[j] / (1 - Math.pow(q, -(j + 1))); x[j + 1] += w; z -= w; }
        x[0] += z; c.push(x); }
      return c; };
    const val = (c, q, t) => c.reduce((s, v, j) => s + v * Math.exp(-t / Math.pow(q, j)), 0);
    const d = (f, t) => (f(t + 1e-6) - f(t - 1e-6)) / 2e-6;
    for (const q of [1.2, 1.5, 2, 3]) {
      const c = coef(q, 3), t = 0.9;
      // the recurrence's own components satisfy the differential recursion and vanish at t = 0
      const y1 = (x) => val(c[1], q, x), y2 = (x) => val(c[2], q, x);
      h.near(`series-lab: Ambartsumian q=${q}: y1' + y1 = (1/q) y0(t/q)`, d(y1, t) + y1(t), (1 / q) * val(c[0], q, t / q), 1e-7);
      h.near(`series-lab: Ambartsumian q=${q}: y2' + y2 = (1/q) y1(t/q)`, d(y2, t) + y2(t), (1 / q) * y1(t / q), 1e-7);
      h.near(`series-lab: Ambartsumian q=${q}: y2(0) = 0`, y2(0), 0, 1e-12);
      // the printed closed forms, and the exact factors they are out by
      const p1 = (LAM / (q - 1)) * (Math.exp(-t / q) - Math.exp(-t));
      const p2 = (LAM / ((q * q - 1) * (q + 1))) * (q * Math.exp(-t / q ** 2) - (q + 1) * Math.exp(-t / q) + Math.exp(-t));
      const p3 = (LAM / ((q ** 3 - 1) * (q + 1))) * (q ** 3 * Math.exp(-t / q ** 3) - (q ** 3 + q * q + q) * Math.exp(-t / q ** 2) + (1 + q + q * q) * Math.exp(-t / q) - Math.exp(-t));
      h.rel(`series-lab: Ambartsumian q=${q}: the printed y1 is exact`, p1, y1(t), 1e-12);
      h.rel(`series-lab: Ambartsumian q=${q}: the printed y2 is (q-1)/(q+1) times the exact one`, p2 / y2(t), (q - 1) / (q + 1), 1e-9);
      h.rel(`series-lab: Ambartsumian q=${q}: the printed y3 is (q-1)^2 times the exact one`, p3 / val(c[3], q, t), (q - 1) ** 2, 1e-9);
      // repairing the two denominators reproduces the recurrence exactly
      const r2 = (LAM / ((q - 1) ** 2 * (q + 1))) * (q * Math.exp(-t / q ** 2) - (q + 1) * Math.exp(-t / q) + Math.exp(-t));
      const r3 = (LAM / ((q - 1) ** 2 * (q ** 3 - 1) * (q + 1))) * (q ** 3 * Math.exp(-t / q ** 3) - (q ** 3 + q * q + q) * Math.exp(-t / q ** 2) + (1 + q + q * q) * Math.exp(-t / q) - Math.exp(-t));
      h.rel(`series-lab: Ambartsumian q=${q}: the repaired y2 matches the recurrence`, r2, y2(t), 1e-9);
      h.rel(`series-lab: Ambartsumian q=${q}: the repaired y3 matches the recurrence`, r3, val(c[3], q, t), 1e-9);
    }
    // the two printed series agree once the components come from the recurrence
    for (const [q, t] of [[1.5, 10], [2, 20], [3, 5]]) {
      const c = coef(q, 50), terms = []; for (let i = 0; i <= 45; i++) terms.push(val(c[i], q, t));
      const phi = partialSums((k) => terms[k], 0, 46)[45];
      let a = 1, pw = [1]; for (let i = 1; i <= 300; i++) { a *= (Math.pow(q, -i) - 1) * (t / i); pw.push(a); }
      const chi = partialSums((k) => pw[k], 0, 301)[300];
      h.rel(`series-lab: Ambartsumian q=${q}, t=${t}: the power series and the decomposition series agree`, chi, phi, 1e-6);
    }
  }
};
