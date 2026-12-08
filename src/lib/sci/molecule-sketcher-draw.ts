// Drawing a sketched molecule through the shared Painter (canvas on the page, SVG for export).
import type { Painter } from './plot.ts';
import { environment, rings, bounds, isRgroup, type Mol } from './molecule-sketcher.ts';

export type View = { s: number; ox: number; oy: number };
export type Pal = { bg: string; ink: string; muted: string; accent: string; bad: string; red: boolean };
export type DrawOpts = { sel?: Set<number>; hoverAtom?: number; hoverBond?: number; colour?: boolean; selBonds?: Set<number>; ghost?: { x0: number; y0: number; x1: number; y1: number; order?: number; stereo?: number; newAtom?: boolean; el?: string } | null; ringGhost?: { x: number; y: number }[] | null };

export const toScreen = (v: View, x: number, y: number): [number, number] => [x * v.s + v.ox, y * v.s + v.oy];
export const toWorld = (v: View, px: number, py: number): [number, number] => [(px - v.ox) / v.s, (py - v.oy) / v.s];

const LIGHT_C: Record<string, string> = { O: '#c4281c', N: '#2a4fd6', S: '#8a6d00', P: '#c46200', F: '#12803a', Cl: '#12803a', Br: '#8a3a1a', I: '#6a2a9a', B: '#a0522d', Si: '#6a6a6a', Se: '#a05a00' };
const DARK_C: Record<string, string> = { O: '#ff7a6e', N: '#8aa4ff', S: '#e0c24a', P: '#ffa04d', F: '#6fdc94', Cl: '#6fdc94', Br: '#d99a76', I: '#c79bf0', B: '#e0a17a', Si: '#b0b0b0', Se: '#e0a050' };
const isDark = (hex: string) => { const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return false; const n = parseInt(m[1], 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) < 110; };
export const alpha = (hex: string, a: number) => { const m = /^#([0-9a-f]{6})$/i.exec(hex); if (!m) return hex; const n = parseInt(m[1], 16); return `rgba(${n >> 16},${(n >> 8) & 255},${n & 255},${a})`; };

type Lab = { text: string; x0: number; x1: number; hh: number };

export function drawMol(P: Painter, m: Mol, v: View, pal: Pal, o: DrawOpts = {}) {
  const env = environment(m), s = v.s, fs = Math.max(11, Math.min(22, s * 0.4)), lw = Math.max(1.4, s * 0.045), gap = s * 0.1;
  const S = m.atoms.map((a) => toScreen(v, a.x, a.y));
  const colourOf = (el: string) => (pal.red || !o.colour ? pal.ink : (isDark(pal.bg) ? DARK_C : LIGHT_C)[el] ?? pal.ink);
  const rs = rings(m), key = (a: number, b: number) => (a < b ? `${a}-${b}` : `${b}-${a}`);
  const ringOfBond = new Map<string, number[]>();
  rs.forEach((c) => c.forEach((a, k) => { const b = c[(k + 1) % c.length], kk = key(a, b); const cur = ringOfBond.get(kk); if (!cur || c.length < cur.length) ringOfBond.set(kk, c); }));
  // labels
  const labels: (Lab | null)[] = m.atoms.map((a, i) => {
    const n = env.nb[i].length, h = env.h[i];
    const show = a.el !== 'C' || a.charge !== 0 || !!a.iso || n === 0 || isRgroup(a);
    if (!show) return null;
    if (isRgroup(a)) { const w = P.measure(a.label ?? 'R', fs, true); return { text: a.label ?? 'R', x0: -w / 2 - 2, x1: w / 2 + 2, hh: fs / 2 + 1 }; }
    const w = P.measure(a.el, fs, true);
    let x0 = -w / 2 - 2, x1 = w / 2 + 2;
    if (h > 0) {
      const wh = P.measure('H', fs, true) + (h > 1 ? P.measure(String(h), fs * 0.7) : 0);
      const dx = env.nb[i].reduce((t, k) => t + (m.atoms[k].x - a.x), 0);
      if (dx > 0.2 && n > 0) x0 -= wh; else x1 += wh;
    }
    if (a.charge) x1 = Math.max(x1, w / 2 + 2 + P.measure(chargeText(a.charge), fs * 0.75) + 2);
    return { text: a.el, x0, x1, hh: fs / 2 + 1 };
  });
  const trim = (i: number, ux: number, uy: number) => {
    const L = labels[i]; if (!L) return 0;
    const tx = ux > 1e-6 ? L.x1 / ux : ux < -1e-6 ? L.x0 / ux : 1e9, ty = Math.abs(uy) > 1e-6 ? L.hh / Math.abs(uy) : 1e9;
    return Math.min(tx, ty) + 1.5;
  };
  // selection and hover underlays
  const sel = o.sel ?? new Set<number>();
  m.bonds.forEach((b, k) => {
    const hov = o.hoverBond === k, on = (o.selBonds?.has(k)) || (sel.has(b.a) && sel.has(b.b));
    if (hov || on) P.line([S[b.a], S[b.b]], alpha(pal.accent, on ? 0.35 : 0.22), Math.max(8, s * 0.22));
  });
  m.atoms.forEach((_, i) => {
    if (sel.has(i)) P.circle(S[i][0], S[i][1], Math.max(9, s * 0.24), alpha(pal.accent, 0.3), pal.accent, 1.5);
    else if (o.hoverAtom === i) P.circle(S[i][0], S[i][1], Math.max(9, s * 0.24), alpha(pal.accent, 0.18), null);
    if (env.over[i]) P.circle(S[i][0], S[i][1], Math.max(10, s * 0.27), null, pal.bad, 1.5);
  });
  // bonds
  const lineBetween = (ax: number, ay: number, bx: number, by: number, col: string, w: number, ta: number, tb: number) => {
    const dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d;
    if (d - ta - tb < 1) return;
    P.line([[ax + ux * ta, ay + uy * ta], [bx - ux * tb, by - uy * tb]], col, w);
  };
  m.bonds.forEach((b, k) => {
    const [ax, ay] = S[b.a], [bx, by] = S[b.b], dx = bx - ax, dy = by - ay, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, nx = -uy, ny = ux;
    const ta = trim(b.a, ux, uy), tb = trim(b.b, -ux, -uy);
    const ca = colourOf(m.atoms[b.a].el), cb = colourOf(m.atoms[b.b].el);
    const seg = (x0: number, y0: number, x1: number, y1: number, t0: number, t1: number) => {
      if (ca === cb) lineBetween(x0, y0, x1, y1, ca, lw, t0, t1);
      else { const mx = (x0 + x1) / 2, my = (y0 + y1) / 2; lineBetween(x0, y0, mx, my, ca, lw, t0, 0); lineBetween(mx, my, x1, y1, cb, lw, 0, t1); }
    };
    if (b.stereo === 1) {
      const wd = s * 0.1, x0 = ax + ux * ta, y0 = ay + uy * ta, x1 = bx - ux * tb, y1 = by - uy * tb;
      P.poly([[x0, y0], [x1 + nx * wd, y1 + ny * wd], [x1 - nx * wd, y1 - ny * wd]], ca === pal.ink ? pal.ink : ca, null);
    } else if (b.stereo === 6) {
      const wd = s * 0.1, N = Math.max(5, Math.round(d / 5));
      for (let t = 1; t <= N; t++) {
        const f = t / (N + 1), px = ax + dx * f, py = ay + dy * f, w = wd * f * 1.05, pd = f * d;
        if (pd < ta || d - pd < tb) continue;
        P.line([[px + nx * w, py + ny * w], [px - nx * w, py - ny * w]], ca, Math.max(1.2, lw * 0.8));
      }
    } else if (b.order === 1) seg(ax, ay, bx, by, ta, tb);
    else if (b.order === 3) {
      const o2 = s * 0.1; seg(ax, ay, bx, by, ta, tb);
      seg(ax + nx * o2, ay + ny * o2, bx + nx * o2, by + ny * o2, ta, tb); seg(ax - nx * o2, ay - ny * o2, bx - nx * o2, by - ny * o2, ta, tb);
    } else {
      const off = s * 0.13, ring = ringOfBond.get(key(b.a, b.b));
      let side = 0, shrink = false;
      if (ring) {
        const cx = ring.reduce((t, i) => t + m.atoms[i].x, 0) / ring.length, cy = ring.reduce((t, i) => t + m.atoms[i].y, 0) / ring.length;
        const [sx, sy] = toScreen(v, cx, cy); side = (sx - (ax + bx) / 2) * nx + (sy - (ay + by) / 2) * ny > 0 ? 1 : -1; shrink = true;
      } else {
        const sides = (i: number, other: number) => env.nb[i].filter((q) => q !== other).map((q) => { const [qx, qy] = S[q]; return Math.sign((qx - S[i][0]) * nx + (qy - S[i][1]) * ny); });
        const all = [...sides(b.a, b.b), ...sides(b.b, b.a)];
        if (all.length && all.every((x) => x === all[0]) && all[0] !== 0 && env.nb[b.a].length > 1 && env.nb[b.b].length > 1) { side = all[0]; shrink = true; }
      }
      if (side === 0) {
        seg(ax + nx * off / 2, ay + ny * off / 2, bx + nx * off / 2, by + ny * off / 2, ta, tb); seg(ax - nx * off / 2, ay - ny * off / 2, bx - nx * off / 2, by - ny * off / 2, ta, tb);
      } else {
        seg(ax, ay, bx, by, ta, tb);
        const sh = shrink ? off * 0.9 : 0, ix = nx * off * side, iy = ny * off * side;
        const x0 = ax + ix + ux * sh, y0 = ay + iy + uy * sh, x1 = bx + ix - ux * sh, y1 = by + iy - uy * sh;
        lineBetween(x0, y0, x1, y1, ca === cb ? ca : ca, lw, Math.max(0, ta - sh), Math.max(0, tb - sh));
      }
    }
  });
  // atom labels
  m.atoms.forEach((a, i) => {
    const L = labels[i]; if (!L) return;
    const [x, y] = S[i], col = colourOf(a.el);
    P.poly([[x + L.x0, y - L.hh], [x + L.x1, y - L.hh], [x + L.x1, y + L.hh], [x + L.x0, y + L.hh]], pal.bg, null);
    if (isRgroup(a)) { P.text(x, y, L.text, fs, pal.ink, 'middle', 'middle', 0, true); return; }
    const w = P.measure(a.el, fs, true);
    P.text(x, y, a.el, fs, col, 'middle', 'middle', 0, true);
    const h = env.h[i];
    if (h > 0) {
      const dx = env.nb[i].reduce((t, k) => t + (m.atoms[k].x - a.x), 0), left = dx > 0.2 && env.nb[i].length > 0;
      const wh = P.measure('H', fs, true), wn = h > 1 ? P.measure(String(h), fs * 0.7) : 0;
      const x0 = left ? x - w / 2 - wh - wn : x + w / 2;
      P.text(x0, y, 'H', fs, col, 'start', 'middle', 0, true);
      if (h > 1) P.text(x0 + wh, y + fs * 0.28, String(h), fs * 0.7, col, 'start', 'middle');
    }
    if (a.charge) P.text(x + w / 2 + 1, y - fs * 0.38, chargeText(a.charge), fs * 0.75, col, 'start', 'middle', 0, true);
    if (a.iso) P.text(x - w / 2 - 1, y - fs * 0.38, String(a.iso), fs * 0.7, col, 'end', 'middle');
  });
  // drawing aids
  const g = o.ghost;
  if (g) {
    const [x0, y0] = toScreen(v, g.x0, g.y0), [x1, y1] = toScreen(v, g.x1, g.y1), c = alpha(pal.accent, 0.8);
    P.line([[x0, y0], [x1, y1]], c, lw * 1.4, [5, 4]);
    if (g.newAtom) P.circle(x1, y1, Math.max(4, s * 0.1), null, c, 1.5);
  }
  if (o.ringGhost) { const pts = o.ringGhost.map((p) => toScreen(v, p.x, p.y)); P.poly(pts, null, alpha(pal.accent, 0.8), lw * 1.2); }
}

export const chargeText = (c: number) => (Math.abs(c) === 1 ? '' : String(Math.abs(c))) + (c > 0 ? '+' : '−');

/** A figure of the whole molecule fitted to w x h with a margin. */
export function fitView(m: Mol, w: number, h: number, margin = 28, maxS = 56): View {
  const b = bounds(m), bw = Math.max(1, b.x1 - b.x0), bh = Math.max(1, b.y1 - b.y0);
  const s = Math.max(14, Math.min(maxS, (w - 2 * margin) / bw, (h - 2 * margin) / bh));
  return { s, ox: w / 2 - ((b.x0 + b.x1) / 2) * s, oy: h / 2 - ((b.y0 + b.y1) / 2) * s };
}
