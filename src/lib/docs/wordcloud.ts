// Word cloud maker: count words, drop common ones, and place the rest with a spiral layout. Plain TypeScript, no DOM.
// The layout takes a `measure` function (width and height of a word at a font size) so it can run in Node for tests.

export const STOP_WORDS = new Set(('a about above after again against all also am an and any are aren\'t as at be because been before being below between both but by ' +
  'can can\'t cannot could couldn\'t did didn\'t do does doesn\'t doing don\'t down during each few for from further had hadn\'t has hasn\'t have haven\'t having he he\'d he\'ll he\'s her here here\'s hers herself him himself his how how\'s ' +
  'i i\'d i\'ll i\'m i\'ve if in into is isn\'t it it\'s its itself just let\'s me more most mustn\'t my myself no nor not of off on once only or other ought our ours ourselves out over own ' +
  'same shan\'t she she\'d she\'ll she\'s should shouldn\'t so some such than that that\'s the their theirs them themselves then there there\'s these they they\'d they\'ll they\'re they\'ve this those through to too under until up upon very ' +
  'was wasn\'t we we\'d we\'ll we\'re we\'ve were weren\'t what what\'s when when\'s where where\'s which while who who\'s whom why why\'s will with won\'t would wouldn\'t you you\'d you\'ll you\'re you\'ve your yours yourself yourselves ' +
  'et al etc via per yet still may might must shall will one two get got us s t').split(/\s+/));

export type Count = { word: string; count: number };

/** Split text into lower-case words (letters, digits and inner apostrophes or hyphens). */
export function tokens(text: string): string[] {
  return (text.normalize('NFKC').toLowerCase().replace(/[’‘]/g, "'").match(/[\p{L}\p{N}]+(?:['-][\p{L}\p{N}]+)*/gu) ?? []).filter((w) => !/^\d+$/.test(w) || w.length >= 3);
}

export function countWords(text: string, o: { stop: boolean; min: number; extraStop?: string[] }): Count[] {
  const extra = new Set((o.extraStop ?? []).map((w) => w.trim().toLowerCase()).filter(Boolean));
  const m = new Map<string, number>();
  for (const w of tokens(text)) {
    if (o.stop && STOP_WORDS.has(w)) continue;
    if (extra.has(w)) continue;
    if (w.length < 2 && !/\d/.test(w)) continue;
    m.set(w, (m.get(w) ?? 0) + 1);
  }
  return [...m].map(([word, count]) => ({ word, count })).filter((c) => c.count >= Math.max(1, o.min)).sort((a, b) => b.count - a.count || a.word.localeCompare(b.word));
}

export function toCsv(rows: Count[]): string {
  const total = rows.reduce((s, r) => s + r.count, 0) || 1;
  return 'word,count,percent\n' + rows.map((r) => `${/[",\n]/.test(r.word) ? '"' + r.word.replace(/"/g, '""') + '"' : r.word},${r.count},${((r.count / total) * 100).toFixed(2)}`).join('\n') + '\n';
}

export type Placed = { word: string; count: number; x: number; y: number; w: number; h: number; size: number; vertical: boolean };
export type Layout = { placed: Placed[]; dropped: string[] };
type Box = { x: number; y: number; w: number; h: number };

/** Font size for a word: square-root scale between min and max, so big counts do not swamp the rest. */
export function fontSize(count: number, lo: number, hi: number, minSize: number, maxSize: number): number {
  if (hi <= lo) return (minSize + maxSize) / 2;
  return minSize + (maxSize - minSize) * Math.sqrt((count - lo) / (hi - lo));
}

/**
 * Place the words biggest first on an Archimedean spiral from the centre. A word is kept when its box does not
 * overlap one already placed and lies inside the shape. `measure(word, size)` gives the width of the word at that size.
 */
export function layout(words: Count[], W: number, H: number, o: { shape: 'rectangle' | 'circle'; minSize: number; maxSize: number; vertical: boolean; measure: (w: string, size: number) => number; seed?: number }): Layout {
  const sorted = [...words].sort((a, b) => b.count - a.count);
  const lo = sorted.length ? sorted[sorted.length - 1].count : 0, hi = sorted.length ? sorted[0].count : 0;
  let s = o.seed ?? 7; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const placed: Placed[] = [], dropped: string[] = [], boxes: Box[] = [];
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) / 2, pad = 3;
  const inside = (b: Box) => {
    if (b.x < 0 || b.y < 0 || b.x + b.w > W || b.y + b.h > H) return false;
    if (o.shape === 'rectangle') return true;
    for (const [px, py] of [[b.x, b.y], [b.x + b.w, b.y], [b.x, b.y + b.h], [b.x + b.w, b.y + b.h]]) if ((px - cx) ** 2 + (py - cy) ** 2 > R * R) return false;
    return true;
  };
  const hit = (b: Box) => boxes.some((q) => b.x < q.x + q.w + pad && b.x + b.w + pad > q.x && b.y < q.y + q.h + pad && b.y + b.h + pad > q.y);
  for (const c of sorted) {
    let size = fontSize(c.count, lo, hi, o.minSize, o.maxSize), ok = false;
    for (let shrink = 0; shrink < 4 && !ok; shrink++, size *= 0.85) {
      if (size < 8) break;
      const vertical = o.vertical && rnd() < 0.25;
      const tw = o.measure(c.word, size), th = size * 1.05;
      const bw = vertical ? th : tw, bh = vertical ? tw : th;
      const phase = rnd() * Math.PI * 2;
      for (let t = 0; t < 2400; t++) {
        const a = phase + t * 0.35, r = 1.6 * a * (R / 120) * 0.9;
        const bx = cx + r * Math.cos(a) * (W / H > 1 && o.shape === 'rectangle' ? W / H : 1) - bw / 2, by = cy + r * Math.sin(a) - bh / 2;
        const b = { x: bx, y: by, w: bw, h: bh };
        if (r > Math.hypot(W, H)) break;
        if (inside(b) && !hit(b)) { boxes.push(b); placed.push({ word: c.word, count: c.count, x: bx, y: by, w: bw, h: bh, size, vertical }); ok = true; break; }
      }
    }
    if (!ok) dropped.push(c.word);
  }
  return { placed, dropped };
}

export const PALETTE = ['#1d4ed8', '#b91c1c', '#047857', '#7c3aed', '#b45309', '#0e7490', '#be185d', '#374151'];

function xml(s: string) { return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!); }

export function toSvg(l: Layout, W: number, H: number, o: { shape: 'rectangle' | 'circle'; colour: boolean; font: string; bg: string }): string {
  const fg = o.bg === '#000000' ? '#ffffff' : '#000000';
  let out = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${xml(o.font)}" font-weight="700">`;
  out += `<rect width="${W}" height="${H}" fill="${o.bg}"/>`;
  l.placed.forEach((p, i) => {
    const col = o.colour ? PALETTE[i % PALETTE.length] : fg;
    if (p.vertical) out += `<text transform="translate(${(p.x + p.w * 0.82).toFixed(1)} ${(p.y).toFixed(1)}) rotate(90)" font-size="${p.size.toFixed(1)}" fill="${col}">${xml(p.word)}</text>`;
    else out += `<text x="${p.x.toFixed(1)}" y="${(p.y + p.h * 0.82).toFixed(1)}" font-size="${p.size.toFixed(1)}" fill="${col}">${xml(p.word)}</text>`;
  });
  return out + '</svg>';
}
