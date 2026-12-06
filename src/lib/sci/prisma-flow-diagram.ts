// PRISMA 2020 flow diagram: the arithmetic, the warnings and a drawing as plain shapes (boxes, text, arrows) that the page turns
// into SVG, PNG and PDF. The layout is fibub's own; it follows the numbers and wording of the PRISMA 2020 flow diagram
// (Page MJ et al. BMJ 2021;372:n71) for new reviews, databases and registers only, and the version with other sources.
export type Item = { name: string; n: number | null };
export type Model = {
  variant: 'db' | 'other';
  databases: Item[]; registers: Item[];
  duplicates: number | null; automation: number | null; otherRemoved: number | null;
  screenExcluded: number | null; notRetrieved: number | null; reasons: Item[];
  otherSources: Item[]; otherSought: number | null; otherNotRetrieved: number | null; otherReasons: Item[];
  studies: number | null;
};
export const emptyModel = (): Model => ({ variant: 'db', databases: [{ name: 'Database 1', n: null }], registers: [], duplicates: null, automation: null, otherRemoved: null, screenExcluded: null, notRetrieved: null, reasons: [{ name: 'Reason 1', n: null }], otherSources: [{ name: 'Citation searching', n: null }], otherSought: null, otherNotRetrieved: null, otherReasons: [], studies: null });
export const exampleModel = (): Model => ({
  variant: 'db',
  databases: [{ name: 'PubMed', n: 412 }, { name: 'Embase', n: 530 }, { name: 'Scopus', n: 388 }], registers: [{ name: 'ClinicalTrials.gov', n: 64 }],
  duplicates: 421, automation: 35, otherRemoved: 10, screenExcluded: 870, notRetrieved: 4,
  reasons: [{ name: 'Wrong population', n: 18 }, { name: 'Wrong outcome', n: 11 }, { name: 'Conference abstract only', n: 7 }],
  otherSources: [{ name: 'Citation searching', n: 20 }, { name: 'Websites', n: 5 }], otherSought: 25, otherNotRetrieved: 2, otherReasons: [{ name: 'Wrong outcome', n: 3 }], studies: 16,
});
const z = (v: number | null) => (v === null || !isFinite(v) ? 0 : v);
const sum = (a: Item[]) => a.reduce((s, i) => s + z(i.n), 0);

export type Calc = {
  idDb: number; idReg: number; identified: number; removed: number; screened: number; sought: number; assessed: number; reasonsTotal: number; includedReports: number;
  otherIdentified: number; otherSoughtN: number; otherAssessed: number; otherReasonsTotal: number; otherIncluded: number; totalReports: number; warnings: string[];
};
export function compute(m: Model): Calc {
  const idDb = sum(m.databases), idReg = sum(m.registers), identified = idDb + idReg;
  const removed = z(m.duplicates) + z(m.automation) + z(m.otherRemoved), screened = identified - removed;
  const sought = screened - z(m.screenExcluded), assessed = sought - z(m.notRetrieved), reasonsTotal = sum(m.reasons), includedReports = assessed - reasonsTotal;
  const other = m.variant === 'other', otherIdentified = other ? sum(m.otherSources) : 0;
  const otherSoughtN = other ? (m.otherSought === null ? otherIdentified : m.otherSought) : 0, otherAssessed = other ? otherSoughtN - z(m.otherNotRetrieved) : 0;
  const otherReasonsTotal = other ? sum(m.otherReasons) : 0, otherIncluded = other ? otherAssessed - otherReasonsTotal : 0;
  const totalReports = includedReports + otherIncluded, w: string[] = [];
  const all = [...m.databases, ...m.registers, ...m.reasons, ...(other ? [...m.otherSources, ...m.otherReasons] : [])].map((i) => i.n);
  const singles: [string, number | null][] = [['Duplicate records removed', m.duplicates], ['Records marked as ineligible by automation tools', m.automation], ['Records removed for other reasons', m.otherRemoved], ['Records excluded', m.screenExcluded], ['Reports not retrieved', m.notRetrieved], ['Studies included', m.studies]];
  if (other) singles.push(['Other methods: reports sought', m.otherSought], ['Other methods: reports not retrieved', m.otherNotRetrieved]);
  for (const [l, v] of singles) if (v !== null && (v < 0 || !Number.isInteger(v))) w.push(`${l}: use a whole number of 0 or more.`);
  if (all.some((v) => v !== null && (v < 0 || !Number.isInteger(v)))) w.push('Counts in the lists must be whole numbers of 0 or more.');
  if (identified === 0) w.push('Type how many records each database or register gave to start the diagram.');
  if (removed > identified && identified > 0) w.push(`Records removed before screening (${removed}) are more than the records identified (${identified}).`);
  if (z(m.screenExcluded) > screened && screened >= 0 && identified > 0) w.push(`Records excluded (${z(m.screenExcluded)}) are more than the records screened (${screened}).`);
  if (z(m.notRetrieved) > sought && sought >= 0 && identified > 0) w.push(`Reports not retrieved (${z(m.notRetrieved)}) are more than the reports sought (${sought}).`);
  if (reasonsTotal > assessed && assessed >= 0 && identified > 0) w.push(`Reports excluded with reasons (${reasonsTotal}) are more than the reports assessed (${assessed}).`);
  if (other) {
    if (otherSoughtN > otherIdentified) w.push(`Other methods: reports sought (${otherSoughtN}) are more than the records identified (${otherIdentified}).`);
    if (z(m.otherNotRetrieved) > otherSoughtN) w.push(`Other methods: reports not retrieved (${z(m.otherNotRetrieved)}) are more than the reports sought (${otherSoughtN}).`);
    if (otherReasonsTotal > otherAssessed && otherAssessed >= 0) w.push(`Other methods: reports excluded (${otherReasonsTotal}) are more than the reports assessed (${otherAssessed}).`);
  }
  if (m.studies !== null && identified > 0 && totalReports >= 0 && m.studies > totalReports) w.push(`Studies included (${m.studies}) are more than the reports included (${totalReports}); a study has at least one report.`);
  if (m.studies === null && identified > 0) w.push('Type the number of studies included in the review (one study can have several reports).');
  if (m.studies !== null && totalReports > 0 && m.studies === 0) w.push('Reports were included but the number of studies is 0.');
  return { idDb, idReg, identified, removed, screened, sought, assessed, reasonsTotal, includedReports, otherIdentified, otherSoughtN, otherAssessed, otherReasonsTotal, otherIncluded, totalReports, warnings: w };
}

// ---------------- drawing ----------------
export type Shape =
  | { k: 'rect'; x: number; y: number; w: number; h: number; fill?: string; stroke?: string }
  | { k: 'text'; x: number; y: number; t: string; size: number; bold?: boolean; anchor?: 'start' | 'middle'; rot?: boolean; fill?: string }
  | { k: 'arrow'; x1: number; y1: number; x2: number; y2: number };
export type Measure = (t: string, size: number, bold: boolean) => number;
export const approxMeasure: Measure = (t, size, bold) => t.length * size * (bold ? 0.56 : 0.5);
const FS = 13, LH = 17, PAD = 9;
type Ln = { t: string; bold?: boolean; ind?: boolean };

/** Lays the diagram out. Returns the shapes and the drawing size in CSS pixels (1/96 inch). */
export function layout(m: Model, c: Calc, measure: Measure = approxMeasure): { w: number; h: number; shapes: Shape[]; summary: string } {
  const other = m.variant === 'other', S: Shape[] = [];
  const wrap = (t: string, maxW: number, bold = false): string[] => {
    const out: string[] = []; let line = '';
    for (const word of t.split(' ')) { const x = line ? `${line} ${word}` : word; if (measure(x, FS, bold) <= maxW || !line) line = x; else { out.push(line); line = word; } }
    if (line) out.push(line); return out;
  };
  const n = (v: number) => String(v);
  const BW = 290, RW = 320, GAP = 38, LAB = 34, X0 = LAB + 14;
  const colL = X0, colR = X0 + BW + GAP, colO = colR + RW + 56, colOR = colO + BW + GAP;
  // box content: lines of {text,bold}; the box height follows the wrapped text
  type Bx = { x: number; w: number; lines: Ln[]; y?: number; h?: number };
  const mk = (x: number, w: number, lines: Ln[]): Bx => {
    const wrapped: Ln[] = []; for (const l of lines) for (const p of wrap(l.t.replace(/n = ([\d?])/g, 'n\u00a0=\u00a0$1'), w - 2 * PAD - (l.ind ? 14 : 0), !!l.bold)) wrapped.push({ t: p, bold: l.bold, ind: l.ind });
    return { x, w, lines: wrapped, h: wrapped.length * LH + 2 * PAD - (LH - FS) + 2 };
  };
  const listLines = (head: string, items: Item[], total: number, empty: string): Ln[] => {
    const L: Ln[] = [{ t: `${head} (n = ${n(total)})`, bold: true }];
    if (!items.length) L.push({ t: empty }); for (const i of items) L.push({ t: `${i.name.trim() || 'Unnamed'} (n = ${n(z(i.n))})` });
    return L;
  };
  const idLines: Ln[] = [{ t: 'Records identified from:', bold: true }, { t: `Databases (n = ${n(c.idDb)})` }, ...m.databases.map((d) => ({ t: `${d.name.trim() || 'Unnamed'} (n = ${n(z(d.n))})`, ind: true })), { t: `Registers (n = ${n(c.idReg)})` }, ...m.registers.map((d) => ({ t: `${d.name.trim() || 'Unnamed'} (n = ${n(z(d.n))})`, ind: true }))];
  const rows: { l?: Bx; r?: Bx; ol?: Bx; or?: Bx }[] = [
    { l: mk(colL, BW, idLines), r: mk(colR, RW, [{ t: 'Records removed before screening:', bold: true }, { t: `Duplicate records removed (n = ${n(z(m.duplicates))})` }, { t: `Records marked as ineligible by automation tools (n = ${n(z(m.automation))})` }, { t: `Records removed for other reasons (n = ${n(z(m.otherRemoved))})` }]), ol: other ? mk(colO, BW, [{ t: 'Records identified from:', bold: true }, ...(m.otherSources.length ? m.otherSources.map((d) => ({ t: `${d.name.trim() || 'Unnamed'} (n = ${n(z(d.n))})` })) : [{ t: 'No other sources' }])]) : undefined },
    { l: mk(colL, BW, [{ t: `Records screened (n = ${n(c.screened)})` }]), r: mk(colR, RW, [{ t: `Records excluded (n = ${n(z(m.screenExcluded))})` }]) },
    { l: mk(colL, BW, [{ t: `Reports sought for retrieval (n = ${n(c.sought)})` }]), r: mk(colR, RW, [{ t: `Reports not retrieved (n = ${n(z(m.notRetrieved))})` }]), ol: other ? mk(colO, BW, [{ t: `Reports sought for retrieval (n = ${n(c.otherSoughtN)})` }]) : undefined, or: other ? mk(colOR, RW, [{ t: `Reports not retrieved (n = ${n(z(m.otherNotRetrieved))})` }]) : undefined },
    { l: mk(colL, BW, [{ t: `Reports assessed for eligibility (n = ${n(c.assessed)})` }]), r: mk(colR, RW, [{ t: `Reports excluded (n = ${n(c.reasonsTotal)}):`, bold: true }, ...(m.reasons.length ? m.reasons.map((d) => ({ t: `${d.name.trim() || 'Unnamed'} (n = ${n(z(d.n))})` })) : [{ t: 'No reasons listed' }])]), ol: other ? mk(colO, BW, [{ t: `Reports assessed for eligibility (n = ${n(c.otherAssessed)})` }]) : undefined, or: other ? mk(colOR, RW, [{ t: `Reports excluded (n = ${n(c.otherReasonsTotal)}):`, bold: true }, ...(m.otherReasons.length ? m.otherReasons.map((d) => ({ t: `${d.name.trim() || 'Unnamed'} (n = ${n(z(d.n))})` })) : [{ t: 'No reasons listed' }])]) : undefined },
  ];
  const V = 34; let y = 16; const ys: number[] = [];
  for (const r of rows) { const hs = [r.l, r.r, r.ol, r.or].filter(Boolean).map((b) => b!.h!); const h = Math.max(...hs); ys.push(y); for (const b of [r.l, r.r, r.ol, r.or]) if (b) { b.y = y; b.h = (b === r.r || b === r.or) && rows.indexOf(r) !== 3 ? b.h : (b === r.l || b === r.ol) ? h : b.h; } y += h + V; }
  // the included box
  const total = other ? colOR + RW - X0 : BW;
  const incW = other ? total : BW, incX = X0;
  const inc = mk(incX, incW, [{ t: `Studies included in review (n = ${m.studies === null ? '?' : n(m.studies)})` }, { t: `Reports of included studies (n = ${n(c.totalReports)})` }]); inc.y = y; inc.h = Math.max(inc.h!, 64);
  const bottom = y + inc.h!; const W = (other ? colOR + RW : colR + RW) + 20, H = bottom + 16;
  // draw
  const draw = (b: Bx) => {
    S.push({ k: 'rect', x: b.x, y: b.y!, w: b.w, h: b.h!, stroke: '#000', fill: '#fff' });
    b.lines.forEach((l, i) => S.push({ k: 'text', x: b.x + PAD + (l.ind ? 14 : 0), y: b.y! + PAD + FS * 0.85 + i * LH, t: l.t, size: FS, bold: l.bold }));
  };
  rows.forEach((r) => [r.l, r.r, r.ol, r.or].forEach((b) => b && draw(b))); draw(inc);
  const mid = (b: Bx) => b.x + b.w / 2;
  // down arrows in the main column: id -> screened -> sought -> assessed -> included
  const R = (i: number) => rows[i];
  S.push({ k: 'arrow', x1: mid(R(0).l!), y1: R(0).l!.y! + R(0).l!.h!, x2: mid(R(1).l!), y2: R(1).l!.y! });
  for (let i = 1; i < 3; i++) S.push({ k: 'arrow', x1: mid(R(i).l!), y1: R(i).l!.y! + R(i).l!.h!, x2: mid(R(i + 1).l!), y2: R(i + 1).l!.y! });
  S.push({ k: 'arrow', x1: mid(R(3).l!), y1: R(3).l!.y! + R(3).l!.h!, x2: other ? mid(R(3).l!) : mid(inc), y2: inc.y! });
  // sideways arrows to exclusion boxes
  const side = (a: Bx, b: Bx) => { const yy = a.y! + Math.min(a.h!, b.h!) / 2; S.push({ k: 'arrow', x1: a.x + a.w, y1: Math.min(yy, a.y! + a.h! / 2), x2: b.x, y2: Math.min(yy, a.y! + a.h! / 2) }); };
  // arrows go from the main box's right edge at its first-line height so they stay inside both boxes
  const sideFrom = (a: Bx, b: Bx) => { const yy = Math.min(a.y! + a.h! / 2, b.y! + b.h! - 8); S.push({ k: 'arrow', x1: a.x + a.w, y1: yy, x2: b.x, y2: yy }); };
  void side; for (let i = 0; i < 4; i++) { const r = R(i); if (r.l && r.r) sideFrom(r.l, r.r); }
  if (other) {
    S.push({ k: 'arrow', x1: mid(R(0).ol!), y1: R(0).ol!.y! + R(0).ol!.h!, x2: mid(R(2).ol!), y2: R(2).ol!.y! });
    S.push({ k: 'arrow', x1: mid(R(2).ol!), y1: R(2).ol!.y! + R(2).ol!.h!, x2: mid(R(3).ol!), y2: R(3).ol!.y! });
    for (const i of [2, 3]) sideFrom(R(i).ol!, R(i).or!);
    S.push({ k: 'arrow', x1: mid(R(3).ol!), y1: R(3).ol!.y! + R(3).ol!.h!, x2: mid(R(3).ol!), y2: inc.y! });
    S.push({ k: 'text', x: colL, y: 12, t: 'Identification of studies via databases and registers', size: 11, bold: true });
    S.push({ k: 'text', x: colO, y: 12, t: 'Identification of studies via other methods', size: 11, bold: true });
  }
  // phase labels on the left: Identification (row 0 and 1 top), Screening, Included
  const ph = (t: string, y0: number, y1: number) => { S.push({ k: 'rect', x: 4, y: y0, w: LAB - 6, h: y1 - y0, fill: '#e9e9e9', stroke: '#000' }); S.push({ k: 'text', x: 4 + (LAB - 6) / 2 + FS * 0.35, y: (y0 + y1) / 2, t, size: 12, bold: true, anchor: 'middle', rot: true }); };
  ph('Identification', ys[0], ys[0] + R(0).l!.h! + 0); ph('Screening', ys[1], ys[3] + R(3).l!.h!); ph('Included', inc.y!, inc.y! + inc.h!);
  return { w: Math.round(W), h: Math.round(H), shapes: S, summary: `${c.identified} records identified, ${c.screened} screened, ${c.assessed} reports assessed, ${m.studies ?? '?'} studies included` };
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
/** The drawing as an SVG document string. */
export function toSvg(d: { w: number; h: number; shapes: Shape[] }, title = 'PRISMA 2020 flow diagram'): string {
  const f = (v: number) => String(+v.toFixed(2));
  let s = `<svg xmlns="http://www.w3.org/2000/svg" width="${d.w}" height="${d.h}" viewBox="0 0 ${d.w} ${d.h}" font-family="Arial, Helvetica, sans-serif">\n<title>${esc(title)}</title>\n<defs><marker id="ah" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#000"/></marker></defs>\n<rect width="${d.w}" height="${d.h}" fill="#fff"/>\n`;
  for (const p of d.shapes) {
    if (p.k === 'rect') s += `<rect x="${f(p.x)}" y="${f(p.y)}" width="${f(p.w)}" height="${f(p.h)}" fill="${p.fill ?? 'none'}" stroke="${p.stroke ?? 'none'}" stroke-width="1.2"/>\n`;
    else if (p.k === 'arrow') s += `<line x1="${f(p.x1)}" y1="${f(p.y1)}" x2="${f(p.x2)}" y2="${f(p.y2)}" stroke="#000" stroke-width="1.2" marker-end="url(#ah)"/>\n`;
    else s += `<text x="${f(p.x)}" y="${f(p.y)}" font-size="${p.size}"${p.bold ? ' font-weight="bold"' : ''}${p.anchor === 'middle' ? ' text-anchor="middle"' : ''}${p.rot ? ` transform="rotate(-90 ${f(p.x)} ${f(p.y)})"` : ''} fill="#000" xml:space="preserve">${esc(p.t)}</text>\n`;
  }
  return s + '</svg>\n';
}
