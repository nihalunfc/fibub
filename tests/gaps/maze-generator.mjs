import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/maze-generator.ts';
for (const algo of ['backtracker', 'prim']) {
  for (const [w, h] of [[2, 2], [10, 10], [17, 9], [35, 35]]) {
    const m = L.generate(w, h, algo, 'abc');
    eq(L.reachable(m), w * h, `${algo} ${w}x${h}: every cell reachable`);
    eq(L.passages(m), w * h - 1, `${algo} ${w}x${h}: perfect maze has cells-1 passages`);
    const p = L.solve(m);
    ok(p.length >= 2 && p[0] === m.start && p[p.length - 1] === m.end && p.every((c, i) => i === 0 || L.openNeighbours(m, c).includes(p[i - 1])), `${algo} ${w}x${h}: solution connects start and end`);
  }
  eq(L.generate(12, 12, algo, 'seed1').walls, L.generate(12, 12, algo, 'seed1').walls, `${algo}: same seed gives same maze`);
  ok(JSON.stringify(L.generate(12, 12, algo, 'seed1').walls) !== JSON.stringify(L.generate(12, 12, algo, 'seed2').walls), `${algo}: different seed gives different maze`);
}
const t = L.generate(2, 2, 'backtracker', 'x');
eq(t.walls.every((x) => x >= 0 && x < 15), true, 'a carved cell has fewer than 4 walls');
eq(L.mulberry32(1)(), L.mulberry32(1)(), 'mulberry32 repeats');
ok(L.PRESETS.easy.w < L.PRESETS.expert.w, 'presets grow');
eq(L.seedNumber('a') === L.seedNumber('a') && L.seedNumber('a') !== L.seedNumber('b'), true, 'seed hashing');
