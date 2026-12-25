// Pinned checks of src/lib/sci/cell-tracker.ts and cell-tracker3d.ts. Closed forms only, so nothing drifts.
// Written with src/blog/discoveries/assembloid-cell-migration-speed-per-frame-not-per-minute.md, whose finding is
// that a speed column can silently be per frame instead of per unit time.
import { analyse } from '../../src/lib/sci/cell-tracker.ts';
import { analyse3 } from '../../src/lib/sci/cell-tracker3d.ts';
export default async (check, h) => {
  const STEP = 1.7, N = 20;
  // A straight-line track: path, net, straightness and speed are all exact.
  const line = [{ id: 1, spots: Array.from({ length: N + 1 }, (_, k) => ({ id: 1, frame: k, x: k * STEP, y: 0, q: 1, r: 1 })) }];
  const a = analyse(line, { px: 1, dt: 30 }).stats[0];
  h.near('cell-tracker: straight track path = steps x step', a.path, N * STEP, 1e-12);
  h.near('cell-tracker: straight track net = path', a.net, N * STEP, 1e-12);
  h.near('cell-tracker: straight track straightness is exactly 1', a.straight, 1, 1e-12);
  h.near('cell-tracker: straight track speed = step / interval', a.speed, STEP / 30, 1e-12);
  // Ballistic motion has MSD proportional to tau squared, so the log-log slope is exactly 2.
  h.near('cell-tracker: ballistic track has anomalous exponent exactly 2', a.alpha, 2, 1e-9);

  // The same tracks with the interval set to one frame give speeds exactly 30 times larger: the slip the
  // assembloid article is about (3.65 um per 30-min frame printed as 3.65 um/min).
  const b = analyse(line, { px: 1, dt: 1 }).stats[0];
  h.near('cell-tracker: speed per frame is exactly 30 x the speed per minute at a 30-min interval', b.speed, 30 * a.speed, 1e-12);

  // One 3-D track analysed as 3-D and as 2-D: the diffusion coefficients differ by exactly 3/2, because
  // MSD = 6 D tau in three dimensions and 4 D tau in two. Here the track moves only in x and y, so the
  // displacements are identical and the whole difference is the dimension factor.
  const t3 = [{ id: 1, spots: Array.from({ length: N + 1 }, (_, k) => ({ id: 1, frame: k, x: k * STEP, y: k * STEP * 0.4, z: 0, q: 1, r: 1 })), parents: [], children: [] }];
  const d3 = analyse3(t3, { px: 1, dt: 30, zs: 1 }, false, 3).stats[0].D;
  const d2 = analyse3(t3, { px: 1, dt: 30, zs: 1 }, false, 2).stats[0].D;
  h.rel('cell-tracker: 2-D and 3-D diffusion coefficients of one track are exactly 3:2', d2 / d3, 1.5, 1e-12);
};
