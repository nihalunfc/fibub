// Figures for src/blog/discoveries/fuzzy-dark-matter-granules-gravitational-lens-hs-0810-2554-image-positions-checked.md,
// made with the maths of the Gravitational lensing tool (src/lib/sci/gravitational-lensing.ts).
// Run: node scripts/blog-figures/fuzzy-dark-matter-granules-gravitational-lens-hs-0810-2554-image-positions-checked.mjs
// (about 100 seconds on 4 cores: it starts one copy of itself per granule size and random seed)
import fs from 'node:fs';
import os from 'node:os';
import { execFile } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import * as L from '../../src/lib/sci/gravitational-lensing.ts';
import { fft2 } from '../../src/lib/sci/latticefft.ts';
import { chart, figure, inject } from './svg.mjs';

const ME = fileURLToPath(import.meta.url);
const ART = new URL('../../src/blog/discoveries/fuzzy-dark-matter-granules-gravitational-lens-hs-0810-2554-image-positions-checked.md', import.meta.url);
// Redshifts and dark matter mass: Zhou et al. (2026). Radio image offsets from A1 (mas east, mas north, errors): Hartley et al. (2019), as listed by Miller and Williams.
const D = L.distances(0.89, 1.51, { H0: 67.4, Om: 0.315 }), KPC = D.Dl * 1000 * L.ARCSEC; // kpc per arcsec at the lens
const RAW = [[[0, 0, 1.4, 1], [87.5, -161.8, 1.2, 0.8], [840.5, -176.3, 1.6, 1.2], [585.1, 579.9, 1.3, 1.3]], [[25.8, -47.2, 1.2, 1.5], [203.4, -253.4, 1, 1], [717.9, -300.1, 1.5, 0.9], [640.6, 552.2, 4.1, 2.1]]];
const OBS = RAW.map((g) => g.map((r) => r.map((v) => v / 1000)));

// ---- one smooth galaxy fitted to all eight images (true image positions, Nelder-Mead)
function nelder(f, x0, st, it) {
  const n = x0.length; let S = [x0, ...x0.map((_, i) => x0.map((v, j) => v + (i === j ? st[j] : 0)))].map((x) => ({ x, f: f(x) }));
  for (let k = 0; k < it; k++) {
    S.sort((a, b) => a.f - b.f); if (S[n].f - S[0].f < 1e-7 * S[0].f + 1e-10) break;
    const c = x0.map((_, j) => S.slice(0, n).reduce((a, s) => a + s.x[j], 0) / n), P = (t) => { const x = c.map((v, j) => v + t * (S[n].x[j] - v)); return { x, f: f(x) }; };
    const r = P(-1);
    if (r.f < S[0].f) { const e = P(-2); S[n] = e.f < r.f ? e : r; } else if (r.f < S[n - 1].f) S[n] = r;
    else { const q = P(r.f < S[n].f ? -0.5 : 0.5); if (q.f < Math.min(r.f, S[n].f)) S[n] = q; else S = S.map((s, i) => { if (!i) return s; const x = s.x.map((v, j) => (v + S[0].x[j]) / 2); return { x, f: f(x) }; }); }
  }
  return S.sort((a, b) => a.f - b.f)[0];
}
// p = [thetaE, e cos, e sin, shear cos, shear sin, lens x, lens y, source 1 x, y, source 2 x, y]
const lens = (p) => L.lensFromState({ theta: p[0], q: Math.max(0.2, 1 - Math.hypot(p[1], p[2])), phi: (Math.atan2(p[2], p[1]) * 90) / Math.PI, slope: 2, gamma: Math.hypot(p[3], p[4]), phig: (Math.atan2(p[4], p[3]) * 90) / Math.PI, bx: 0, by: 0, xl: p[5], yl: p[6] });
const predict = (p) => { const ls = lens(p); return OBS.map((g, j) => g.map((o) => L.imageNear(ls, p[7 + 2 * j], p[8 + 2 * j], o[0], o[1]))); };
const twins = (g) => g.some((a, i) => !a || g.some((b, k) => k < i && b && Math.hypot(a[0] - b[0], a[1] - b[1]) < 0.01));
function chi2(p) { if (Math.hypot(p[1], p[2]) > 0.7 || Math.hypot(p[3], p[4]) > 0.4) return 1e9; let c = 0; predict(p).forEach((g, j) => { if (twins(g)) { c += 1e4; } g.forEach((m, i) => { const o = OBS[j][i]; c += m ? ((m[0] - o[0]) / o[2]) ** 2 + ((m[1] - o[1]) / o[3]) ** 2 : 1e4; }); }); return c; }
function smoothFit(shear) {
  const T = (66.8 * Math.PI) / 90; let best = null;
  for (const e of [0.1, 0.25]) for (const ang of shear ? [0, 1.5, 3, 4.5] : [0]) {
    const g = shear ? 0.02 : 0, base = [0.4754, e * Math.cos(T), e * Math.sin(T), g * Math.cos(ang), g * Math.sin(ang), 0.474, 0.135], ls = lens(base);
    const src = OBS.flatMap((G) => { const b = G.map((o) => L.beta(ls, o[0], o[1])); return [b.reduce((a, v) => a + v[0], 0) / 4, b.reduce((a, v) => a + v[1], 0) / 4]; });
    const p0 = [...base, ...src], free = p0.map((_, i) => i).filter((i) => shear || (i !== 3 && i !== 4)), step = [0.01, 0.05, 0.05, 0.03, 0.03, 0.01, 0.01, 0.01, 0.01, 0.01, 0.01];
    const full = (x) => { const p = [...p0]; free.forEach((k, i) => { p[k] = x[i]; }); return p; };
    let s = { x: free.map((i) => p0[i]) }; for (let r = 0; r < 5; r++) s = nelder((x) => chi2(full(x)), s.x, free.map((i) => step[i] / (1 + r)), 3000);
    if (!best || s.f < best.chi2) best = { p: full(s.x), chi2: s.f, dof: 16 - free.length };
  }
  const P = predict(best.p); best.off = P.map((g, j) => g.map((m, i) => 1000 * Math.hypot(m[0] - OBS[j][i][0], m[1] - OBS[j][i][1]))); best.P = P;
  best.rms = Math.sqrt(best.off.flat().reduce((a, v) => a + v * v, 0) / 8); return best;
}

// ---- granules: a random field with the wave length lam (kpc) as its correlation length along the line of sight
// contrast(R) = sqrt(lam / (2 pi R)), which is the paper's variance formula worked out for an isothermal halo
const contrast = (lam, R) => Math.sqrt(lam / (2 * Math.PI * Math.max(R, lam / (2 * Math.PI))));
const N = process.argv[2] === 'sim' && +process.argv[3] < 1 ? 1024 : 512, BOX = 20.48, PX = BOX / N, kk = (i) => (2 * Math.PI * (i < N / 2 ? i : i - N)) / BOX;
function rngFrom(seed) { let s = seed; const u = () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; return () => Math.sqrt(-2 * Math.log(1 - u())) * Math.cos(2 * Math.PI * u()); }
/** Deflection (kpc) on the grid from one random pattern of granules. */
function granules(lam, tE, gauss) {
  const re = new Float64Array(N * N), im = new Float64Array(N * N), s = lam / Math.sqrt(2 * Math.PI); let v = 0;
  for (let i = 0; i < N * N; i++) re[i] = gauss();
  fft2(re, im, N);
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, w = Math.exp((-(kk(x) ** 2 + kk(y) ** 2) * s * s) / 4); re[i] *= w; im[i] *= w; v += w * w; }
  fft2(re, im, N, true);
  const nz = 1 / Math.sqrt(v / (N * N));
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, R = Math.max(Math.hypot(x - N / 2, y - N / 2) * PX, lam / (2 * Math.PI)); re[i] *= nz * ((tE * KPC) / (2 * R)) * contrast(lam, R); im[i] = 0; }
  fft2(re, im, N);
  const A = new Float64Array(N * N), B = new Float64Array(N * N); // alpha = grad psi with laplacian psi = 2 kappa; x part in A, y part in B
  for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) { const i = y * N + x, a = x === N / 2 ? 0 : kk(x), b = y === N / 2 ? 0 : kk(y), k2 = a * a + b * b; if (!k2) continue; const f = -2 / k2; A[i] = -f * a * im[i] - f * b * re[i]; B[i] = f * a * re[i] - f * b * im[i]; }
  fft2(A, B, N, true); return [A, B];
}
function runSim(lam, count, seed, p) {
  const c = [p[5], p[6]], ls = lens([...p.slice(0, 5), 0, 0]), ob = OBS.map((g) => g.map((o) => [o[0] - c[0], o[1] - c[1]])), gauss = rngFrom(seed);
  const samp = (F, x, y) => { const X = (x * KPC) / PX + N / 2, Y = (y * KPC) / PX + N / 2, i = Math.floor(X), j = Math.floor(Y), a = X - i, b = Y - j; const f = (G) => (G[j * N + i] * (1 - a) + G[j * N + i + 1] * a) * (1 - b) + (G[(j + 1) * N + i] * (1 - a) + G[(j + 1) * N + i + 1] * a) * b; return [f(F[0]) / KPC, f(F[1]) / KPC]; };
  // the lens equation on the grid nodes inside 1.15 arcsec; images are found by asking which small triangles of sky trace back onto the source
  const M = Math.floor((1.15 * KPC) / PX), W = 2 * M + 1, node = (i) => (i - M) * PX / KPC, bx0 = new Float64Array(W * W), by0 = new Float64Array(W * W), bx = new Float64Array(W * W), by = new Float64Array(W * W);
  for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const q = L.beta(ls, node(i) + 1e-9, node(j) + 1e-9); bx0[j * W + i] = q[0]; by0[j * W + i] = q[1]; }
  const load = (F) => { for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) { const k = j * W + i, f = (j - M + N / 2) * N + i - M + N / 2; bx[k] = bx0[k] - (F ? F[0][f] / KPC : 0); by[k] = by0[k] - (F ? F[1][f] / KPC : 0); } };
  let near = []; // grid squares that trace back to within 40 mas of (cx, cy)
  const shortlist = (cx, cy, r = 0.04) => { near = []; for (let j = 0; j < W - 1; j++) for (let i = 0; i < W - 1; i++) { const a = j * W + i, b = a + 1, c = a + W, d = c + 1; if (Math.min(bx[a], bx[b], bx[c], bx[d]) < cx + r && Math.max(bx[a], bx[b], bx[c], bx[d]) > cx - r && Math.min(by[a], by[b], by[c], by[d]) < cy + r && Math.max(by[a], by[b], by[c], by[d]) > cy - r) near.push(a); } };
  const images = (sx, sy) => {
    const out = [];
    const tri = (a, b, c, i, j, up) => { // barycentric coordinates of the source in the traced triangle
      const x1 = bx[a] - sx, y1 = by[a] - sy, x2 = bx[b] - sx, y2 = by[b] - sy, x3 = bx[c] - sx, y3 = by[c] - sy, d = (x2 - x1) * (y3 - y1) - (x3 - x1) * (y2 - y1), u = (x2 * y3 - x3 * y2) / d, v = (x3 * y1 - x1 * y3) / d, w = 1 - u - v;
      if (u >= 0 && v >= 0 && w >= 0) out.push(up ? [node(i + 1 - v), node(j + 1 - w)] : [node(i + v), node(j + w)]);
    };
    for (const a of near) {
      const i = a % W, j = (a - i) / W, b = a + 1, c = a + W, d = c + 1;
      if (Math.min(bx[a], bx[b], bx[c], bx[d]) > sx || Math.max(bx[a], bx[b], bx[c], bx[d]) < sx || Math.min(by[a], by[b], by[c], by[d]) > sy || Math.max(by[a], by[b], by[c], by[d]) < sy) continue;
      tri(a, b, c, i, j, false); tri(d, c, b, i, j, true);
    }
    return out.filter((p) => Math.hypot(p[0], p[1]) > 0.1); // the singular centre of the smooth lens makes no real image
  };
  // misfit after the best shift and rotation (no scaling), in mas: the paper's position anomaly
  const misfit = (P, Q) => { const m = (Z) => [Z.reduce((a, z) => a + z[0], 0) / 4, Z.reduce((a, z) => a + z[1], 0) / 4], a = m(P), b = m(Q); let C = 0, S = 0; P.forEach((z, i) => { const x = z[0] - a[0], y = z[1] - a[1], X = Q[i][0] - b[0], Y = Q[i][1] - b[1]; C += x * X + y * Y; S += x * Y - y * X; }); const t = Math.atan2(S, C); let e = 0; P.forEach((z, i) => { const x = z[0] - a[0], y = z[1] - a[1]; e += (x * Math.cos(t) - y * Math.sin(t) - Q[i][0] + b[0]) ** 2 + (x * Math.sin(t) + y * Math.cos(t) - Q[i][1] + b[1]) ** 2; }); return 1000 * Math.sqrt(e / 4); };
  // misfit of the best four images for a source place; 999 if there are fewer than four
  const score = (j) => (b) => { const im = images(b[0], b[1]), n = im.length; if (n < 4 || n > 9) return 999; let best = 999; const pick = [], go = (k) => { if (k === 4) { best = Math.min(best, misfit(pick.map((i) => im[i]), ob[j])); return; } for (let i = 0; i < n; i++) if (!pick.includes(i)) { pick[k] = i; go(k + 1); pick.length = k; } }; go(0); return best; };
  // refit the source: start where the four observed images trace back to on average, try 225 places 2.5 mas apart, then search locally from the best three
  const best = (F, j) => { load(F); const f = score(j), at = (o) => { const i = Math.round((o[0] * KPC) / PX) + M, k = Math.round((o[1] * KPC) / PX) + M; return [bx[k * W + i], by[k * W + i]]; }, t = ob[j].map(at), c = [0, 1].map((k) => t.reduce((a, v) => a + v[k], 0) / 4), tried = []; shortlist(c[0], c[1]); for (let i = -7; i <= 7; i++) for (let k = -7; k <= 7; k++) { const d = [c[0] + 0.0025 * i, c[1] + 0.0025 * k]; tried.push({ d, w: f(d) }); } tried.sort((a, b) => a.w - b.w); return tried[0].w > 900 ? 999 : Math.min(...tried.slice(0, 3).map((q) => nelder(f, q.d, [0.002, 0.002], 40).f)); };
  const out = { base: [best(null, 0), best(null, 1)], mis: [], push: [] };
  for (let r = 0; r < count; r++) {
    const F = granules(lam, p[0], gauss), d = ob.flat().map((o) => samp(F, ...o)), m = [0, 1].map((k) => d.reduce((a, v) => a + v[k], 0) / 8);
    // the average push cannot be seen (it only moves the unknown source), so it is taken out
    for (let i = 0; i < N * N; i++) { F[0][i] -= m[0] * KPC; F[1][i] -= m[1] * KPC; }
    out.push.push(1000 * Math.sqrt(d.reduce((a, v) => a + (v[0] - m[0]) ** 2 + (v[1] - m[1]) ** 2, 0) / 8)); out.mis.push([best(F, 0), best(F, 1)]);
  }
  return out;
}

if (process.argv[2] === 'sim') console.log(JSON.stringify(runSim(+process.argv[3], +process.argv[4], +process.argv[5], JSON.parse(process.argv[6]))));
else {
  const lamEq = (m, M) => 0.15 * (1e-22 / m) * (M / 1e12) ** (-1 / 3), lams = [0.12, lamEq(1e-22, 4e11), lamEq(1e-23, 4e11)];
  const sie = smoothFit(false), shear = smoothFit(true), tE = sie.p[0], RE = tE * KPC;
  let sv = 200; for (let i = 0; i < 60; i++) sv *= Math.sqrt(tE / L.einsteinSIS(sv, D));
  const hbarOverMc = 1.973269804e-7 / 1e-22 / (L.MPC / 1e6); // pc, for 1e-22 eV
  const one = [0, 1].map((j) => L.fitLensToImages(OBS[j].map((o) => ({ x: o[0], y: o[1] })), { free: ['theta', 'q', 'phi', 'gamma', 'phig', 'bx', 'by'], start: { xl: 0.474, yl: 0.135 } }));
  const jobs = lams.flatMap((lam) => [1, 2, 3, 4].map((seed) => ({ lam, seed }))), queue = [...jobs];
  await Promise.all(Array.from({ length: Math.min(os.cpus().length, 12) }, async () => { for (let j = queue.shift(); j; j = queue.shift()) j.out = await new Promise((ok, no) => execFile(process.execPath, ['--no-warnings', ME, 'sim', j.lam, 25, j.seed, JSON.stringify(sie.p)], { maxBuffer: 1e8 }, (e, so) => (e ? no(e) : ok(JSON.parse(so))))); }));
  const quant = (a, f) => [...a].sort((x, y) => x - y)[Math.floor(f * a.length)];
  const res = lams.map((lam) => { const o = jobs.filter((j) => j.lam === lam).map((j) => j.out), mis = o.flatMap((x) => x.mis), push = o.flatMap((x) => x.push), b = o[0].base; return { lam, n: mis.length, contrast: contrast(lam, RE), push: [0.16, 0.5, 0.84].map((f) => quant(push, f)), base: b, median: [0, 1].map((k) => quant(mis.map((m) => m[k]), 0.5)), quarter: [0, 1].map((k) => quant(mis.map((m) => m[k]), 0.25)), least: [0, 1].map((k) => Math.min(...mis.map((m) => m[k]))), lost: [0, 1].map((k) => mis.filter((m) => m[k] > 900).length / mis.length), better: [0, 1].map((k) => mis.filter((m) => m[k] < b[k]).length / mis.length), both: mis.filter((m) => m[0] < b[0] && m[1] < b[1]).length, mis }; });
  console.log(JSON.stringify({ D, KPC, RE, mass: L.massInEinstein(tE, D), sv, lams, hOverMv: (2 * Math.PI * hbarOverMc * L.C_KMS) / sv, coherence: (Math.sqrt(Math.PI) * hbarOverMc * L.C_KMS) / sv, blobs: 30 / lams[1], blobContrast: 1 / Math.sqrt(30 / lams[1]), grid: 40 / 512 / 1.89,
    sie: { p: sie.p, chi2: sie.chi2, dof: sie.dof, off: sie.off, rms: sie.rms }, shear: { p: shear.p, chi2: shear.chi2, dof: shear.dof, rms: shear.rms }, one: one.map((f) => ({ ...f.state, chi2: f.chi2, dof: f.dof, rms: f.rms * 1000 })), res: res.map(({ mis, ...r }) => r) }, (_, v) => (typeof v === 'number' ? +v.toPrecision(5) : v), 1));

  const mas = (g, k) => g.map((o) => +(o[k] * 1000).toFixed(1));
  const fig1 = chart({ title: 'Eight radio images and one smooth galaxy', xLabel: 'East of image A1 (milliarcseconds)', yLabel: 'North (mas)', height: 420, width: 560, xDomain: [-100, 1000], yDomain: [-420, 700], xTicks: [0, 200, 400, 600, 800],
    series: [{ name: 'radio spot 1', kind: 'dots', size: 5, x: mas(OBS[0], 0), y: mas(OBS[0], 1) }, { name: 'radio spot 2', kind: 'dots', size: 5, x: mas(OBS[1], 0), y: mas(OBS[1], 1) }, { name: 'smooth model', kind: 'dots', size: 2.4, colour: 'var(--ink)', x: sie.P.flatMap((g) => mas(g, 0)), y: sie.P.flatMap((g) => mas(g, 1)) }],
    desc: 'Four pairs of radio images around a lens galaxy. The images of the smooth model fall within about 20 milliarcseconds of the observed ones, but not on them.' });
  const grid = Array.from({ length: 41 }, (_, i) => i * 1.5), cdf = (r) => grid.map((g) => +((100 * r.mis.filter((m) => m[0] <= g).length) / r.mis.length).toFixed(1));
  const fig2 = chart({ title: 'How well a random granule pattern fits', xLabel: 'Misfit of radio spot 1 (milliarcseconds)', yLabel: 'Patterns this good or better (%)', height: 320, xDomain: [0, 60], yDomain: [0, 100],
    series: res.map((r, i) => ({ name: ['120 pc', '204 pc', '2,036 pc'][i], x: grid, y: cdf(r), dash: i === 2 ? '6 4' : undefined })), vlines: [{ x: +res[0].base[0].toFixed(2), text: 'no granules', dy: 175 }],
    desc: 'Cumulative share of random granule patterns against how badly they miss the four observed images of radio spot 1. About six in ten patterns with granules of 120 or 204 parsecs beat the smooth model. With 2,036 parsec granules 4 per cent do.' });
  if (fs.existsSync(ART)) {
    let md = fs.readFileSync(ART, 'utf8');
    md = inject(md, 'images', figure(fig1, 'Figure 1. The eight radio images of HS 0810+2554 (large dots, positions measured by Hartley et al. 2019) and the images made by our best single smooth galaxy (small dots).'));
    md = inject(md, 'patterns', figure(fig2, 'Figure 2. Our simulation: 100 random patterns for each granule size, added to the smooth galaxy of Figure 1. The source position is refitted each time. The curve for the largest granules carries on beyond the right edge: half of those patterns miss by more than 58 mas.'));
    fs.writeFileSync(ART, md); console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
  }
}
