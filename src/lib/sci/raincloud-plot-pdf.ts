// A vector PDF page from any drawing made with the Painter interface of plot.ts (used by raincloud-plot and forest-plot).
// Helvetica covers Western European text plus µ, ± and °; other characters are replaced and listed in `lost`.
import type { Painter } from './plot.ts';

const f2 = (n: number) => +n.toFixed(2);

export async function painterPdf(w: number, h: number, scale: number, draw: (P: Painter) => void): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const lib = await import('pdf-lib');
  const { PDFDocument, StandardFonts, rgb, degrees, pushGraphicsState, popGraphicsState, rectangle, clip, endPath, concatTransformationMatrix } = lib;
  const doc = await PDFDocument.create();
  const page = doc.addPage([w * scale, h * scale]);
  if (scale !== 1) page.pushOperators(concatTransformationMatrix(scale, 0, 0, scale, 0, 0));
  const font = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const MAP: Record<string, string> = { '−': '-', '–': '-', '—': '-', '⁻': '-', '⁰': '0', '¹': '1', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', 'α': 'a', 'β': 'b', 'γ': 'g', 'δ': 'd', 'Δ': 'D', 'λ': 'l', 'σ': 's', 'θ': 'th', 'Ω': 'Ohm', 'π': 'pi', '≥': '>=', '≤': '<=' };
  const safe = (s: string) => [...s].map((ch) => { try { font.encodeText(ch); return ch; } catch { lost.add(ch); return MAP[ch] ?? '?'; } }).join('');
  const col = (hex: string) => { const k = hex.replace('#', ''); const v = k.length === 3 ? k.split('').map((x) => x + x).join('') : k; return rgb(parseInt(v.slice(0, 2), 16) / 255, parseInt(v.slice(2, 4), 16) / 255, parseInt(v.slice(4, 6), 16) / 255); };
  const path = (pts: [number, number][], close: boolean) => pts.map(([x, y], i) => `${i ? 'L' : 'M'}${f2(x)} ${f2(y)}`).join(' ') + (close ? ' Z' : '');
  const P: Painter = {
    line(pts, color, width, dash) { if (pts.length < 2) return; page.drawSvgPath(path(pts, false), { x: 0, y: h, borderColor: col(color), borderWidth: width, borderDashArray: dash?.length ? dash : undefined, borderLineCap: 1 as any }); },
    poly(pts, fill, stroke, width = 1) { page.drawSvgPath(path(pts, true), { x: 0, y: h, color: fill ? col(fill) : undefined, borderColor: stroke ? col(stroke) : undefined, borderWidth: stroke ? width : 0 }); },
    circle(x, y, r, fill, stroke, width = 1) { page.drawCircle({ x, y: h - y, size: r, color: fill ? col(fill) : undefined, borderColor: stroke ? col(stroke) : undefined, borderWidth: stroke ? width : 0 }); },
    text(x, y, s, size, color, anchor = 'start', baseline = 'top', rotate = 0, b) {
      const f = b ? bold : font, t = safe(s), tw = f.widthOfTextAtSize(t, size);
      const dx = anchor === 'middle' ? -tw / 2 : anchor === 'end' ? -tw : 0;
      const dy = baseline === 'top' ? -size * 0.78 : baseline === 'middle' ? -size * 0.35 : 0;
      const a = (-rotate * Math.PI) / 180, cos = Math.cos(a), sin = Math.sin(a);
      page.drawText(t, { x: x + dx * cos - dy * sin, y: h - y + dx * sin + dy * cos, size, font: f, color: col(color), rotate: degrees(-rotate) });
    },
    measure(s, size, b) { return (b ? bold : font).widthOfTextAtSize(safe(s), size); },
    clip(x, y, cw, ch) { page.pushOperators(pushGraphicsState(), rectangle(x, h - y - ch, cw, ch), clip(), endPath()); },
    unclip() { page.pushOperators(popGraphicsState()); },
  };
  draw(P);
  return { bytes: await doc.save(), lost: [...lost] };
}
