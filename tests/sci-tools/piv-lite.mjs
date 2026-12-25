// #961 PIV lite: correlation matches an independent NumPy FFT implementation window by window; known made-up shifts recovered.
import { synthPair, piv, medianTest, fieldAt, xcorr } from '../../src/lib/sci/phpiv.ts';
export default async (check, h) => {
  { const n = 8, a = new Float64Array(n * n), b = new Float64Array(n * n); a[2 * n + 3] = 1; b[4 * n + 6] = 1; const R = xcorr(a, b, n); let p = 0; for (let k = 1; k < n * n; k++) if (R[k] > R[p]) p = k;
    check('piv: cross-correlation peak of a single moved dot is at (+3, +2)', p === 2 * n + 3 && Math.abs(R[p] - 1) < 1e-12); }
  const { A, B } = synthPair(256, 192, 'shift', 3.3);
  const r1 = piv(A, B, 32, 16, 1);
  const want = [[16, 16, 3.013782, -1.62368], [48, 32, 3.087149, -1.603642], [176, 48, 3.281118, -1.606752], [176, 112, 3.228045, -1.634954], [176, 176, 3.339518, -1.60175]];
  check('piv: single-pass vectors equal NumPy FFT correlation with Gaussian sub-pixel fit (5 windows, 1e-5 px)', [0, 17, 40, 100, 160].every((k, i) => r1.vecs[k].x === want[i][0] && r1.vecs[k].y === want[i][1] && Math.abs(r1.vecs[k].u - want[i][2]) < 1e-5 && Math.abs(r1.vecs[k].v - want[i][3]) < 1e-5));
  check('piv: grid of 15 × 11 windows (32 px, 50 % overlap) on 256 × 192', r1.nx === 15 && r1.ny === 11 && r1.vecs.length === 165);
  const inner = (r) => r.vecs.filter((v) => v.x >= 32 && v.y >= 32 && v.x <= 224 && v.y <= 160);
  { const m = inner(piv(A, B, 32, 16, 2)), mu = m.reduce((a, v) => a + v.u, 0) / m.length, mv = m.reduce((a, v) => a + v.v, 0) / m.length;
    check(`piv: two passes recover a made-up shift of (3.3, −1.65) px within 0.05 px (${mu.toFixed(3)}, ${mv.toFixed(3)})`, Math.abs(mu - 3.3) < 0.05 && Math.abs(mv + 1.65) < 0.05); }
  for (const [f, mag, tol] of [['vortex', 2.5, 0.25], ['shear', 3.3, 0.15]]) {
    const p = synthPair(256, 192, f, mag), r = piv(p.A, p.B, 32, 16, 2); let e = 0; const m = inner(r); for (const v of m) { const [u, w] = fieldAt(f, v.x, v.y, 256, 192, mag); e += (v.u - u) ** 2 + (v.v - w) ** 2; }
    check(`piv: made-up ${f} recovered, rms error below ${tol} px`, Math.sqrt(e / m.length) < tol);
  }
  { const p = synthPair(256, 192, 'shift', 3.3), r = piv(p.A, p.B, 32, 16, 2); r.vecs[60].u = 12; r.vecs[60].v = -9; const c = medianTest(r.vecs, r.nx, r.ny);
    check('piv: median test catches a planted outlier and replaces it', c >= 1 && !r.vecs[60].valid && r.vecs[60].replaced && Math.abs(r.vecs[60].u - 3.3) < 0.3); }
  let t = ''; try { piv({ w: 10, h: 10, d: new Float32Array(100) }, { w: 12, h: 10, d: new Float32Array(120) }, 8, 4); } catch (e) { t = e.message; }
  check('piv: images of different sizes are refused', t.includes('same size'));

  // --- Pinned by the article "Sub-pixel PIV vectors read 3 to 21 per cent low, by particle image size"
  // (src/blog/discoveries/piv-sub-pixel-vectors-read-three-to-twenty-one-per-cent-low.md), each to an exact identity.
  // 1. The FFT correlation is circular, so a shift beyond half the window folds: a dot moved by exactly D px in an
  //    N px window reports D - N. With D = 20 and N = 32 that is exactly -12, and the peak height is exactly 1.
  { const N = 32, D = 20, a = new Float64Array(N * N), b = new Float64Array(N * N);
    a[5 * N + 3] = 1; b[5 * N + 3 + D] = 1;
    const R = xcorr(a, b, N); let p = 0; for (let k = 1; k < N * N; k++) if (R[k] > R[p]) p = k;
    const px = p % N, folded = px > N / 2 ? px - N : px;
    check(`piv: a ${D} px shift in a ${N} px window folds to exactly ${D} - ${N} = ${D - N} px`, px === D && folded === D - N && (p / N | 0) === 0);
    h.near('piv: the folded correlation peak still has height 1', R[p], 1, 1e-12); }
  // 2. The second pass offsets frame B by the ROUNDED first estimate, so below half a pixel it offsets by zero and
  //    one pass and two passes must agree bit for bit. Nothing can repair the sub-pixel gain down there.
  { const p = synthPair(320, 256, 'shift', 0.26, 0.02, 2.5, 7);
    const one = piv(p.A, p.B, 32, 24, 1), two = piv(p.A, p.B, 32, 24, 2);
    let worst = 0;
    for (let k = 0; k < one.vecs.length; k++) worst = Math.max(worst, Math.abs(one.vecs[k].u - two.vecs[k].u), Math.abs(one.vecs[k].v - two.vecs[k].v));
    check('piv: below half a pixel the window-shifted second pass is identical to the first', one.vecs.length === two.vecs.length && worst === 0); }
  // 3. The vector grid is pure arithmetic: floor((W - n)/step) + 1 by floor((H - n)/step) + 1. Checked at the
  //    32 px / 25 % overlap setting of the paper (step 24) on the tool's own 320 x 240 example frame.
  { const p = synthPair(320, 240, 'shift', 2.587, 0.02, 2.5, 7), r = piv(p.A, p.B, 32, 24, 1);
    const nx = Math.floor((320 - 32) / 24) + 1, ny = Math.floor((240 - 32) / 24) + 1;
    check(`piv: 32 px windows every 24 px on 320 x 240 give ${nx} x ${ny} = ${nx * ny} vectors`, r.nx === nx && r.ny === ny && r.vecs.length === nx * ny && nx === 13 && ny === 9); }
};
