// Object eraser: classic exemplar ("PatchMatch") inpainting. No AI. Plain TypeScript, no DOM, so Node can check it.
// The hole is filled coarse to fine: at each size every hole pixel is given the average of the overlapping patches
// copied from the nearest-looking patch that lies completely outside the hole (Barnes et al. 2009 PatchMatch for
// the search, Wexler et al. 2007 for the voting).

export type Image = { data: Uint8ClampedArray; w: number; h: number };
export type Opts = { patch?: number; iterations?: number; seed?: number; onProgress?: (p: number) => void; cancelled?: () => boolean };

/** Small seeded random generator so a run can be repeated exactly. */
export const rng = (seed: number) => { let s = (seed >>> 0) || 1; return () => { s ^= s << 13; s >>>= 0; s ^= s >>> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; }; };

/** Tight box round the painted pixels (mask value 1), or null when nothing is painted. */
export function maskBox(mask: Uint8Array, w: number, h: number) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  return x1 < 0 ? null : { x: x0, y: y0, w: x1 - x0 + 1, h: y1 - y0 + 1 };
}

/** Grow the painted area by r pixels (a soft brush edge or a shadow next to the object should be filled too). */
export function growMask(mask: Uint8Array, w: number, h: number, r: number): Uint8Array {
  if (r <= 0) return mask.slice();
  let cur = mask;
  for (let pass = 0; pass < r; pass++) {
    const nx = cur.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      if (cur[y * w + x]) continue;
      if ((x > 0 && cur[y * w + x - 1]) || (x < w - 1 && cur[y * w + x + 1]) || (y > 0 && cur[(y - 1) * w + x]) || (y < h - 1 && cur[(y + 1) * w + x])) nx[y * w + x] = 1;
    }
    cur = nx;
  }
  return cur;
}

function down(img: Float32Array, mask: Uint8Array, w: number, h: number) {
  const nw = Math.max(1, w >> 1), nh = Math.max(1, h >> 1);
  const o = new Float32Array(nw * nh * 3), m = new Uint8Array(nw * nh);
  for (let y = 0; y < nh; y++) for (let x = 0; x < nw; x++) {
    let r = 0, g = 0, b = 0, n = 0, hole = 0;
    for (let dy = 0; dy < 2; dy++) for (let dx = 0; dx < 2; dx++) {
      const sx = Math.min(w - 1, x * 2 + dx), sy = Math.min(h - 1, y * 2 + dy), i = sy * w + sx;
      if (mask[i]) { hole = 1; continue; }
      r += img[i * 3]; g += img[i * 3 + 1]; b += img[i * 3 + 2]; n++;
    }
    const k = y * nw + x; m[k] = hole;
    if (n) { o[k * 3] = r / n; o[k * 3 + 1] = g / n; o[k * 3 + 2] = b / n; }
  }
  return { img: o, mask: m, w: nw, h: nh };
}

/** Fill the hole from its edge inwards by repeated averaging of filled neighbours (start of the coarsest level). */
function peel(img: Float32Array, mask: Uint8Array, w: number, h: number) {
  const known = new Uint8Array(w * h); for (let i = 0; i < w * h; i++) known[i] = mask[i] ? 0 : 1;
  let left = 0; for (let i = 0; i < w * h; i++) if (!known[i]) left++;
  if (left === w * h) { for (let i = 0; i < w * h * 3; i++) img[i] = 128; return; }
  while (left > 0) {
    const add: number[] = [];
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x; if (known[i]) continue;
      let r = 0, g = 0, b = 0, n = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy; if (xx < 0 || yy < 0 || xx >= w || yy >= h) continue;
        const j = yy * w + xx; if (known[j]) { r += img[j * 3]; g += img[j * 3 + 1]; b += img[j * 3 + 2]; n++; }
      }
      if (n) { img[i * 3] = r / n; img[i * 3 + 1] = g / n; img[i * 3 + 2] = b / n; add.push(i); }
    }
    for (const i of add) { known[i] = 1; left--; }
    if (!add.length) break;
  }
}

function up(prev: Float32Array, pw: number, ph: number, w: number, h: number, base: Float32Array, mask: Uint8Array) {
  const o = base.slice();
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const i = y * w + x; if (!mask[i]) continue;
    const fx = Math.min(pw - 1, Math.max(0, (x + 0.5) / 2 - 0.5)), fy = Math.min(ph - 1, Math.max(0, (y + 0.5) / 2 - 0.5));
    const x0 = Math.floor(fx), y0 = Math.floor(fy), x1 = Math.min(pw - 1, x0 + 1), y1 = Math.min(ph - 1, y0 + 1), ax = fx - x0, ay = fy - y0;
    for (let c = 0; c < 3; c++) {
      const a = prev[(y0 * pw + x0) * 3 + c], b = prev[(y0 * pw + x1) * 3 + c], d = prev[(y1 * pw + x0) * 3 + c], e = prev[(y1 * pw + x1) * 3 + c];
      o[i * 3 + c] = (a * (1 - ax) + b * ax) * (1 - ay) + (d * (1 - ax) + e * ax) * ay;
    }
  }
  return o;
}

/** One level: PatchMatch search then voting, `iters` times. */
function refine(img: Float32Array, mask: Uint8Array, w: number, h: number, P: number, iters: number, rand: () => number, cancelled?: () => boolean) {
  const r = P >> 1, n = w * h;
  // a source patch is usable when its whole square is inside the picture and outside the hole
  const valid = new Uint8Array(n), list: number[] = [];
  const integral = new Int32Array((w + 1) * (h + 1));
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) integral[(y + 1) * (w + 1) + x + 1] = mask[y * w + x] + integral[y * (w + 1) + x + 1] + integral[(y + 1) * (w + 1) + x] - integral[y * (w + 1) + x];
  for (let y = r; y < h - r; y++) for (let x = r; x < w - r; x++) {
    const a = integral[(y + r + 1) * (w + 1) + x + r + 1] - integral[(y - r) * (w + 1) + x + r + 1] - integral[(y + r + 1) * (w + 1) + x - r] + integral[(y - r) * (w + 1) + x - r];
    if (!a) { valid[y * w + x] = 1; list.push(y * w + x); }
  }
  if (!list.length) return;
  const targets: number[] = [];
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (mask[y * w + x]) targets.push(y * w + x);
  const nnf = new Int32Array(n).fill(-1), cost = new Float64Array(n).fill(Infinity);
  const dist = (t: number, s: number, best: number) => {
    const tx = t % w, ty = (t / w) | 0, sx = s % w, sy = (s / w) | 0;
    let d = 0;
    for (let dy = -r; dy <= r; dy++) {
      const tyy = Math.min(h - 1, Math.max(0, ty + dy)), syy = sy + dy;
      for (let dx = -r; dx <= r; dx++) {
        const a = (tyy * w + Math.min(w - 1, Math.max(0, tx + dx))) * 3, b = (syy * w + sx + dx) * 3;
        const e0 = img[a] - img[b], e1 = img[a + 1] - img[b + 1], e2 = img[a + 2] - img[b + 2];
        d += e0 * e0 + e1 * e1 + e2 * e2;
      }
      if (d >= best) return d;
    }
    return d;
  };
  for (const t of targets) { const s = list[(rand() * list.length) | 0]; nnf[t] = s; cost[t] = dist(t, s, Infinity); }
  const maxR = Math.max(w, h);
  for (let it = 0; it < iters; it++) {
    if (cancelled?.()) throw new Error('cancelled');
    const fwd = it % 2 === 0, step = fwd ? 1 : -1;
    for (let k = 0; k < targets.length; k++) {
      const t = targets[fwd ? k : targets.length - 1 - k], tx = t % w, ty = (t / w) | 0;
      let best = cost[t], bs = nnf[t];
      const tryS = (s: number) => { if (s < 0 || s >= n || !valid[s]) return; const d = dist(t, s, best); if (d < best) { best = d; bs = s; } };
      // propagate from the neighbours already visited: their match shifted by one pixel
      for (const [ox, oy] of [[-step, 0], [0, -step]]) {
        const nx = tx + ox, ny = ty + oy; if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const nt = ny * w + nx; if (!mask[nt] || nnf[nt] < 0) continue;
        const sx = (nnf[nt] % w) - ox, sy = ((nnf[nt] / w) | 0) - oy;
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) tryS(sy * w + sx);
      }
      // random search round the best match, window halving each time
      const bx = bs % w, by = (bs / w) | 0;
      for (let rad = maxR; rad >= 1; rad >>= 1) {
        const sx = Math.round(bx + (rand() * 2 - 1) * rad), sy = Math.round(by + (rand() * 2 - 1) * rad);
        if (sx >= 0 && sx < w && sy >= 0 && sy < h) tryS(sy * w + sx);
      }
      nnf[t] = bs; cost[t] = best;
    }
    // vote: each hole pixel becomes the average of the colours the surrounding patches propose for it
    const acc = new Float32Array(n * 3), wt = new Float32Array(n);
    for (const t of targets) {
      const tx = t % w, ty = (t / w) | 0, s = nnf[t], sx = s % w, sy = (s / w) | 0;
      const wgt = 1 / (1 + cost[t] / (P * P * 3 * 100));
      for (let dy = -r; dy <= r; dy++) for (let dx = -r; dx <= r; dx++) {
        const px = tx + dx, py = ty + dy; if (px < 0 || py < 0 || px >= w || py >= h) continue;
        const p = py * w + px; if (!mask[p]) continue;
        const q = ((sy + dy) * w + sx + dx) * 3;
        acc[p * 3] += img[q] * wgt; acc[p * 3 + 1] += img[q + 1] * wgt; acc[p * 3 + 2] += img[q + 2] * wgt; wt[p] += wgt;
      }
    }
    for (const t of targets) if (wt[t] > 0) { img[t * 3] = acc[t * 3] / wt[t]; img[t * 3 + 1] = acc[t * 3 + 1] / wt[t]; img[t * 3 + 2] = acc[t * 3 + 2] / wt[t]; }
  }
}

/** Fill the painted (mask = 1) pixels of an RGBA picture from what is around them. Alpha is kept as it was. */
export function inpaint(src: Image, mask: Uint8Array, o: Opts = {}): Image {
  const { w, h } = src, P = o.patch ?? 7, rand = rng(o.seed ?? 12345);
  const out = new Uint8ClampedArray(src.data);
  const box = maskBox(mask, w, h); if (!box) return { data: out, w, h };
  // work on the painted area plus a margin of surroundings, so a small fix on a big photo is quick
  const margin = Math.max(24, Math.round(Math.max(box.w, box.h) * 0.9));
  const cx0 = Math.max(0, box.x - margin), cy0 = Math.max(0, box.y - margin), cx1 = Math.min(w, box.x + box.w + margin), cy1 = Math.min(h, box.y + box.h + margin);
  const cw = cx1 - cx0, ch = cy1 - cy0;
  const base = new Float32Array(cw * ch * 3), cm = new Uint8Array(cw * ch);
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const i = ((cy0 + y) * w + cx0 + x), k = y * cw + x;
    base[k * 3] = src.data[i * 4]; base[k * 3 + 1] = src.data[i * 4 + 1]; base[k * 3 + 2] = src.data[i * 4 + 2]; cm[k] = mask[i];
  }
  // pyramid: stop when the hole is only a few patches wide or the picture is tiny
  const levels = [{ img: base, mask: cm, w: cw, h: ch }];
  const minSide = P * 3;
  for (let L = 0; L < 6; L++) {
    const t = levels[levels.length - 1], bb = maskBox(t.mask, t.w, t.h);
    if (!bb || (bb.w <= P * 2 && bb.h <= P * 2) || Math.min(t.w, t.h) / 2 < minSide) break;
    levels.push(down(t.img, t.mask, t.w, t.h));
  }
  let cur: Float32Array | null = null;
  const total = levels.length;
  for (let L = total - 1; L >= 0; L--) {
    const lv = levels[L];
    let img: Float32Array;
    if (!cur) { img = lv.img.slice(); peel(img, lv.mask, lv.w, lv.h); }
    else img = up(cur, levels[L + 1].w, levels[L + 1].h, lv.w, lv.h, lv.img, lv.mask);
    refine(img, lv.mask, lv.w, lv.h, P, o.iterations ?? (L === 0 ? 4 : 6), rand, o.cancelled);
    cur = img; o.onProgress?.((total - L) / total);
  }
  const fin = cur!;
  for (let y = 0; y < ch; y++) for (let x = 0; x < cw; x++) {
    const k = y * cw + x; if (!cm[k]) continue;
    const i = ((cy0 + y) * w + cx0 + x) * 4;
    out[i] = fin[k * 3]; out[i + 1] = fin[k * 3 + 1]; out[i + 2] = fin[k * 3 + 2];
  }
  return { data: out, w, h };
}
