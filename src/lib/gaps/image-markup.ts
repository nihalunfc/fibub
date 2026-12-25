// Image markup geometry: arrow heads, hit tests, boxes and pixelation. Pure TypeScript, no DOM.
export type Kind = 'arrow' | 'line' | 'rect' | 'ellipse' | 'pen' | 'text' | 'hl' | 'badge' | 'blur';
export type Item = {
  t: Kind; x1: number; y1: number; x2: number; y2: number;
  color: string; w: number; pts?: number[]; text?: string; n?: number; size?: number;
};
export type Rect = { x: number; y: number; w: number; h: number };

export function normRect(x1: number, y1: number, x2: number, y2: number): Rect {
  return { x: Math.min(x1, x2), y: Math.min(y1, y2), w: Math.abs(x2 - x1), h: Math.abs(y2 - y1) };
}

// The two back corners of an arrow head at the end point (x2, y2); head length grows with line width.
export function arrowHead(x1: number, y1: number, x2: number, y2: number, width: number, angleDeg = 28): [number, number][] {
  const len = Math.max(12, width * 4.5);
  const a = Math.atan2(y2 - y1, x2 - x1), t = (angleDeg * Math.PI) / 180;
  return [
    [x2 - len * Math.cos(a - t), y2 - len * Math.sin(a - t)],
    [x2 - len * Math.cos(a + t), y2 - len * Math.sin(a + t)],
  ];
}

export function distToSegment(px: number, py: number, x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1, dy = y2 - y1, l2 = dx * dx + dy * dy;
  let t = l2 ? ((px - x1) * dx + (py - y1) * dy) / l2 : 0;
  t = Math.max(0, Math.min(1, t));
  return Math.hypot(px - (x1 + t * dx), py - (y1 + t * dy));
}

export function textSize(it: Item): { w: number; h: number } {
  const s = it.size || 24;
  return { w: Math.max(1, [...(it.text || '')].length) * s * 0.6, h: s * 1.25 };
}

export function badgeRadius(it: Item): number { return Math.max(12, (it.size || 28) / 2); }

// The box that holds an item, used for the selection outline and for hit tests of filled shapes.
export function bbox(it: Item): Rect {
  if (it.t === 'pen' && it.pts && it.pts.length >= 2) {
    let x0 = Infinity, y0 = Infinity, x3 = -Infinity, y3 = -Infinity;
    for (let i = 0; i < it.pts.length; i += 2) { x0 = Math.min(x0, it.pts[i]); x3 = Math.max(x3, it.pts[i]); y0 = Math.min(y0, it.pts[i + 1]); y3 = Math.max(y3, it.pts[i + 1]); }
    return { x: x0, y: y0, w: x3 - x0, h: y3 - y0 };
  }
  if (it.t === 'text') { const s = textSize(it); return { x: it.x1, y: it.y1, w: s.w, h: s.h }; }
  if (it.t === 'badge') { const r = badgeRadius(it); return { x: it.x1 - r, y: it.y1 - r, w: 2 * r, h: 2 * r }; }
  return normRect(it.x1, it.y1, it.x2, it.y2);
}

export function hitTest(it: Item, px: number, py: number, tol = 8): boolean {
  const pad = tol + it.w / 2;
  switch (it.t) {
    case 'arrow': case 'line': return distToSegment(px, py, it.x1, it.y1, it.x2, it.y2) <= pad;
    case 'pen': {
      const p = it.pts || [];
      if (p.length === 2) return Math.hypot(px - p[0], py - p[1]) <= pad;
      for (let i = 0; i + 3 < p.length; i += 2) if (distToSegment(px, py, p[i], p[i + 1], p[i + 2], p[i + 3]) <= pad) return true;
      return false;
    }
    case 'rect': {
      const r = normRect(it.x1, it.y1, it.x2, it.y2);
      const inside = px >= r.x - pad && px <= r.x + r.w + pad && py >= r.y - pad && py <= r.y + r.h + pad;
      const deep = px > r.x + pad && px < r.x + r.w - pad && py > r.y + pad && py < r.y + r.h - pad;
      return inside && !deep;
    }
    case 'ellipse': {
      const r = normRect(it.x1, it.y1, it.x2, it.y2), rx = r.w / 2 + pad, ry = r.h / 2 + pad;
      const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
      const outer = ((px - cx) / rx) ** 2 + ((py - cy) / ry) ** 2 <= 1;
      const rx2 = Math.max(0.01, r.w / 2 - pad), ry2 = Math.max(0.01, r.h / 2 - pad);
      const innerDeep = r.w / 2 > pad && r.h / 2 > pad && ((px - cx) / rx2) ** 2 + ((py - cy) / ry2) ** 2 < 1;
      return outer && !innerDeep;
    }
    default: {
      const b = bbox(it);
      return px >= b.x - tol && px <= b.x + b.w + tol && py >= b.y - tol && py <= b.y + b.h + tol;
    }
  }
}

// Index of the item drawn last (on top) that is under the point, or -1.
export function topHit(items: Item[], px: number, py: number, tol = 8): number {
  for (let i = items.length - 1; i >= 0; i--) if (hitTest(items[i], px, py, tol)) return i;
  return -1;
}

export function nextBadge(items: Item[]): number {
  return items.reduce((m, it) => (it.t === 'badge' ? Math.max(m, it.n || 0) : m), 0) + 1;
}

// Pixelate a rectangle of RGBA data in place: each block of block x block pixels becomes its average colour.
export function pixelate(data: Uint8ClampedArray | number[], w: number, h: number, r: Rect, block: number): void {
  const x0 = Math.max(0, Math.floor(r.x)), y0 = Math.max(0, Math.floor(r.y));
  const x1 = Math.min(w, Math.ceil(r.x + r.w)), y1 = Math.min(h, Math.ceil(r.y + r.h));
  const b = Math.max(1, Math.round(block));
  for (let by = y0; by < y1; by += b) {
    for (let bx = x0; bx < x1; bx += b) {
      const ex = Math.min(bx + b, x1), ey = Math.min(by + b, y1);
      let R = 0, G = 0, B = 0, A = 0, n = 0;
      for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * w + x) * 4; R += data[i]; G += data[i + 1]; B += data[i + 2]; A += data[i + 3]; n++; }
      if (!n) continue;
      R = Math.round(R / n); G = Math.round(G / n); B = Math.round(B / n); A = Math.round(A / n);
      for (let y = by; y < ey; y++) for (let x = bx; x < ex; x++) { const i = (y * w + x) * 4; data[i] = R; data[i + 1] = G; data[i + 2] = B; data[i + 3] = A; }
    }
  }
}

// Keep a crop box inside the picture and at least 4 pixels wide and tall.
export function clampRect(r: Rect, w: number, h: number): Rect {
  const x = Math.max(0, Math.min(r.x, w - 4)), y = Math.max(0, Math.min(r.y, h - 4));
  return { x, y, w: Math.max(4, Math.min(r.w, w - x)), h: Math.max(4, Math.min(r.h, h - y)) };
}
