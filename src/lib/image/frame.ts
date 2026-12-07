// Screenshot framer and meme maker: layout maths only (no DOM), so it can be checked in Node. Sizes in pixels.

export interface FrameOpts {
  iw: number; ih: number; pad: number; frame: 'none' | 'browser' | 'phone';
  caption: boolean; captionSize: number; /** 'auto' or 'WxH' */ preset: string;
}
export const BAR = 36, BEZEL = 16, MAX_SIDE = 4096;
export const PRESETS: { id: string; name: string }[] = [
  { id: 'auto', name: 'Same size as the picture, plus padding' },
  { id: '1200x630', name: '1200 x 630 (link preview, social)' },
  { id: '1920x1080', name: '1920 x 1080 (slide, full HD)' },
  { id: '1280x720', name: '1280 x 720 (video thumbnail)' },
  { id: '1080x1080', name: '1080 x 1080 (square post)' },
  { id: '1080x1350', name: '1080 x 1350 (portrait post)' },
];
export interface FrameLayout { W: number; H: number; scale: number; ox: number; oy: number; shapeW: number; shapeH: number; imgX: number; imgY: number; capH: number }
/** Everything is worked out at scale 1, then scaled to fit a preset size. ox, oy: top-left of the framed block in the output. */
export function frameLayout(o: FrameOpts): FrameLayout {
  const bar = o.frame === 'browser' ? BAR : 0, bz = o.frame === 'phone' ? BEZEL : 0;
  const shapeW = o.iw + 2 * bz, shapeH = o.ih + bar + 2 * bz, capH = o.caption ? Math.round(o.captionSize * 2.2) : 0;
  const blockW = shapeW, blockH = shapeH + capH, pad = Math.max(0, o.pad);
  let W = blockW + 2 * pad, H = blockH + 2 * pad, scale = 1;
  const m = /^(\d+)x(\d+)$/.exec(o.preset);
  if (m) { W = +m[1]; H = +m[2]; scale = Math.min((W - 2 * pad) / blockW, (H - 2 * pad) / blockH); if (!(scale > 0)) scale = Math.min(W / blockW, H / blockH) * 0.8; }
  else if (Math.max(W, H) > MAX_SIDE) { scale = MAX_SIDE / Math.max(W, H); W = Math.round(W * scale); H = Math.round(H * scale); }
  const ox = (W - blockW * scale) / 2, oy = (H - blockH * scale) / 2;
  return { W, H, scale, ox, oy, shapeW, shapeH, imgX: bz, imgY: bar + bz, capH };
}
export const SHADOWS = [{ blur: 0, dy: 0, a: 0 }, { blur: 24, dy: 10, a: 0.18 }, { blur: 48, dy: 20, a: 0.28 }];

/** Break text into lines no wider than maxW using the given width function. Words longer than a line are split. */
export function wrapText(text: string, maxW: number, width: (s: string) => number): string[] {
  const lines: string[] = [];
  for (const para of text.replace(/\r\n?/g, '\n').split('\n')) {
    let cur = '';
    for (const word of para.split(/\s+/).filter(Boolean)) {
      let w = word;
      while (width(w) > maxW && w.length > 1) { let k = w.length - 1; while (k > 1 && width(w.slice(0, k)) > maxW) k--; if (cur) { lines.push(cur); cur = ''; } lines.push(w.slice(0, k)); w = w.slice(k); }
      const t = cur ? cur + ' ' + w : w;
      if (cur && width(t) > maxW) { lines.push(cur); cur = w; } else cur = t;
    }
    lines.push(cur);
  }
  while (lines.length > 1 && lines[lines.length - 1] === '') lines.pop();
  return lines[0] === '' && lines.length === 1 ? [] : lines;
}
/** Largest font size (up to `size`) at which the wrapped text fits in maxW x maxH. `widthAt(text, size)` measures text. */
export function fitText(text: string, maxW: number, maxH: number, size: number, widthAt: (s: string, size: number) => number, lead = 1.15): { lines: string[]; size: number } {
  let s = Math.max(8, size), lines = wrapText(text, maxW, (t) => widthAt(t, s));
  while (s > 8 && lines.length * s * lead > maxH) { s -= 1; lines = wrapText(text, maxW, (t) => widthAt(t, s)); }
  return { lines, size: s };
}
