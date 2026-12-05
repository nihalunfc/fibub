// Handwriting worksheet maker: lays rows out on a page (in millimetres) and draws them on a canvas.
// Dotted tracing letters are the outlines of system-font text, stroked with a dash pattern.
export type Opts = {
  title: string; name: boolean; lines: string[]; guide: '3' | '4' | 'wide'; size: 's' | 'm' | 'l'; style: 'dotted' | 'grey'; font: 'print' | 'script';
  across: boolean; blank: number; fill: boolean; paper: 'a4' | 'letter';
};
export const PAPER = { a4: [210, 297], letter: [215.9, 279.4] } as const;
const MARGIN = 14, HEADER = 26;
const H_OF = { s: 12, m: 17, l: 24 } as const; // height of one guide row (top line to baseline), mm
export const rowHeight = (o: Pick<Opts, 'guide' | 'size'>) => (o.guide === 'wide' ? { s: 7.1, m: 8.7, l: 11 }[o.size] : o.guide === '4' ? H_OF[o.size] * 1.55 : H_OF[o.size] * 1.1);
const gap = (o: Pick<Opts, 'guide' | 'size'>) => (o.guide === 'wide' ? 0 : H_OF[o.size] * 0.35);
export const rowsPerPage = (o: Pick<Opts, 'guide' | 'size' | 'paper'>) => Math.max(1, Math.floor((PAPER[o.paper][1] - MARGIN * 2 - HEADER + gap(o)) / (rowHeight(o) + gap(o))));

export type Row = { text: string | null };
/** Rows in order: each typed line (as a model row), then blank rows after it, then blank rows to fill the last page. */
export function layout(o: Opts): { pages: Row[][]; per: number } {
  const per = rowsPerPage(o), rows: Row[] = [];
  const texts = o.lines.map((l) => l.trim()).filter(Boolean);
  texts.forEach((t) => { rows.push({ text: t }); for (let i = 0; i < Math.max(0, o.blank); i++) rows.push({ text: null }); });
  if (!rows.length) rows.push({ text: null });
  const pages: Row[][] = [];
  for (let i = 0; i < rows.length; i += per) pages.push(rows.slice(i, i + per));
  if (o.fill) while (pages[pages.length - 1].length < per) pages[pages.length - 1].push({ text: null });
  return { pages, per };
}

const FONT = { print: '"Century Gothic", "Trebuchet MS", "Segoe UI", Arial, sans-serif', script: '"Segoe Print", "Bradley Hand", "Snell Roundhand", "Brush Script MT", "Comic Sans MS", cursive' };

export function drawPage(cv: HTMLCanvasElement, o: Opts, rows: Row[], pageNo: number, pages: number, pxPerMm: number) {
  const [Wm, Hm] = PAPER[o.paper], W = Math.round(Wm * pxPerMm), H = Math.round(Hm * pxPerMm), k = pxPerMm;
  cv.width = W; cv.height = H;
  const x = cv.getContext('2d')!;
  x.fillStyle = '#fff'; x.fillRect(0, 0, W, H); x.textBaseline = 'alphabetic'; x.lineCap = 'butt';
  x.fillStyle = '#000'; x.font = `bold ${7 * k}px system-ui, Arial, sans-serif`; x.textAlign = 'left';
  let title = o.title.trim() || 'Handwriting practice'; while (title.length > 3 && x.measureText(title).width > (Wm - MARGIN * 2) * k) title = title.slice(0, -2) + '…';
  x.fillText(title, MARGIN * k, (MARGIN + 7) * k);
  if (o.name) {
    x.font = `${4.2 * k}px system-ui, Arial, sans-serif`; x.fillText('Name:', MARGIN * k, (MARGIN + 16) * k); x.fillText('Date:', (Wm / 2 + 10) * k, (MARGIN + 16) * k);
    x.strokeStyle = '#000'; x.lineWidth = 0.25 * k; x.beginPath(); x.moveTo((MARGIN + 14) * k, (MARGIN + 16) * k); x.lineTo((Wm / 2 + 2) * k, (MARGIN + 16) * k); x.moveTo((Wm / 2 + 23) * k, (MARGIN + 16) * k); x.lineTo((Wm - MARGIN) * k, (MARGIN + 16) * k); x.stroke();
  }
  const h = rowHeight(o), g = gap(o), top0 = MARGIN + HEADER;
  rows.forEach((r, i) => {
    const y0 = (top0 + i * (h + g)) * k, hh = h * k, left = MARGIN * k, right = (Wm - MARGIN) * k;
    const line = (y: number, dash: number[], w: number, c: string) => { x.strokeStyle = c; x.lineWidth = w * k; x.setLineDash(dash.map((d) => d * k)); x.beginPath(); x.moveTo(left, y); x.lineTo(right, y); x.stroke(); x.setLineDash([]); };
    let base: number, size: number;
    if (o.guide === 'wide') { base = y0 + hh; line(base, [], 0.3, '#7a7a7a'); size = h * 0.95; }
    else if (o.guide === '3') { line(y0, [], 0.3, '#7a7a7a'); line(y0 + hh * 0.5, [1.6, 1.6], 0.3, '#9a9a9a'); line(y0 + hh, [], 0.5, '#555'); base = y0 + hh; size = h / 1.1 / 0.72; }
    else { const u = hh / 3; line(y0, [1, 2], 0.25, '#aaa'); line(y0 + u, [1.6, 1.6], 0.3, '#9a9a9a'); line(y0 + 2 * u, [], 0.5, '#555'); line(y0 + hh, [1, 2], 0.25, '#aaa'); base = y0 + 2 * u; size = (u / k) / 0.5; }
    if (!r.text) return;
    const px = o.guide === 'wide' ? size * k * 0.9 : size * k;
    x.font = `${o.font === 'script' ? '' : 'bold '}${px}px ${FONT[o.font]}`;
    let t = r.text; const room = right - left - 4 * k;
    const one = x.measureText(t).width;
    if (o.across && one > 0) { const sp = x.measureText('    ').width; const n = Math.max(1, Math.floor((room + sp) / (one + sp))); t = Array(n).fill(r.text).join('    '); }
    while (t.length > 1 && x.measureText(t).width > room) t = t.slice(0, -1);
    if (o.style === 'dotted') { x.strokeStyle = '#444'; x.lineWidth = 0.55 * k; x.lineCap = 'round'; x.setLineDash([0.01, 1.35 * k]); x.strokeText(t, left + 2 * k, base); x.setLineDash([]); x.lineCap = 'butt'; }
    else { x.fillStyle = '#c4c4c4'; x.fillText(t, left + 2 * k, base); x.fillStyle = '#000'; }
  });
  x.font = `${3 * k}px system-ui, Arial, sans-serif`; x.fillStyle = '#999'; x.textAlign = 'right'; x.fillText(`fibub.com${pages > 1 ? `   page ${pageNo} of ${pages}` : ''}`, (Wm - MARGIN) * k, (Hm - 7) * k);
}
