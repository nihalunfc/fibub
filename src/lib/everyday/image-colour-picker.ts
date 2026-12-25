export type RGB = [number, number, number];
export const toHex = ([r, g, b]: RGB) => '#' + [r, g, b].map((v) => v.toString(16).padStart(2, '0')).join('').toUpperCase();
export const toRgbText = ([r, g, b]: RGB) => `rgb(${r}, ${g}, ${b})`;
export function toHsl([r0, g0, b0]: RGB): [number, number, number] {
  const r = r0 / 255, g = g0 / 255, b = b0 / 255, mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  let h = 0, s = 0;
  if (d > 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    h = mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
    h *= 60;
  }
  return [Math.round(h) % 360, Math.round(s * 100), Math.round(l * 100)];
}
export const toHslText = (c: RGB) => { const [h, s, l] = toHsl(c); return `hsl(${h}, ${s}%, ${l}%)`; };
export const textOn = ([r, g, b]: RGB) => (0.2126 * r + 0.7152 * g + 0.0722 * b > 140 ? '#000' : '#fff');
// Median cut: split the box with the widest colour range at its median until there are n boxes.
// pixels is RGBA data; transparent pixels are skipped. Returns colours with their share of the picture, biggest first.
export function medianCut(data: ArrayLike<number>, n: number): { rgb: RGB; share: number }[] {
  const px: RGB[] = [];
  for (let i = 0; i + 3 < data.length; i += 4) if (data[i + 3] >= 128) px.push([data[i], data[i + 1], data[i + 2]]);
  if (!px.length || n < 1) return [];
  let boxes: RGB[][] = [px];
  const range = (b: RGB[]) => { let best = 0, bi = 0; for (let ch = 0; ch < 3; ch++) { let lo = 255, hi = 0; for (const p of b) { if (p[ch] < lo) lo = p[ch]; if (p[ch] > hi) hi = p[ch]; } if (hi - lo > best) { best = hi - lo; bi = ch; } } return { best, bi }; };
  while (boxes.length < n) {
    let pick = -1, bestR = 0, ch = 0;
    boxes.forEach((b, i) => { const r = range(b); if (r.best > bestR && b.length > 1) { bestR = r.best; pick = i; ch = r.bi; } });
    if (pick < 0) break;
    const b = boxes[pick].sort((x, y) => x[ch] - y[ch]), mid = b.length >> 1;
    boxes.splice(pick, 1, b.slice(0, mid), b.slice(mid));
  }
  return boxes.filter((b) => b.length).map((b) => {
    const s = [0, 0, 0]; for (const p of b) { s[0] += p[0]; s[1] += p[1]; s[2] += p[2]; }
    return { rgb: s.map((v) => Math.round(v / b.length)) as RGB, share: b.length / px.length };
  }).sort((a, b) => b.share - a.share);
}
