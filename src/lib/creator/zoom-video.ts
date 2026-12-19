// Zoom and punch-in maths: camera keyframes (zoom and focus point) with ease, shake on impact, and the crop of the
// picture to draw. Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.

export type Ease = 'smooth' | 'linear' | 'snap' | 'late';
export type Cam = { t: number; zoom: number; x: number; y: number; ease: Ease };
export type Shake = { t: number; dur: number; power: number };
export const MAX_ZOOM = 4;

export const EASES: Record<Ease, string> = { smooth: 'Smooth (slow, fast, slow)', linear: 'Even', snap: 'Snap (fast start, soft landing)', late: 'Late (slow start, fast end)' };
const easeFn = (e: Ease, u: number) => {
  u = Math.max(0, Math.min(1, u));
  switch (e) {
    case 'linear': return u;
    case 'snap': return 1 - Math.pow(1 - u, 4);
    case 'late': return u * u * u;
    default: return u * u * (3 - 2 * u);
  }
};

/** Camera at time t: zoom (1 = whole picture) and focus point (0..1 of the picture). Between two keyframes the value
 *  moves with the later keyframe's ease; before the first and after the last it holds. */
export function camAt(keys: Cam[], t: number): { zoom: number; x: number; y: number } {
  if (!keys.length) return { zoom: 1, x: 0.5, y: 0.5 };
  const k = [...keys].sort((a, b) => a.t - b.t);
  if (t <= k[0].t) return { zoom: k[0].zoom, x: k[0].x, y: k[0].y };
  const last = k[k.length - 1];
  if (t >= last.t) return { zoom: last.zoom, x: last.x, y: last.y };
  let i = 0;
  while (i + 1 < k.length && k[i + 1].t <= t) i++;
  const a = k[i], b = k[i + 1], u = easeFn(b.ease, (t - a.t) / Math.max(1e-6, b.t - a.t));
  // Zoom moves on a log scale so 1x to 2x and 2x to 4x feel the same.
  return { zoom: Math.exp(Math.log(a.zoom) * (1 - u) + Math.log(b.zoom) * u), x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u };
}

/** Shake at time t: offset in shares of the picture's width and height, and the extra zoom that keeps the edges covered. */
export function shakeAt(list: Shake[], t: number): { dx: number; dy: number; extra: number } {
  let dx = 0, dy = 0, extra = 0;
  for (const s of list) {
    const u = (t - s.t) / Math.max(0.05, s.dur);
    if (u < 0 || u > 1) continue;
    const decay = Math.pow(1 - u, 2), amp = 0.02 * s.power * decay, ph = t * 47;
    dx += amp * (Math.sin(ph * 1.3) + 0.6 * Math.sin(ph * 2.9 + 1));
    dy += amp * (Math.cos(ph * 1.1) + 0.6 * Math.sin(ph * 3.3 + 2));
    extra = Math.max(extra, 0.04 * s.power * 1.1);
  }
  return { dx, dy, extra };
}

/** The part of a W×H picture to show: x, y, w, h in picture pixels. The view never leaves the picture. */
export function cropAt(keys: Cam[], shakes: Shake[], t: number, W: number, H: number) {
  const c = camAt(keys, t), s = shakeAt(shakes, t);
  const zoom = Math.max(1, Math.min(MAX_ZOOM * 1.2, c.zoom * (1 + s.extra)));
  const w = W / zoom, h = H / zoom;
  const cx = (c.x + s.dx) * W, cy = (c.y + s.dy) * H;
  const x = Math.max(0, Math.min(W - w, cx - w / 2)), y = Math.max(0, Math.min(H - h, cy - h / 2));
  return { x, y, w, h, zoom };
}

export const PRESETS: Record<string, { label: string; hint: string }> = {
  push: { label: 'Slow push-in', hint: 'A gentle zoom from the whole picture to 1.25x across the whole clip.' },
  kenburns: { label: 'Ken Burns pan', hint: 'Zoomed in 1.3x, drifting from the left to the right across the clip.' },
  punch: { label: 'Punch-in every few seconds', hint: 'A quick snap in to 1.4x and a soft return, over and over.' },
  impact: { label: 'Punch and shake', hint: 'Punch in with a shake, at the start of every beat.' },
};

/** Keyframes (and shakes) for a preset on a clip of `dur` seconds. `every` is the gap between punches in seconds. */
export function presetCams(name: string, dur: number, every = 3): { cams: Cam[]; shakes: Shake[] } {
  const cams: Cam[] = [], shakes: Shake[] = [];
  if (name === 'push') cams.push({ t: 0, zoom: 1, x: 0.5, y: 0.5, ease: 'linear' }, { t: dur, zoom: 1.25, x: 0.5, y: 0.5, ease: 'linear' });
  else if (name === 'kenburns') cams.push({ t: 0, zoom: 1.3, x: 0.3, y: 0.5, ease: 'linear' }, { t: dur, zoom: 1.3, x: 0.7, y: 0.5, ease: 'smooth' });
  else {
    cams.push({ t: 0, zoom: 1, x: 0.5, y: 0.5, ease: 'smooth' });
    for (let b = Math.max(0.3, every / 2); b < dur - 0.4; b += Math.max(0.5, every)) {
      cams.push({ t: b, zoom: 1, x: 0.5, y: 0.5, ease: 'smooth' }, { t: b + 0.12, zoom: name === 'impact' ? 1.5 : 1.4, x: 0.5, y: 0.5, ease: 'snap' }, { t: Math.min(dur, b + Math.max(0.6, every * 0.6)), zoom: 1, x: 0.5, y: 0.5, ease: 'smooth' });
      if (name === 'impact') shakes.push({ t: b, dur: 0.35, power: 1 });
    }
  }
  return { cams, shakes };
}
