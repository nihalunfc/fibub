// #T1350 Kymograph maker: line sampling, width averaging and bends checked against scipy.ndimage.map_coordinates
// (order 1) on a made-up 24 x 18 x 6 stack; speeds by hand.
import { kymograph, samplePath, pathLength, velocity, bilinear, toGrey8 } from '../../src/lib/sci/kymograph-maker.ts';

export default async (check) => {
  const W = 24, H = 18, T = 6, frames = [];
  for (let t = 0; t < T; t++) { const f = new Float32Array(W * H); for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) f[y * W + x] = ((x * 7 + y * 13 + t * 5) % 17) + 3 * Math.sin(0.7 * x + 0.4 * y + t); frames.push(f); }
  const src = { w: W, h: H, frames };
  const close = (a, b, tol = 1e-9) => Math.abs(a - b) <= tol * Math.max(1, Math.abs(b));
  const stat = (k) => ({ sum: k.data.reduce((s, v) => s + v, 0), sq: k.data.reduce((s, v) => s + v * v, 0) });
  const cases = [
    ['diag1', [[2.5, 3.5], [15.5, 9.5]], 1, 16, 764.642834715695, 7228.722319000983, 3.5465041154643924, 9.74350262394888],
    ['diag3', [[2.5, 3.5], [15.5, 9.5]], 3, 16, 771.468989876892, 6765.7973240476995, 8.84037165937715, 9.709944817479808],
    ['diag5', [[3.5, 2.5], [18.5, 14.5]], 5, 21, 1005.2573204165975, 8617.091588508649, 8.954165519944464, 6.918182768557895],
    ['bent1', [[2.5, 3.5], [10.5, 3.5], [10.5, 11.5]], 1, 17, 802.6837062365645, 9383.402277787554, 3.5465041154643924, -1.9143200470438422],
  ];
  for (const [n, p, w, cols, sum, sq, first, last] of cases) {
    const k = kymograph(src, p, w), s = stat(k);
    check(`kymograph-maker: ${n} gives ${T} rows x ${cols} columns`, k.rows === T && k.cols === cols);
    check(`kymograph-maker: ${n} matches scipy map_coordinates (sum, sum of squares, first and last pixel)`, close(s.sum, sum, 1e-5) && close(s.sq, sq, 1e-5) && close(k.data[0], first, 1e-5) && close(k.data[k.data.length - 1], last, 1e-5));
  }
  check('kymograph-maker: path length of a bent path is the sum of its parts', pathLength([[0, 0], [3, 4], [3, 10]]) === 11);
  const sp = samplePath([[0.5, 0.5], [10.5, 0.5]]);
  check('kymograph-maker: a 10 px line has 11 samples one pixel apart', sp.length === 11 && sp[10].x === 10.5 && sp[3].x === 3.5);
  check('kymograph-maker: bilinear value halfway between pixel centres is the mean; outside is NaN', bilinear([0, 10, 20, 30], 2, 2, 1, 1) === 15 && Number.isNaN(bilinear([0, 10, 20, 30], 2, 2, 5, 1)));
  // A bright spot moving 2 px per frame along a line: its trace must be a straight line with slope 2 px/frame
  const mf = []; for (let t = 0; t < 8; t++) { const f = new Float32Array(40 * 5); f[2 * 40 + 4 + 2 * t] = 100; mf.push(f); }
  const mk = kymograph({ w: 40, h: 5, frames: mf }, [[0.5, 2.5], [39.5, 2.5]], 1);
  const pos = []; for (let t = 0; t < 8; t++) { let b = 0; for (let c = 0; c < mk.cols; c++) if (mk.data[t * mk.cols + c] > mk.data[t * mk.cols + b]) b = c; pos.push(b); }
  check('kymograph-maker: a spot moving 2 px per frame traces columns 4, 6, 8 ...', pos.join() === '4,6,8,10,12,14,16,18');
  const v = velocity(4, 0, 18, 7, 0.5, 2);
  check('kymograph-maker: speed = 14 px x 0.5 um / (7 frames x 2 s) = 0.5 um/s', v.dx === 7 && v.dt === 14 && v.v === 0.5);
  check('kymograph-maker: a line drawn straight across time has no finite speed; a vertical line has speed 0', velocity(3, 2, 9, 2, 1, 1).v === Infinity && velocity(5, 0, 5, 9, 1, 1).v === 0);
  check('kymograph-maker: a zero-length path gives an empty kymograph, no crash', kymograph(src, [[3, 3], [3, 3]], 1).cols === 0);
  const g = toGrey8({ cols: 2, rows: 1, data: Float32Array.of(10, 30) }, 10, 30);
  check('kymograph-maker: display range maps low to 0 and high to 255', g[0] === 0 && g[1] === 255);
};
