// Rent receipts: months, wording, the PAN and revenue-stamp checks, and the PDF. No DOM except the download in the page.
import { fmt } from '../docs/invoice';
import { currencyOf, moneyWords } from '../docs/numwords';
import { pdfSafe } from '../resume/pdf';

export interface RentInput { landlord: string; landAddr: string; pan: string; tenant: string; property: string; amount: number; cur: string; mode: string; from: string; to: string; dateRule: 'end' | 'start' | 'none'; prefix: string }
export interface Receipt { no: string; month: string; date: string; sentence: string; amountText: string; words: string }
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
export const PAN_RE = /^[A-Z]{5}[0-9]{4}[A-Z]$/;
export const PAN_LIMIT = 100000; // INR a year
export const STAMP_LIMIT = 5000; // INR, cash

export function months(from: string, to: string, cap = 60): { y: number; m: number }[] {
  const f = /^(\d{4})-(\d{2})$/.exec(from), t = /^(\d{4})-(\d{2})$/.exec(to);
  if (!f || !t) return [];
  let y = +f[1], m = +f[2];
  const out: { y: number; m: number }[] = [];
  while ((y < +t[1] || (y === +t[1] && m <= +t[2])) && out.length < cap) { out.push({ y, m }); if (++m > 12) { m = 1; y++; } }
  return out;
}
const dmy = (y: number, m: number, d: number) => `${d} ${MONTHS[m - 1].slice(0, 3)} ${y}`;

export function needsPan(amount: number, cur: string) { return cur === 'INR' && amount * 12 > PAN_LIMIT; }
export function needsStamp(amount: number, cur: string, mode: string) { return cur === 'INR' && mode.toLowerCase() === 'cash' && amount > STAMP_LIMIT; }

export function receipts(i: RentInput): Receipt[] {
  const cents = Math.round(i.amount * 100);
  if (!(cents > 0)) return [];
  const c = currencyOf(i.cur);
  const words = moneyWords(`${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`, c.code, c.indian ? 'indian' : 'intl');
  const amountText = fmt(cents, i.cur);
  const tenant = i.tenant.trim() || '__________', prop = i.property.trim() || '__________';
  return months(i.from, i.to).map(({ y, m }, k) => {
    const month = `${MONTHS[m - 1]} ${y}`;
    const date = i.dateRule === 'none' ? '' : i.dateRule === 'start' ? dmy(y, m, 1) : dmy(y, m, new Date(Date.UTC(y, m, 0)).getUTCDate());
    return {
      no: `${i.prefix.trim() || 'RR'}-${String(k + 1).padStart(2, '0')}`, month, date, amountText, words,
      sentence: `Received ${amountText} (${words}) from ${tenant} as rent for the property at ${prop} for the month of ${month}${i.mode.trim() ? `, paid by ${i.mode.trim()}` : ''}.`,
    };
  });
}

export async function rentPdf(i: RentInput): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const { PDFDocument, StandardFonts, rgb } = await import('pdf-lib');
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const [W, H] = i.cur === 'USD' || i.cur === 'CAD' ? [612, 792] : [595.28, 841.89];
  const M = 50, width = W - M * 2, per = 3, blockH = (H - M * 2) / per;
  const ink = rgb(0.07, 0.09, 0.15), muted = rgb(0.35, 0.38, 0.45), line = rgb(0.75, 0.77, 0.8);
  const lost = new Set<string>();
  const safe = (s: string) => { const x = pdfSafe(s); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const rs = receipts(i);
  const stamp = needsStamp(i.amount, i.cur, i.mode);
  let page = doc.addPage([W, H]);
  const wrap = (text: string, font: typeof reg, size: number, w: number) => {
    const out: string[] = []; let ln = '';
    for (const word of text.split(/\s+/).filter(Boolean)) { const t = ln ? `${ln} ${word}` : word; if (font.widthOfTextAtSize(t, size) <= w || !ln) ln = t; else { out.push(ln); ln = word; } }
    if (ln) out.push(ln); return out;
  };
  rs.forEach((r, k) => {
    if (k % per === 0 && k > 0) page = doc.addPage([W, H]);
    let y = H - M - (k % per) * blockH;
    const put = (s: string, x: number, size = 10, font = reg, color = ink, right = false) => { const t = safe(s); page.drawText(t, { x: right ? x - font.widthOfTextAtSize(t, size) : x, y: y - size, size, font, color }); };
    const para = (s: string, size = 10, font = reg, color = ink, w = width) => { for (const l of wrap(safe(s), font, size, w)) { page.drawText(l, { x: M, y: y - size, size, font, color }); y -= size * 1.4; } };
    put('RENT RECEIPT', M, 15, bold); put(`Month: ${r.month}`, W - M, 11, bold, ink, true); y -= 22;
    put(r.no ? `Receipt no. ${r.no}` : '', M, 9.5, reg, muted); if (r.date) put(`Date: ${r.date}`, W - M, 9.5, reg, muted, true); y -= 20;
    para(r.sentence, 11); y -= 4;
    para(`Landlord: ${i.landlord.trim() || '__________'}${i.landAddr.trim() ? ', ' + i.landAddr.trim().replace(/\s*\n\s*/g, ', ') : ''}`, 9.5, reg, muted);
    if (i.pan.trim()) para(`Landlord PAN: ${i.pan.trim().toUpperCase()}`, 9.5, reg, muted);
    const by = y - 6;
    if (stamp) { page.drawRectangle({ x: M, y: by - 40, width: 64, height: 40, borderColor: muted, borderWidth: 0.6 }); page.drawText('Revenue', { x: M + 14, y: by - 20, size: 8, font: reg, color: muted }); page.drawText('stamp', { x: M + 18, y: by - 30, size: 8, font: reg, color: muted }); }
    page.drawLine({ start: { x: W - M - 150, y: by - 28 }, end: { x: W - M, y: by - 28 }, thickness: 0.6, color: muted });
    page.drawText('Signature of landlord', { x: W - M - 150, y: by - 40, size: 9, font: reg, color: muted });
    if (k % per !== per - 1 && k < rs.length - 1) page.drawLine({ start: { x: M, y: H - M - ((k % per) + 1) * blockH + 6 }, end: { x: W - M, y: H - M - ((k % per) + 1) * blockH + 6 }, thickness: 0.5, color: line });
  });
  if (!rs.length) page.drawText('Enter a monthly rent to make receipts.', { x: M, y: H - M - 12, size: 11, font: reg });
  doc.setTitle('Rent receipts');
  return { bytes: await doc.save(), lost: [...lost] };
}
