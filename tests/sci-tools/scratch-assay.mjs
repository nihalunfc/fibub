// #T1351 Wound healing: local-SD texture, Otsu threshold, gap clean-up, area, mean width, closure and migration rate
// checked against a NumPy/SciPy script (brute-force window SD, scipy.ndimage.label, np.polyfit) on made-up images.
import { localStd, autoThreshold, detectGap, applyEdits, measureGap, closure, linFit, migrationRate } from '../../src/lib/sci/scratch-assay.ts';

export default async (check) => {
  const W = 100, H = 80; let x = 7;
  const rnd = () => { x = (Math.imul(x, 1664525) + 1013904223) >>> 0; return x / 2 ** 32; };
  const make = (x0, x1) => { const a = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let X = 0; X < W; X++) a[y * W + X] = X >= x0 && X < x1 ? 120 + Math.floor(rnd() * 3) : Math.floor(rnd() * 200) + 20; return a; };
  const imgs = [make(20, 50), make(26, 44), make(32, 38)];
  const ref = [[29.069172574881865, 328933.9940237804, 2135], [30.687573959269795, 384480.6694263612, 1219], [44.5280794828417, 436404.3058349486, 603]];
  const close = (a, b, tol) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const areas = [];
  imgs.forEach((im, k) => {
    const s = localStd(im, W, H, 3), T = autoThreshold(s), gap = detectGap(s, W, H, T, 30), n = gap.reduce((a, b) => a + b, 0);
    areas.push(n);
    check(`scratch-assay: image ${k + 1} texture map sums to the NumPy value`, close(s.reduce((a, b) => a + b, 0), ref[k][1], 1e-5));
    check(`scratch-assay: image ${k + 1} Otsu threshold ${ref[k][0].toFixed(2)} and gap ${ref[k][2]} px match`, close(T, ref[k][0], 1e-4) && n === ref[k][2]);
  });
  const m = measureGap(detectGap(localStd(imgs[0], W, H, 3), W, H, 29.069, 30), W, H, 2, 'y');
  check('scratch-assay: area 2135 px x 4 = 8540 um2 and mean width 8540 / 160 = 53.375 um', m.pixels === 2135 && m.area === 8540 && close(m.meanWidth, 53.375, 1e-9) && close(m.percentOfImage, 26.6875, 1e-9));
  const cl = closure(areas);
  check('scratch-assay: closure vs time 0 is 0, 42.904 and 71.756 %', cl[0] === 0 && close(cl[1], 42.903981264637004, 1e-9) && close(cl[2], 71.75644028103044, 1e-9));
  const widths = areas.map((a) => (a * 4) / 160), mr = migrationRate([0, 6, 12], widths);
  check('scratch-assay: migration rate matches np.polyfit (3.1917 um per hour)', close(mr.rate, 3.1916666666666664, 1e-9) && mr.n === 3 && mr.r2 > 0.98);
  check('scratch-assay: truth check: a 30 px strip is found as 27 px wide within the window edge effect', Math.abs(areas[0] / H - 30) < 5);
  // Manual correction
  const g0 = new Uint8Array(100); // 10 x 10, empty
  const added = applyEdits(g0, 10, 10, [{ mode: 'add', pts: [[0, 0], [5, 0], [5, 5], [0, 5]] }]);
  check('scratch-assay: an added polygon of 5 x 5 pixels adds 25 px; removing a 2 x 2 corner takes 4 away', added.reduce((a, b) => a + b, 0) === 25 && applyEdits(added, 10, 10, [{ mode: 'remove', pts: [[0, 0], [2, 0], [2, 2], [0, 2]] }]).reduce((a, b) => a + b, 0) === 21);
  // Edge cases
  check('scratch-assay: an all-flat image has no texture and a threshold of 0, no crash', autoThreshold(new Float32Array(50)) === 0 && localStd(new Float32Array(50).fill(9), 10, 5, 2).every((v) => v === 0));
  check('scratch-assay: closure with a zero starting area is NaN, not infinity', Number.isNaN(closure([0, 5])[1]));
  check('scratch-assay: fewer than two points gives no rate; a perfect line gives r2 = 1', migrationRate([0], [5]) === null && linFit([0, 1, 2], [1, 3, 5]).r2 === 1);
  const two = new Uint8Array(100); for (let y = 0; y < 10; y++) { two[y * 10 + 1] = 1; two[y * 10 + 2] = 1; two[y * 10 + 7] = 1; two[y * 10 + 8] = 1; two[y * 10 + 9] = 1; }
  check('scratch-assay: "largest gap only" drops the smaller strip', detectGap(new Float32Array(100).map((_, i) => (two[i] ? 0 : 99)), 10, 10, 50, 1, true).reduce((a, b) => a + b, 0) === 30);
};
