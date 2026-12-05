// Work out the output size of each photo for the bulk resizer. Plain TypeScript.
export type Mode = 'long' | 'exact' | 'percent';
export type Fit = 'inside' | 'fill' | 'stretch';
export interface Opts { mode: Mode; long: number; width: number; height: number; fit: Fit; percent: number; noEnlarge: boolean }
export interface Target { w: number; h: number; crop: [number, number, number, number] | null; note: string }

export function targetSize(iw: number, ih: number, o: Opts): Target {
  let w = iw, h = ih, crop: Target['crop'] = null, note = '';
  if (o.mode === 'long') {
    const s = o.long / Math.max(iw, ih);
    if (o.noEnlarge && s > 1) { note = 'already smaller, kept as is'; } else { w = iw * s; h = ih * s; }
  } else if (o.mode === 'percent') {
    const s = o.percent / 100;
    if (o.noEnlarge && s > 1) note = 'already smaller, kept as is'; else { w = iw * s; h = ih * s; }
  } else {
    const W = o.width, H = o.height;
    if (o.fit === 'stretch') { w = W; h = H; }
    else if (o.fit === 'inside') { const s = Math.min(W / iw, H / ih); if (o.noEnlarge && s > 1) note = 'already smaller, kept as is'; else { w = iw * s; h = ih * s; } }
    else {
      const s = Math.max(W / iw, H / ih);
      if (o.noEnlarge && s > 1) { const k = Math.min(1, Math.min(iw / W, ih / H)); w = Math.round(W * k); h = Math.round(H * k); const sw = w, sh = h; crop = [(iw - sw) / 2, (ih - sh) / 2, sw, sh]; note = 'cropped, not enlarged'; }
      else { w = W; h = H; const sw = W / s, sh = H / s; crop = [(iw - sw) / 2, (ih - sh) / 2, sw, sh]; }
    }
  }
  return { w: Math.max(1, Math.round(w)), h: Math.max(1, Math.round(h)), crop, note };
}

/** Why the settings cannot be used, or '' when they are fine. */
export function checkOpts(o: Opts): string {
  const ok = (n: number, lo: number, hi: number) => Number.isFinite(n) && n >= lo && n <= hi;
  if (o.mode === 'long' && !ok(o.long, 16, 20000)) return 'Long edge must be between 16 and 20000 pixels.';
  if (o.mode === 'exact' && (!ok(o.width, 16, 20000) || !ok(o.height, 16, 20000))) return 'Width and height must each be between 16 and 20000 pixels.';
  if (o.mode === 'percent' && !ok(o.percent, 1, 400)) return 'Percent must be between 1 and 400.';
  return '';
}
