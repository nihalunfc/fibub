// Seating chart maker: guests, keep-apart pairs, automatic seating, conflict checks and a PDF with pdf-lib.
import { PDFDocument, StandardFonts, rgb } from 'pdf-lib';
import { pdfSafe } from '../resume/pdf';

export type Guest = { name: string; group: string };
export type Plan = { tables: (number | null)[][] }; // guest index or null for each seat

/** One guest per line; "Name | group" adds a group. Duplicates are kept (two Johns are two people). */
export function parseGuests(text: string): Guest[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => {
    const [n, ...g] = l.split('|'); return { name: n.trim(), group: g.join('|').trim() };
  }).filter((g) => g.name);
}
/** One pair per line: "Ann + Bob" or "Ann / Bob". Returns pairs of guest indexes. */
export function parseApart(text: string, guests: Guest[]): [number, number][] {
  const find = (s: string) => guests.findIndex((g) => g.name.toLowerCase() === s.trim().toLowerCase());
  const out: [number, number][] = [];
  for (const l of text.split(/\r?\n/)) { const p = l.split(/\s+[+/&]\s+|\s*\+\s*/); if (p.length < 2) continue; const a = find(p[0]), b = find(p[1]); if (a >= 0 && b >= 0 && a !== b) out.push([a, b]); }
  return out;
}
export const emptyPlan = (tables: number, seats: number): Plan => ({ tables: Array.from({ length: tables }, () => Array(seats).fill(null)) });

export function resize(plan: Plan, tables: number, seats: number, guests: number): Plan {
  const t = Array.from({ length: tables }, (_, i) => Array.from({ length: seats }, (_, j) => plan.tables[i]?.[j] ?? null));
  return { tables: t.map((r) => r.map((g) => (g !== null && g < guests ? g : null))) };
}
export const seated = (p: Plan) => new Set(p.tables.flat().filter((g): g is number => g !== null));

export function conflicts(p: Plan, apart: [number, number][]): [number, number, number][] {
  const out: [number, number, number][] = [];
  p.tables.forEach((t, ti) => apart.forEach(([a, b]) => { if (t.includes(a) && t.includes(b)) out.push([a, b, ti]); }));
  return out;
}

/** Seats everyone who is not seated yet: same group together, keep-apart pairs at different tables where possible. Returns how many could not be seated. */
export function autoSeat(p: Plan, guests: Guest[], apart: [number, number][]): { plan: Plan; left: number } {
  const plan: Plan = { tables: p.tables.map((t) => [...t]) };
  const done = seated(plan);
  const groups = new Map<string, number[]>();
  guests.forEach((g, i) => { if (!done.has(i)) (groups.get(g.group) ?? groups.set(g.group, []).get(g.group)!).push(i); });
  const order = [...groups.entries()].sort((a, b) => (a[0] === '' ? 1 : 0) - (b[0] === '' ? 1 : 0) || b[1].length - a[1].length).flatMap(([, l]) => l);
  let left = 0;
  for (const gi of order) {
    let best = -1, bestScore = -Infinity, bestClash = true;
    plan.tables.forEach((t, ti) => {
      const free = t.filter((x) => x === null).length; if (!free) return;
      const clash = apart.some(([a, b]) => (a === gi && t.includes(b)) || (b === gi && t.includes(a)));
      const same = guests[gi].group ? t.filter((x) => x !== null && guests[x].group === guests[gi].group).length : 0;
      const score = same * 100 + free - ti * 0.001;
      if ((bestClash && !clash) || (clash === bestClash && score > bestScore)) { best = ti; bestScore = score; bestClash = clash; }
    });
    if (best < 0) { left++; continue; }
    const seat = plan.tables[best].indexOf(null); plan.tables[best][seat] = gi;
  }
  return { plan, left };
}

/** Everyone in alphabetical order with their table. */
export function alphabetical(p: Plan, guests: Guest[]): { name: string; table: number | null }[] {
  const at = new Map<number, number>(); p.tables.forEach((t, ti) => t.forEach((g) => g !== null && at.set(g, ti + 1)));
  return guests.map((g, i) => ({ name: g.name, table: at.get(i) ?? null })).sort((a, b) => a.name.localeCompare(b.name, undefined, { sensitivity: 'base' }));
}

export async function seatingPdf(title: string, p: Plan, guests: Guest[], paper: 'a4' | 'letter'): Promise<{ bytes: Uint8Array; lost: string[] }> {
  const doc = await PDFDocument.create();
  const reg = await doc.embedFont(StandardFonts.Helvetica), bold = await doc.embedFont(StandardFonts.HelveticaBold);
  const lost = new Set<string>();
  const safe = (t: string) => { const x = pdfSafe(t); x.lost.forEach((c) => lost.add(c)); return x.text; };
  const [W, H] = paper === 'letter' ? [612, 792] : [595.28, 841.89], M = 48, ink = rgb(0.05, 0.05, 0.05), grey = rgb(0.45, 0.45, 0.45);
  let page = doc.addPage([W, H]), y = H - M;
  const fit = (t: string, f: typeof reg, s: number, w: number) => { let x = safe(t); while (x.length > 1 && f.widthOfTextAtSize(x, s) > w) x = x.slice(0, -1); return x; };
  const need = (h: number) => { if (y - h < M) { page = doc.addPage([W, H]); y = H - M; } };
  const text = (t: string, s: number, b = false, x = M, c = ink) => { page.drawText(fit(t, b ? bold : reg, s, W - M - x), { x, y: y - s, size: s, font: b ? bold : reg, color: c }); y -= s * 1.5; };
  text(title || 'Seating chart', 22, true); y -= 4;
  text('Seating by table', 13, false, M, grey); y -= 6;
  const colW = (W - M * 2) / 2;
  const block = (ti: number) => { const t = p.tables[ti], names = t.map((g) => (g === null ? '' : guests[g].name)).filter(Boolean); return { t, names, h: 22 + Math.max(1, names.length) * 15 + 14 }; };
  for (let ti = 0; ti < p.tables.length; ti += 2) {
    const pair = [ti, ti + 1].filter((i) => i < p.tables.length).map(block), rowH = Math.max(...pair.map((x) => x.h));
    need(rowH);
    pair.forEach((bk, c) => {
      const x = M + c * colW; let yy = y;
      page.drawText(fit(`Table ${ti + c + 1}  (${bk.names.length} of ${bk.t.length} seats)`, bold, 12, colW - 10), { x, y: yy - 12, size: 12, font: bold, color: ink }); yy -= 22;
      (bk.names.length ? bk.names : ['(empty)']).forEach((n, i) => { page.drawText(fit(`${i + 1}. ${n}`, reg, 11, colW - 18), { x: x + 8, y: yy - 11, size: 11, font: reg, color: bk.names.length ? ink : grey }); yy -= 15; });
    });
    y -= rowH;
  }
  // alphabetical list on its own page
  page = doc.addPage([W, H]); y = H - M;
  text('Guest list, A to Z', 18, true); y -= 6;
  for (const r of alphabetical(p, guests)) { need(18); text(`${r.name}`, 11); page.drawText(r.table ? `Table ${r.table}` : 'not seated', { x: W - M - 90, y: y + 11 * 1.5 - 11, size: 11, font: reg, color: r.table ? ink : grey }); }
  page.drawText('fibub.com', { x: M, y: 20, size: 8, font: reg, color: grey });
  return { bytes: await doc.save(), lost: [...lost] };
}
