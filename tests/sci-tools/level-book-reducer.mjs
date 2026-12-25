// #T133 Level book reducer. Everything here is pinned to an identity of levelling arithmetic rather than to a
// printed decimal: the two classic reductions must agree row by row, the arithmetic checks are exact algebra,
// each way of sharing out a closing error must remove it exactly, and k root-K scales as a square root.
// Added with the article src/blog/discoveries/levelling-check-table-recovers-24-published-displacements.md.
import { bookErrors, reduce, checks, adjust, allowable } from '../../src/lib/sci/levelling.ts';

const T = 'levelling: ';

export default async (check, h) => {
  // A book with three setups, two intermediate sights and a distance column.
  const BOOK = [
    { name: 'BM', bs: 1.455, dist: 0 },
    { name: 'A', is: 2.01, dist: 20 },
    { name: 'B', is: 1.22, dist: 20 },
    { name: 'CP1', fs: 2.86, bs: 1.04, dist: 20 },
    { name: 'C', is: 0.98, dist: 30 },
    { name: 'CP2', fs: 1.98, bs: 2.5, dist: 30 },
    { name: 'D', fs: 0.44, dist: 40 },
  ];
  const RL0 = 100;
  const red = reduce(BOOK, RL0);

  check(T + 'a well-formed book has no errors, and the example reduces row for row', bookErrors(BOOK).length === 0 && red.length === BOOK.length);
  check(T + 'the first row keeps the given reduced level and opens the first height of collimation', red[0].rlHoc === RL0 && red[0].rlRf === RL0 && red[0].hi === RL0 + 1.455);

  // 1. The two reductions are independent arithmetics; they must give the same level at every row.
  h.near(T + 'height of collimation and rise and fall agree at every row', Math.max(...red.map((r) => Math.abs(r.rlHoc - r.rlRf))), 0, 1e-12);

  // 2. The arithmetic checks are algebra, so they are exactly zero, not nearly zero.
  {
    const c = checks(red);
    h.near(T + 'sum of back sights minus sum of fore sights equals the last level minus the first', c.hocDiff, 0, 1e-12);
    h.near(T + 'rise total minus fall total equals the same thing', c.rfDiff, 0, 1e-12);
    h.near(T + 'and equals the rise-and-fall levels gained as well', c.rlDiff, 0, 1e-12);
    h.near(T + 'the full collimation check closes: sum of levels = sum of each HI times its sights, less the sights', c.fullHoc, 0, 1e-12);
    check(T + 'three setups are counted', c.setups === 3);
    h.near(T + 'the back-sight total is the sum of the three back sights', c.sBS, 1.455 + 1.04 + 2.5, 1e-12);
    h.near(T + 'every rise or fall is the previous reading minus this one', Math.max(...red.slice(1).map((r, i) => Math.abs((r.rise ?? 0) - (r.fall ?? 0) - (r.rlRf - red[i].rlRf)))), 0, 1e-12);
  }

  // 3. Sharing the closing error equally per setup removes it exactly, and the corrections are an
  //    arithmetic progression whose common difference is minus the error over the number of setups.
  {
    const known = 98.4;                       // a deliberately wrong closing level, so there is an error to share
    const a = adjust(red, known, 'setup');
    h.near(T + 'the closing error is the computed closing level minus the known one', a.error, red[red.length - 1].rlHoc - known, 1e-12);
    h.near(T + 'sharing equally per setup lands the last point exactly on the known level', a.adj[a.adj.length - 1], known, 1e-12);
    check(T + 'the fixed first point gets no correction', a.corr[0] === 0);
    const step = -a.error / a.setups;
    h.near(T + 'each correction is the error over the setups, times the setup number', Math.max(...red.map((r, i) => (i === 0 ? 0 : Math.abs(a.corr[i] - step * r.setup)))), 0, 1e-12);
    check(T + 'points read from one setup all get the same correction', Math.abs(a.corr[1] - a.corr[2]) < 1e-15 && Math.abs(a.corr[1] - a.corr[3]) < 1e-15);
  }

  // 4. Sharing it in proportion to distance removes it exactly too, and is linear in the chainage.
  {
    const known = 98.4;
    const a = adjust(red, known, 'distance');
    h.near(T + 'sharing in proportion to distance also lands the last point on the known level', a.adj[a.adj.length - 1], known, 1e-12);
    h.near(T + 'the route is the sum of the step distances', a.length, 20 + 20 + 20 + 30 + 30 + 40, 1e-12);
    h.near(T + 'every correction is minus the error times the chainage over the route length', Math.max(...red.map((r, i) => Math.abs(a.corr[i] + (a.error * r.chain) / a.length))), 0, 1e-12);
    h.near(T + 'so the point at 80 of the 160 metres would get exactly half the total', -a.error * (80 / a.length), -a.error / 2, 1e-12);
  }

  // 5. The allowed misclosure is exactly k root-K.
  {
    h.near(T + 'k root-K at K = 4 is exactly twice k', allowable(2.5, 4), 5, 1e-12);
    h.near(T + 'doubling the route length multiplies the limit by exactly root 2', allowable(1, 2) / allowable(1, 1), Math.SQRT2, 1e-12);
    h.near(T + 'a 9-setup route at 0.3 mm per root setup allows exactly 0.9 mm', allowable(0.3, 9), 0.9, 1e-12);
  }

  // 6. A closed loop whose height differences sum to zero closes exactly, whatever back sights are used.
  //    This is the property the levelling-displacement article's reconstruction rests on.
  {
    const dh = [-18.0, 377.2, 1223.6, 5.1, -295.7, 253.0, -178.2, 62.8, -321.2, -1108.6];   // sums to exactly 0
    for (const bs of [1500, 0.001, 12345.678]) {
      const rows = [{ name: 'P1', bs }];
      dh.forEach((d, k) => rows.push(k < dh.length - 1 ? { name: `P${k + 2}`, fs: bs - d, bs } : { name: 'P1 close', fs: bs - d }));
      const r = reduce(rows, 0);
      h.near(T + `a closed loop summing to zero closes exactly (back sight ${bs})`, r[r.length - 1].rlHoc, 0, 1e-9);
      check(T + `and its setups are counted as one per section (back sight ${bs})`, checks(r).setups === dh.length);
    }
    // Change one section by d and the loop no longer closes: the misclosure is exactly d.
    const rows = [{ name: 'P1', bs: 1500 }];
    const bent = dh.slice(); bent[3] += 0.4;
    bent.forEach((d, k) => rows.push(k < bent.length - 1 ? { name: `P${k + 2}`, fs: 1500 - d, bs: 1500 } : { name: 'P1 close', fs: 1500 - d }));
    const r = reduce(rows, 0);
    h.near(T + 'bending one section by 0.4 gives a misclosure of exactly 0.4', r[r.length - 1].rlHoc, 0.4, 1e-9);
    h.near(T + 'and sharing it per setup corrects point 2 by exactly one tenth of it', adjust(r, 0, 'setup').corr[1], -0.04, 1e-12);
  }

  // 7. The book checker catches the shapes that cannot be reduced.
  {
    check(T + 'an empty book is refused', bookErrors([]).length === 1);
    check(T + 'a first row without a back sight is caught', bookErrors([{ name: 'a', fs: 1 }]).some((e) => e.row === 1));
    check(T + 'a last row without a fore sight is caught', bookErrors([{ name: 'a', bs: 1 }, { name: 'b', is: 1 }]).some((e) => e.row === 2));
    check(T + 'an intermediate sight together with a fore sight is caught', bookErrors([{ name: 'a', bs: 1 }, { name: 'b', is: 1, fs: 2 }]).some((e) => e.row === 2));
    check(T + 'a change point with a back sight but no fore sight is caught', bookErrors([{ name: 'a', bs: 1 }, { name: 'b', bs: 2 }, { name: 'c', fs: 1 }]).some((e) => e.row === 2));
  }
};
