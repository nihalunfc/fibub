// #T1593 Polar plot. Direction-bin counts equal numpy: np.histogram2d((direction + w/2) % 360, speed, bins=[linspace(0, 360, n+1), [0, 2, 4, 6, 8, 1e18]])
// for n = 8, 16 and 36 on 160 made-up wind records (numpy seed 11; includes directions on bin edges such as 5, 15 and 45 degrees, 360 and a
// speed of exactly 2.0, 4.0 and 8.0); direction-only counts equal np.histogram. Geometry and decibel conversions are checked by hand.
import { roseBins, mathAngle, radialAxis, radialFraction, piLabel, compassLabel, parseEdges, toDegrees } from '../../src/lib/sci/polar-plot.ts';

const DIRS = [0, 5, 15, 355, 360, 45, 245, 223, 251, 160, 280, 222, 249, 220, 212, 241, 254, 218, 220, 249, 195, 172, 239, 202, 158, 197, 209, 183, 173, 226, 256, 217, 199, 238, 250, 214, 244, 262, 218, 197, 237, 234, 263, 180, 202, 196, 164, 229, 243, 199, 273, 254, 247, 239, 258, 178, 246, 246, 163, 237, 216, 252, 210, 224, 237, 194, 246, 221, 242, 207, 263, 246, 219, 247, 269, 288, 170, 256, 241, 222, 190, 269, 181, 245, 271, 169, 214, 179, 234, 278, 296, 163, 205, 250, 280, 240, 199, 235, 224, 218, 352, 20, 18, 8, 4, 338, 358, 40, 5, 334, 43, 23, 63, 12, 358, 334, 43, 74, 349, 354, 25, 349, 3, 1, 15, 37, 11, 33, 360, 18, 317, 334, 30, 355, 24, 24, 43, 30, 35, 7, 167, 18, 289, 259, 290, 274, 96, 284, 90, 50, 141, 179, 103, 218, 217, 86, 224, 129, 264, 105];
const SPEEDS = [0.0, 2.0, 4.0, 8.0, 0.5, 3.9, 12.0, 1.9, 4.4, 9.2, 1.5, 4.9, 3.1, 3.7, 5.0, 3.1, 8.8, 4.5, 6.6, 2.5, 11.2, 5.2, 1.4, 8.8, 7.7, 7.2, 4.5, 7.9, 5.5, 6.0, 1.6, 4.0, 4.1, 5.7, 7.8, 5.2, 5.1, 3.7, 3.1, 4.1, 1.2, 3.8, 6.2, 4.8, 11.2, 2.9, 7.3, 4.8, 5.3, 3.9, 2.7, 5.4, 6.6, 4.5, 1.2, 1.9, 5.7, 7.2, 1.4, 6.5, 6.9, 2.7, 6.7, 4.8, 6.1, 8.3, 2.3, 2.0, 8.3, 2.9, 4.6, 9.2, 5.8, 12.3, 1.4, 1.7, 3.6, 5.7, 1.6, 1.0, 3.3, 3.7, 7.8, 3.3, 0.5, 2.1, 3.2, 5.5, 5.8, 7.1, 4.9, 10.1, 3.0, 2.2, 4.6, 3.4, 7.1, 1.7, 5.0, 9.1, 4.4, 3.8, 2.7, 9.9, 5.0, 8.8, 8.2, 7.9, 1.9, 2.3, 6.4, 3.2, 2.9, 6.0, 4.5, 3.4, 3.5, 3.3, 1.6, 10.4, 6.1, 2.6, 2.9, 5.6, 4.6, 1.5, 0.7, 4.2, 7.5, 5.2, 5.5, 5.7, 5.0, 4.5, 5.3, 2.7, 3.1, 2.3, 1.4, 8.1, 4.0, 0.5, 3.5, 6.5, 3.0, 3.0, 6.6, 1.9, 0.4, 9.0, 2.5, 5.0, 5.2, 2.5, 1.2, 1.5, 10.3, 4.0, 0.6, 4.3];
const REF = {"h8": [[6, 5, 8, 2, 6], [2, 7, 3, 3, 1], [2, 1, 2, 1, 0], [0, 1, 1, 0, 0], [2, 5, 8, 6, 6], [7, 12, 16, 8, 6], [8, 10, 5, 4, 1], [0, 2, 3, 0, 0]], "h16": [[5, 3, 5, 1, 5], [1, 5, 6, 2, 0], [2, 3, 0, 2, 1], [0, 2, 0, 0, 0], [2, 0, 0, 1, 0], [0, 0, 2, 0, 0], [0, 1, 1, 0, 0], [1, 0, 1, 2, 2], [1, 3, 5, 2, 0], [0, 4, 4, 3, 4], [4, 6, 9, 3, 2], [5, 8, 8, 5, 5], [4, 4, 2, 3, 0], [2, 2, 1, 0, 0], [0, 0, 1, 0, 0], [0, 2, 1, 0, 1]], "h36": [[2, 1, 4, 1, 2], [2, 1, 0, 1, 2], [1, 4, 4, 0, 0], [0, 1, 2, 1, 0], [2, 2, 0, 2, 0], [0, 1, 0, 0, 1], [0, 1, 0, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0], [2, 0, 0, 0, 0], [0, 0, 1, 1, 0], [0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [0, 1, 0, 0, 0], [0, 0, 0, 0, 0], [1, 0, 0, 2, 2], [0, 2, 3, 0, 0], [1, 0, 3, 2, 0], [0, 1, 0, 0, 1], [0, 2, 2, 2, 3], [0, 3, 3, 1, 0], [3, 4, 6, 2, 2], [0, 1, 2, 1, 0], [4, 2, 4, 2, 1], [0, 6, 3, 3, 4], [3, 1, 2, 2, 0], [2, 3, 0, 0, 0], [2, 0, 1, 1, 0], [1, 2, 0, 0, 0], [0, 0, 1, 0, 0], [0, 0, 0, 0, 0], [0, 0, 1, 0, 0], [0, 2, 1, 0, 0], [0, 0, 0, 0, 1], [1, 1, 1, 0, 1]], "d8": [27, 16, 6, 2, 27, 49, 28, 5], "d36": [10, 6, 9, 4, 6, 2, 1, 1, 0, 2, 2, 1, 0, 1, 1, 0, 5, 5, 6, 2, 9, 7, 17, 4, 13, 16, 8, 5, 4, 3, 1, 0, 1, 3, 1, 4]};
export default async (check) => {
  const near = (a, b, t = 1e-9) => Math.abs(a - b) <= t * Math.max(1, Math.abs(b));
  const E = [0, 2, 4, 6, 8];
  for (const n of [8, 16, 36]) {
    const r = roseBins(DIRS, SPEEDS, n, E);
    check(`polar: ${n} direction bins x 5 speed classes equal numpy.histogram2d`, JSON.stringify(r.counts) === JSON.stringify(REF['h' + n]) && r.n === 160 && r.calm === 0);
  }
  check('polar: direction-only counts equal numpy.histogram (8 and 36 bins)', JSON.stringify(roseBins(DIRS, undefined, 8).counts.map((c) => c[0])) === JSON.stringify(REF.d8) && JSON.stringify(roseBins(DIRS, undefined, 36).counts.map((c) => c[0])) === JSON.stringify(REF.d36));
  const rad = roseBins(DIRS.map((d) => (d * Math.PI) / 180), SPEEDS, 16, E, 'rad');
  check('polar: radians give the same bins as degrees (16 bins)', JSON.stringify(rad.counts) === JSON.stringify(REF.h16));
  const c = roseBins([10, 20, 350], [0.5, 3, -1], 8, [1, 5]);
  check('polar: speeds below the first edge are calm and not binned; 350 deg falls in the north bin', c.calm === 2 && c.n === 1 && c.counts[0][0] === 1 && c.invalid === 0);
  check('polar: blank or text values are counted as invalid', roseBins([10, NaN, 20], [1, 1, NaN], 8, [0]).invalid === 2);
  // Geometry (page angle in radians, counter-clockwise from the right)
  const p = (deg, z, d) => { const a = mathAngle(deg, { zero: z, dir: d }); return [Math.cos(a), Math.sin(a)].map((v) => Math.round(v * 1e9) / 1e9 + 0); };
  check('polar: north + clockwise: 0 deg is up, 90 deg is right, 180 deg is down', JSON.stringify([p(0, 'north', 'cw'), p(90, 'north', 'cw'), p(180, 'north', 'cw')]) === JSON.stringify([[0, 1], [1, 0], [0, -1]]));
  check('polar: east + counter-clockwise (maths): 0 deg is right, 90 deg is up', JSON.stringify([p(0, 'east', 'ccw'), p(90, 'east', 'ccw')]) === JSON.stringify([[1, 0], [0, 1]]));
  check('polar: north + counter-clockwise: 90 deg is left; east + clockwise: 90 deg is down', JSON.stringify([p(90, 'north', 'ccw'), p(90, 'east', 'cw')]) === JSON.stringify([[-1, 0], [0, -1]]));
  check('polar: radians to degrees', near(toDegrees(Math.PI / 2, 'rad'), 90) && toDegrees(30, 'deg') === 30);
  check('polar: pi labels and compass labels', piLabel(30) === 'π/6' && piLabel(90) === 'π/2' && piLabel(120) === '2π/3' && piLabel(180) === 'π' && piLabel(0) === '0' && compassLabel(225) === 'SW' && compassLabel(359) === 'N');
  // Radial axis
  const amp = radialAxis([[1, 0.5, 0.1, 0]], { scale: 'dbamp', floor: -30 });
  check('polar: amplitude to dB = 20 log10(r / peak): 0.5 -> -6.0206, 0.1 -> -20, zero -> -infinity', near(amp.values[0][1], -6.020599913) && near(amp.values[0][2], -20) && amp.values[0][3] === -Infinity && amp.max === 0 && amp.min === -30);
  const pw = radialAxis([[2, 1]], { scale: 'dbpow' });
  check('polar: power to dB = 10 log10(r / peak): half power -> -3.0103', near(pw.values[0][1], -3.010299957));
  const db = radialAxis([[-3, -10, -50]], { scale: 'db', floor: -40, normalise: true });
  check('polar: values already in dB can be shifted so the peak is 0 dB', near(db.values[0][0], 0) && near(db.values[0][1], -7) && radialFraction(db.values[0][2], db.min, db.max) === 0);
  const lin = radialAxis([[1, 3, -2, NaN]], { scale: 'linear' });
  check('polar: linear axis starts at 0 and skips negative radii (counted)', lin.min === 0 && lin.max >= 3 && lin.skipped === 1 && Number.isNaN(lin.values[0][2]));
  check('polar: radial fraction clamps to 0 and 1', radialFraction(-50, -30, 0) === 0 && radialFraction(5, -30, 0) === 1 && near(radialFraction(-15, -30, 0), 0.5));
  let m = ''; try { parseEdges('0, 4, 2'); } catch (e) { m = e.message; }
  check('polar: speed class edges must go up (friendly message)', /go up/.test(m) && parseEdges('0, 2, 4').length === 3);
};
