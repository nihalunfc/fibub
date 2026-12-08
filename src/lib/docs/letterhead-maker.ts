// Letterhead maker: one A4 / Letter page with a header (logo, name, address, contact, colour line) and a footer, as PDF (pdf-lib) and Word (.docx, header and footer parts).
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { zipSync, strToU8 } from 'fflate';
import { pdfSafe } from '../resume/pdf';

export type Logo = { bytes: Uint8Array; w: number; h: number }; // PNG
export type Letterhead = { name: string; tagline: string; address: string; phone: string; email: string; web: string; color: string; layout: 'left' | 'center'; paper: 'a4' | 'letter'; footer: string; logo?: Logo | null; font: 'sans' | 'serif' };

export const PAPER_MM = { a4: [210, 297], letter: [215.9, 279.4] } as const;
const PT = 25.4 / 72, pt = (mm: number) => mm / PT;
export const cleanHex = (h: string) => (/^#?[0-9a-f]{6}$/i.test(h.trim()) ? h.trim().replace('#', '').toLowerCase() : '1f5fae');
const rgbOf = (h: string) => { const n = parseInt(cleanHex(h), 16); return rgb((n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255); };
const lines = (s: string) => s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean);

/** Address lines then one line of phone, email and web joined with a middle dot. */
export function headerText(l: Letterhead): { address: string[]; contact: string } {
  return { address: lines(l.address), contact: [l.phone, l.email, l.web].map((x) => x.trim()).filter(Boolean).join('  ·  ') };
}
export const isBlank = (l: Letterhead) => !l.name.trim() && !l.address.trim() && !l.phone.trim() && !l.email.trim() && !l.web.trim() && !l.logo;
/** Logo size in mm: at most 18 mm tall and 45 mm wide. */
export function logoMm(logo: Logo): { w: number; h: number } {
  const s = Math.min(18 / logo.h, 45 / logo.w); return { w: logo.w * s, h: logo.h * s };
}

export async function letterheadPdf(l: Letterhead): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const doc = await PDFDocument.create();
  const serif = l.font === 'serif';
  const reg = await doc.embedFont(serif ? StandardFonts.TimesRoman : StandardFonts.Helvetica), bold = await doc.embedFont(serif ? StandardFonts.TimesRomanBold : StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const [Wm, Hm] = PAPER_MM[l.paper], W = pt(Wm), H = pt(Hm), M = pt(18), tw = W - 2 * M;
  const page = doc.addPage([W, H]);
  const col = rgbOf(l.color), grey = rgb(0.3, 0.3, 0.3);
  const fit = (t: string, f: typeof reg, size: number, w: number) => { let x = safe(t); while (x.length > 1 && f.widthOfTextAtSize(x, size) > w) x = x.slice(0, -1); return x; };
  const center = l.layout === 'center';
  const img = l.logo ? await doc.embedPng(l.logo.bytes) : null;
  const lg = l.logo ? logoMm(l.logo) : null, lw = lg ? pt(lg.w) : 0, lh = lg ? pt(lg.h) : 0;
  let y = H - M;
  const { address, contact } = headerText(l);
  const textLeft = center || !img ? M : M + lw + pt(5), textW = W - M - textLeft;
  const draw = (t: string, f: typeof reg, size: number, color: ReturnType<typeof rgb>, x0: number, w: number, dy: number) => {
    const s = fit(t, f, size, w), tx = center ? x0 + (w - f.widthOfTextAtSize(s, size)) / 2 : x0;
    page.drawText(s, { x: tx, y: y - dy, size, font: f, color });
  };
  if (center) {
    if (img) { page.drawImage(img, { x: (W - lw) / 2, y: y - lh, width: lw, height: lh }); y -= lh + pt(4); }
    if (l.name.trim()) { draw(l.name.trim(), bold, 20, col, M, tw, 20); y -= 25; }
    if (l.tagline.trim()) { draw(l.tagline.trim(), reg, 10, grey, M, tw, 10); y -= 14; }
    for (const a of address) { draw(a, reg, 9, grey, M, tw, 9); y -= 12; }
    if (contact) { draw(contact, reg, 9, grey, M, tw, 9); y -= 12; }
  } else {
    const top = y; let ty = y;
    y = ty;
    if (l.name.trim()) { page.drawText(fit(l.name.trim(), bold, 20, textW), { x: textLeft, y: y - 20, size: 20, font: bold, color: col }); y -= 25; }
    if (l.tagline.trim()) { page.drawText(fit(l.tagline.trim(), reg, 10, textW), { x: textLeft, y: y - 10, size: 10, font: reg, color: grey }); y -= 14; }
    for (const a of address) { page.drawText(fit(a, reg, 9, textW), { x: textLeft, y: y - 9, size: 9, font: reg, color: grey }); y -= 12; }
    if (contact) { page.drawText(fit(contact, reg, 9, textW), { x: textLeft, y: y - 9, size: 9, font: reg, color: grey }); y -= 12; }
    if (img) { page.drawImage(img, { x: M, y: top - lh, width: lw, height: lh }); y = Math.min(y, top - lh); }
  }
  y -= pt(3);
  page.drawLine({ start: { x: M, y }, end: { x: W - M, y }, thickness: 1.5, color: col });
  if (l.footer.trim()) {
    const fl = lines(l.footer).slice(0, 3);
    const fy = pt(14) + (fl.length - 1) * 11;
    page.drawLine({ start: { x: M, y: fy + 12 }, end: { x: W - M, y: fy + 12 }, thickness: 0.5, color: col });
    fl.forEach((t, i) => { const s = fit(t, reg, 8, tw); page.drawText(s, { x: M + (tw - reg.widthOfTextAtSize(s, 8)) / 2, y: fy - i * 11, size: 8, font: reg, color: grey }); });
  }
  doc.setTitle(`${safe(l.name.trim() || 'Letterhead')} letterhead`);
  return { bytes: await doc.save(), lost: [...lost] };
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, '');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const EMU = 36000; // per mm

/** A .docx whose header holds the logo, name, address and contact and whose footer holds the footer text, so every page of a letter typed into it carries them. */
export function letterheadDocx(l: Letterhead): Uint8Array {
  const font = l.font === 'serif' ? 'Times New Roman' : 'Calibri';
  const col = cleanHex(l.color), jc = l.layout === 'center' ? 'center' : 'left';
  const [Wm, Hm] = PAPER_MM[l.paper], pw = Math.round(Wm / 25.4 * 1440), ph = Math.round(Hm / 25.4 * 1440);
  const run = (t: string, p = '') => `<w:r><w:rPr>${p}</w:rPr><w:t xml:space="preserve">${esc(t)}</w:t></w:r>`;
  const para = (inner: string, extra = '') => `<w:p><w:pPr><w:spacing w:before="0" w:after="0"/><w:jc w:val="${jc}"/>${extra}</w:pPr>${inner}</w:p>`;
  const { address, contact } = headerText(l);
  let hdr = '';
  if (l.logo) {
    const g = logoMm(l.logo), cx = Math.round(g.w * EMU), cy = Math.round(g.h * EMU);
    hdr += para(`<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="1" name="Logo" descr="Logo"/><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="1" name="logo.png"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rId1"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`);
  }
  if (l.name.trim()) hdr += para(run(l.name.trim(), `<w:b/><w:color w:val="${col}"/><w:sz w:val="40"/>`));
  if (l.tagline.trim()) hdr += para(run(l.tagline.trim(), '<w:color w:val="4D4D4D"/><w:sz w:val="20"/>'));
  for (const a of address) hdr += para(run(a, '<w:color w:val="4D4D4D"/><w:sz w:val="18"/>'));
  const rule = `<w:pBdr><w:bottom w:val="single" w:sz="12" w:space="4" w:color="${col}"/></w:pBdr>`;
  hdr += para(contact ? run(contact, '<w:color w:val="4D4D4D"/><w:sz w:val="18"/>') : '', rule);
  const ftr = (lines(l.footer).slice(0, 3).map((t) => `<w:p><w:pPr><w:spacing w:after="0"/><w:jc w:val="center"/></w:pPr>${run(t, '<w:color w:val="4D4D4D"/><w:sz w:val="16"/>')}</w:p>`).join('')) || '<w:p/>';
  const document = `${XML}<w:document ${NS}><w:body><w:p/><w:sectPr><w:headerReference w:type="default" r:id="rId10"/><w:footerReference w:type="default" r:id="rId11"/><w:pgSz w:w="${pw}" w:h="${ph}"/><w:pgMar w:top="2400" w:right="1020" w:bottom="1300" w:left="1020" w:header="720" w:footer="500" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const styles = `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="${font}" w:hAnsi="${font}" w:cs="${font}"/><w:sz w:val="22"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style></w:styles>`;
  const R = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships';
  return zipSync({
    '[Content_Types].xml': strToU8(`${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Default Extension="png" ContentType="image/png"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/header1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.header+xml"/><Override PartName="/word/footer1.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footer+xml"/></Types>`),
    '_rels/.rels': strToU8(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/officeDocument" Target="word/document.xml"/></Relationships>`),
    'word/_rels/document.xml.rels': strToU8(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/styles" Target="styles.xml"/><Relationship Id="rId10" Type="${R}/header" Target="header1.xml"/><Relationship Id="rId11" Type="${R}/footer" Target="footer1.xml"/></Relationships>`),
    ...(l.logo ? { 'word/_rels/header1.xml.rels': strToU8(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="${R}/image" Target="media/logo.png"/></Relationships>`), 'word/media/logo.png': l.logo.bytes } : {}),
    'word/document.xml': strToU8(document),
    'word/styles.xml': strToU8(styles),
    'word/header1.xml': strToU8(`${XML}<w:hdr ${NS}>${hdr}</w:hdr>`),
    'word/footer1.xml': strToU8(`${XML}<w:ftr ${NS}>${ftr}</w:ftr>`),
  }, { level: 6 });
}
