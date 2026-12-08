// Tear-off flyer maker: lay out a one-page flyer with tear-off tabs along the bottom. The layout is a list of drawing operations in millimetres
// (y measured from the top of the page) that both the on-screen SVG preview and the PDF writer draw, so they always match.
export const PAPER = { a4: [210, 297], letter: [215.9, 279.4] } as const;
export type PaperId = keyof typeof PAPER;
export const PT = 25.4 / 72; // mm per point
export type Op =
  | { k: 'text'; x: number; y: number; size: number; bold: boolean; text: string; anchor: 'start' | 'middle'; rot: 0 | 90; grey: number }
  | { k: 'line'; x1: number; y1: number; x2: number; y2: number; dash: boolean }
  | { k: 'img'; x: number; y: number; w: number; h: number };
export type Measure = (text: string, size: number, bold: boolean) => number; // width in mm
export type Opts = {
  paper: PaperId; headline: string; sub: string; body: string; details: string; contact: string;
  tabs: number; tabH: number; tabText: string; photo?: { w: number; h: number } | null;
};
export type Flyer = { ops: Op[]; W: number; H: number; tabW: number; overflow: boolean; error?: string; lines: number };

export const MARGIN = 12, MIN_TAB_W = 9;
export const PRESETS: Record<string, Partial<Opts> & { label: string }> = {
  sale: { label: 'For sale', headline: 'FOR SALE', sub: 'Solid oak desk, very good condition', body: 'Two drawers, 120 x 60 cm, from a smoke-free home. Buyer collects. Photos on request.', details: 'Price: 80\nPick-up: Maple Street', contact: 'Call or text Sam: 555 0142', tabText: 'Desk for sale\nSam 555 0142' },
  pet: { label: 'Lost pet', headline: 'LOST DOG', sub: 'Biscuit, small brown terrier, red collar', body: 'Last seen near the park on Elm Road on Saturday evening. Friendly, but may be scared. Please do not chase; call us instead.', details: 'Reward offered', contact: 'Call or text Maria: 555 0142', tabText: 'Lost dog Biscuit\nMaria 555 0142' },
  lessons: { label: 'Lessons', headline: 'MATHS TUTORING', sub: 'Classes 8 to 12, small groups, evenings', body: 'Clear explanations, weekly practice sets and a monthly test. First lesson free. Online or at home.', details: 'Mon to Thu, 5 to 8 pm', contact: 'Ask for Priya: 555 0142', tabText: 'Maths tutoring\nPriya 555 0142' },
  rent: { label: 'Room to rent', headline: 'ROOM TO RENT', sub: 'Bright double room near the station', body: 'Shared kitchen and bathroom. Bills included. One month deposit. Non-smokers, please.', details: 'Available from 1 January', contact: 'Message Alex: 555 0142', tabText: 'Room to rent\nAlex 555 0142' },
  blank: { label: 'Blank', headline: '', sub: '', body: '', details: '', contact: '', tabText: '' },
};
export const DEFAULTS: Opts = { paper: 'a4', headline: PRESETS.pet.headline!, sub: PRESETS.pet.sub!, body: PRESETS.pet.body!, details: PRESETS.pet.details!, contact: PRESETS.pet.contact!, tabs: 10, tabH: 55, tabText: PRESETS.pet.tabText!, photo: null };

/** Tabs across the page width (inside the margins). */
export function tabLayout(paper: PaperId, tabs: number, tabH: number): { tabW: number; error?: string } {
  const [W] = PAPER[paper];
  if (!Number.isInteger(tabs) || tabs < 1 || tabs > 20) return { tabW: 0, error: 'Use between 1 and 20 tabs.' };
  if (!(tabH >= 30 && tabH <= 90)) return { tabW: 0, error: 'Make the tabs between 30 and 90 mm tall.' };
  const tabW = (W - 2 * MARGIN) / tabs;
  if (tabW < MIN_TAB_W) return { tabW, error: `${tabs} tabs would each be only ${tabW.toFixed(1)} mm wide. Use fewer tabs (at least ${MIN_TAB_W} mm each).` };
  return { tabW };
}

/** Breaks text into lines no wider than maxW (mm). Words longer than a line are split by letters. */
export function wrap(text: string, size: number, bold: boolean, maxW: number, m: Measure): string[] {
  const out: string[] = [];
  for (const para of text.replace(/\r/g, '').split('\n')) {
    if (!para.trim()) { out.push(''); continue; }
    let line = '';
    for (const w of para.trim().split(/\s+/)) {
      let word = w;
      const t = line ? line + ' ' + word : word;
      if (m(t, size, bold) <= maxW) { line = t; continue; }
      if (line) { out.push(line); line = ''; }
      while (m(word, size, bold) > maxW && word.length > 1) {
        let k = word.length - 1; while (k > 1 && m(word.slice(0, k), size, bold) > maxW) k--;
        out.push(word.slice(0, k)); word = word.slice(k);
      }
      line = word;
    }
    if (line) out.push(line);
  }
  return out;
}

export function flyer(o: Opts, m: Measure): Flyer {
  const [W, H] = PAPER[o.paper];
  const tl = tabLayout(o.paper, o.tabs, o.tabH);
  if (tl.error) return { ops: [], W, H, tabW: tl.tabW, overflow: false, error: tl.error, lines: 0 };
  const ops: Op[] = [];
  const cw = W - 2 * MARGIN, stripTop = H - MARGIN - o.tabH, bodyBottom = stripTop - 6;
  let y = MARGIN, overflow = false, lines = 0;
  const text = (x: number, yy: number, size: number, bold: boolean, t: string, anchor: 'start' | 'middle' = 'start', grey = 0.05) => ops.push({ k: 'text', x, y: yy, size, bold, text: t, anchor, rot: 0, grey });
  // Headline: biggest size that fits in at most 2 lines.
  if (o.headline.trim()) {
    let size = 60, hl: string[] = [];
    for (; size >= 22; size -= 2) { hl = wrap(o.headline.trim(), size, true, cw, m); if (hl.length <= 2) break; }
    if (hl.length > 2) { hl = hl.slice(0, 2); overflow = true; }
    for (const l of hl) { y += size * PT * 0.8; text(W / 2, y, size, true, l, 'middle'); y += size * PT * 0.3; lines++; }
    y += 2;
  }
  if (o.sub.trim()) {
    let size = 24, sl = wrap(o.sub.trim(), size, false, cw, m);
    while (sl.length > 2 && size > 12) { size -= 2; sl = wrap(o.sub.trim(), size, false, cw, m); }
    for (const l of sl.slice(0, 2)) { y += size * PT * 0.85; text(W / 2, y, size, false, l, 'middle', 0.2); y += size * PT * 0.35; lines++; }
    y += 3;
  }
  if (o.photo && o.photo.w > 0 && o.photo.h > 0) {
    const maxH = Math.min(70, (bodyBottom - y) * 0.4), maxW = cw * 0.8;
    const s = Math.min(maxW / o.photo.w, maxH / o.photo.h), w = o.photo.w * s, h = o.photo.h * s;
    if (h > 15) { ops.push({ k: 'img', x: (W - w) / 2, y, w, h }); y += h + 5; }
  }
  // Body, details and contact share what is left: shrink the body text until everything fits.
  const dl = o.details.trim(), ct = o.contact.trim();
  const rest = (bs: number) => {
    const b = o.body.trim() ? wrap(o.body.trim(), bs, false, cw, m) : [];
    const d = dl ? wrap(dl, bs + 4, true, cw, m) : [];
    const c = ct ? wrap(ct, bs + 6, true, cw, m) : [];
    const h = (b.length * bs * 1.35 + (d.length ? 4 + d.length * (bs + 4) * 1.35 : 0) + (c.length ? 5 + c.length * (bs + 6) * 1.35 : 0)) * PT;
    return { b, d, c, h };
  };
  let bs = 26, r = rest(bs);
  while (r.h > bodyBottom - y && bs > 9) { bs -= 1; r = rest(bs); }
  if (r.h > bodyBottom - y) overflow = true;
  for (const l of r.b) { y += bs * 1.35 * PT; if (l) text(MARGIN, y, bs, false, l); lines++; }
  if (r.d.length) { y += 4; for (const l of r.d) { y += (bs + 4) * 1.35 * PT; text(MARGIN, y, bs + 4, true, l); lines++; } }
  if (r.c.length) { y += 5; for (const l of r.c) { y += (bs + 6) * 1.35 * PT; text(W / 2, y, bs + 6, true, l, 'middle'); lines++; } }
  // Tear-off strip.
  ops.push({ k: 'line', x1: MARGIN, y1: stripTop, x2: W - MARGIN, y2: stripTop, dash: true });
  for (let i = 1; i < o.tabs; i++) { const x = MARGIN + i * tl.tabW; ops.push({ k: 'line', x1: x, y1: stripTop, x2: x, y2: stripTop + o.tabH, dash: true }); }
  const tl2 = o.tabText.replace(/\r/g, '').split('\n').map((s) => s.trim()).filter(Boolean).slice(0, 2);
  if (tl2.length) {
    const n = tl2.length, maxLen = o.tabH - 8;
    let size = Math.min(12, (tl.tabW / n) / PT * 0.6);
    for (const t of tl2) while (size > 5 && m(t, size, false) > maxLen) size -= 0.5;
    if (size < 5) overflow = true;
    for (let i = 0; i < o.tabs; i++) {
      const cx = MARGIN + (i + 0.5) * tl.tabW;
      tl2.forEach((t, j) => {
        const x = cx + (j - (n - 1) / 2) * (size * PT * 1.25) + size * PT * 0.3;
        ops.push({ k: 'text', x, y: H - MARGIN - 4, size, bold: j === n - 1 && n > 1, text: t, anchor: 'start', rot: 90, grey: 0.05 });
      });
    }
  }
  return { ops, W, H, tabW: tl.tabW, overflow, lines };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** SVG preview in millimetres. Photo, if any, is drawn from the given data URL. */
export function toSvg(f: Flyer, photoUrl = ''): string {
  const out = [`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${f.W} ${f.H}" width="100%" font-family="Helvetica, Arial, sans-serif"><rect width="${f.W}" height="${f.H}" fill="#fff"/>`];
  for (const o of f.ops) {
    if (o.k === 'line') out.push(`<line x1="${o.x1}" y1="${o.y1}" x2="${o.x2}" y2="${o.y2}" stroke="#777" stroke-width="0.3"${o.dash ? ' stroke-dasharray="2 1.5"' : ''}/>`);
    else if (o.k === 'img') { if (photoUrl) out.push(`<image href="${photoUrl}" x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" preserveAspectRatio="xMidYMid meet"/>`); }
    else { const c = Math.round(o.grey * 255), fs = o.size * PT; out.push(`<text x="${o.x.toFixed(2)}" y="${o.y.toFixed(2)}" font-size="${fs.toFixed(2)}" font-weight="${o.bold ? 700 : 400}" fill="rgb(${c},${c},${c})" text-anchor="${o.anchor}"${o.rot ? ` transform="rotate(-90 ${o.x.toFixed(2)} ${o.y.toFixed(2)})"` : ''}>${esc(o.text)}</text>`); }
  }
  out.push('</svg>');
  return out.join('');
}

// ---- Browser/PDF side (pdf-lib is loaded only when needed) ----
export async function pdfMeasure() {
  const { PDFDocument, StandardFonts } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const safe = (t: string) => { let s = ''; for (const ch of t) { if (ch === '\n') { s += ch; continue; } try { reg.widthOfTextAtSize(ch, 10); s += ch; } catch { /* unsupported */ } } return s; };
  const measure: Measure = (t, size, b) => (b ? bold : reg).widthOfTextAtSize(safe(t), size) * PT;
  return { measure, safe };
}

export async function flyerPdf(o: Opts, photoPng?: Uint8Array | null): Promise<{ bytes: Uint8Array; lost: string[]; flyer: Flyer }> {
  const { PDFDocument, StandardFonts, rgb, degrees } = await import('pdf-lib');
  const { pdfSafe } = await import('../resume/pdf.ts');
  const lost = new Set<string>();
  const clean = (t: string) => t.split('\n').map((l) => { const x = pdfSafe(l); x.lost.forEach((c) => lost.add(c)); return x.text; }).join('\n');
  const o2: Opts = { ...o, headline: clean(o.headline), sub: clean(o.sub), body: clean(o.body), details: clean(o.details), contact: clean(o.contact), tabText: clean(o.tabText) };
  const { measure } = await pdfMeasure();
  const f = flyer(o2, measure);
  if (f.error) throw new Error(f.error);
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const img = photoPng ? await doc.embedPng(photoPng) : null;
  const k = 1 / PT, page = doc.addPage([f.W * k, f.H * k]);
  for (const op of f.ops) {
    if (op.k === 'line') page.drawLine({ start: { x: op.x1 * k, y: (f.H - op.y1) * k }, end: { x: op.x2 * k, y: (f.H - op.y2) * k }, thickness: 0.6, color: rgb(0.45, 0.45, 0.45), dashArray: op.dash ? [4, 3] : undefined });
    else if (op.k === 'img') { if (img) page.drawImage(img, { x: op.x * k, y: (f.H - op.y - op.h) * k, width: op.w * k, height: op.h * k }); }
    else {
      const font = op.bold ? bold : reg, w = font.widthOfTextAtSize(op.text, op.size);
      const x0 = op.x * k - (op.anchor === 'middle' ? w / 2 : 0);
      page.drawText(op.text, { x: op.rot ? op.x * k : x0, y: (f.H - op.y) * k, size: op.size, font, color: rgb(op.grey, op.grey, op.grey), rotate: degrees(op.rot) });
    }
  }
  return { bytes: await doc.save(), lost: [...lost], flyer: f };
}
