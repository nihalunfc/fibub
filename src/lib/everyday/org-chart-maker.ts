// Org chart: parse "Name, Title, Manager[, Team]" lines or an indented list, lay out a tree, draw SVG. Plain TypeScript; the export helpers need a browser.
export type OrgNode = { id: number; name: string; title: string; team: string; parent: number; children: number[]; depth: number; x: number; y: number };
export type OrgChart = { nodes: OrgNode[]; warnings: string[]; teams: string[]; width: number; height: number; error?: string };
export const NW = 176, NH = 56, GX = 20, GY = 44, PAD = 20;
export const PALETTE: [string, string][] = [['#dbe8fb', '#1f5fae'], ['#fbe5c8', '#a85a00'], ['#d6f0de', '#146c34'], ['#f6d9e4', '#a3225e'], ['#e4dcf7', '#5b3ea8'], ['#d3eef2', '#0b6b7a'], ['#f3ecbd', '#7a6a00'], ['#e5e5e5', '#444444']];

type Row = { name: string; title: string; manager: string; team: string; depth: number };

const split = (l: string) => (l.includes('\t') ? l.split('\t') : l.split(',')).map((s) => s.trim());
export function parseRows(text: string): { rows: Row[]; mode: 'table' | 'indent'; warnings: string[] } {
  const warnings: string[] = [];
  const lines = text.replace(/\r/g, '').split('\n').filter((l) => l.trim() !== '');
  const indented = lines.some((l) => /^(\s+|[-*•]\s)/.test(l));
  const wide = lines.some((l) => split(l).length >= 3);
  if (!indented && wide) {
    let ls = lines;
    const h = split(lines[0]).map((s) => s.toLowerCase());
    if (h[0] === 'name' && h.some((c) => c.startsWith('manager') || c.startsWith('reports'))) ls = lines.slice(1);
    return { rows: ls.map((l) => { const f = split(l); return { name: f[0], title: f[1] || '', manager: f[2] || '', team: f[3] || '', depth: 0 }; }).filter((r) => r.name), mode: 'table', warnings };
  }
  const rows: Row[] = []; const stack: number[] = [];
  for (const l of lines) {
    const m = /^([\s]*)([-*•]\s+)?(.*)$/.exec(l.replace(/\t/g, '    '))!;
    const ind = m[1].length + (m[2] ? 2 : 0);
    while (stack.length && stack[stack.length - 1] >= ind) stack.pop();
    const depth = stack.length;
    stack.push(ind);
    const f = m[3].split(',').map((s) => s.trim());
    if (!f[0]) continue;
    rows.push({ name: f[0], title: f.slice(1).join(', '), manager: '', team: '', depth });
  }
  // managers from depth
  const last: string[] = [];
  for (const r of rows) { last[r.depth] = r.name; r.manager = r.depth > 0 ? last[r.depth - 1] || '' : ''; }
  return { rows, mode: 'indent', warnings };
}

export function build(text: string): OrgChart {
  const { rows, warnings } = parseRows(text);
  if (!rows.length) return { nodes: [], warnings, teams: [], width: 0, height: 0, error: 'Type or paste at least one person.' };
  if (rows.length > 500) return { nodes: [], warnings, teams: [], width: 0, height: 0, error: 'That is more than 500 people. Split the chart into departments.' };
  const nodes: OrgNode[] = rows.map((r, i) => ({ id: i, name: r.name, title: r.title, team: r.team, parent: -1, children: [], depth: 0, x: 0, y: 0 }));
  const byName = new Map<string, number>();
  rows.forEach((r, i) => { const k = r.name.toLowerCase(); if (byName.has(k)) warnings.push(`"${r.name}" appears twice: managers are matched to the first one.`); else byName.set(k, i); });
  rows.forEach((r, i) => {
    if (!r.manager) return;
    const p = byName.get(r.manager.toLowerCase());
    if (p === undefined) { warnings.push(`Manager "${r.manager}" of ${r.name} is not in the list, so ${r.name} is shown at the top.`); return; }
    if (p === i) { warnings.push(`${r.name} cannot manage themselves.`); return; }
    nodes[i].parent = p;
  });
  // break cycles
  for (const n of nodes) { const seen = new Set<number>(); let c = n.id; while (c !== -1 && !seen.has(c)) { seen.add(c); c = nodes[c].parent; } if (c !== -1) { warnings.push(`${n.name} is in a reporting loop, so ${n.name} is shown at the top.`); n.parent = -1; } }
  nodes.forEach((n) => { if (n.parent !== -1) nodes[n.parent].children.push(n.id); });
  const roots = nodes.filter((n) => n.parent === -1).map((n) => n.id);
  let leaf = 0, maxDepth = 0;
  const place = (id: number, d: number) => {
    const n = nodes[id]; n.depth = d; maxDepth = Math.max(maxDepth, d); n.y = PAD + d * (NH + GY);
    if (!n.children.length) { n.x = PAD + leaf * (NW + GX); leaf++; return; }
    n.children.forEach((c) => place(c, d + 1));
    n.x = (nodes[n.children[0]].x + nodes[n.children[n.children.length - 1]].x) / 2;
  };
  roots.forEach((r) => place(r, 0));
  // team: typed team, else the branch under the top person (or the person themself at the top)
  const branch = (n: OrgNode): string => { let c = n; while (c.parent !== -1 && nodes[c.parent].parent !== -1) c = nodes[c.parent]; return c.parent === -1 && n.id === c.id ? '' : c.name; };
  const anyTeam = nodes.some((n) => n.team);
  nodes.forEach((n) => { if (!n.team && !anyTeam) n.team = branch(n); });
  const teams = [...new Set(nodes.map((n) => n.team).filter(Boolean))];
  return { nodes, warnings, teams, width: PAD * 2 + leaf * (NW + GX) - GX, height: PAD * 2 + (maxDepth + 1) * NH + maxDepth * GY };
}

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s);
export function toSvg(c: OrgChart, opt: { colours: boolean } = { colours: true }): string {
  const { nodes, teams } = c;
  const legendH = opt.colours && teams.length ? 30 : 0;
  const H = c.height + legendH, W = Math.max(c.width, 200);
  const col = (n: OrgNode) => (opt.colours && n.team ? PALETTE[teams.indexOf(n.team) % PALETTE.length] : ['#ffffff', '#111111']);
  const out: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif">`, `<rect width="${W}" height="${H}" fill="#ffffff"/>`];
  for (const n of nodes) {
    if (n.parent === -1) continue;
    const p = nodes[n.parent], x1 = p.x + NW / 2, y1 = p.y + NH, x2 = n.x + NW / 2, y2 = n.y, ym = y1 + GY / 2;
    out.push(`<path d="M${x1} ${y1} V${ym} H${x2} V${y2}" fill="none" stroke="#777777" stroke-width="1.5"/>`);
  }
  for (const n of nodes) {
    const [f, s] = col(n);
    out.push(`<g class="node"><title>${esc(n.name)}${n.title ? ', ' + esc(n.title) : ''}</title><rect x="${n.x}" y="${n.y}" width="${NW}" height="${NH}" rx="8" fill="${f}" stroke="${s}" stroke-width="1.5"/>`,
      `<text x="${n.x + NW / 2}" y="${n.y + (n.title ? 24 : 33)}" text-anchor="middle" font-size="14" font-weight="700" fill="#111111">${esc(cut(n.name, 24))}</text>`,
      n.title ? `<text x="${n.x + NW / 2}" y="${n.y + 42}" text-anchor="middle" font-size="12" fill="#333333">${esc(cut(n.title, 28))}</text>` : '', '</g>');
  }
  if (legendH) {
    let x = PAD; const y = c.height - PAD / 2 + 8;
    teams.forEach((t, i) => { const [f, s] = PALETTE[i % PALETTE.length]; out.push(`<rect x="${x}" y="${y}" width="14" height="14" rx="3" fill="${f}" stroke="${s}"/><text x="${x + 20}" y="${y + 12}" font-size="12" fill="#111111">${esc(cut(t, 20))}</text>`); x += 40 + Math.min(t.length, 20) * 6.6; });
  }
  out.push('</svg>');
  return out.join('\n');
}

// Browser helpers shared with the flowchart maker.
export function svgSize(svg: string): { w: number; h: number } {
  const m = /width="(\d+(?:\.\d+)?)" height="(\d+(?:\.\d+)?)"/.exec(svg);
  return { w: m ? +m[1] : 400, h: m ? +m[2] : 300 };
}
export async function svgToPng(svg: string, scale = 2): Promise<Blob> {
  const { w, h } = svgSize(svg);
  const sc = Math.min(scale, 8000 / Math.max(w, h));
  const url = URL.createObjectURL(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }));
  try {
    const img = new Image();
    await new Promise<void>((res, rej) => { img.onload = () => res(); img.onerror = () => rej(new Error('image')); img.src = url; });
    const c = document.createElement('canvas'); c.width = Math.round(w * sc); c.height = Math.round(h * sc);
    const ctx = c.getContext('2d')!; ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, c.width, c.height); ctx.drawImage(img, 0, 0, c.width, c.height);
    return await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('png'))), 'image/png'));
  } finally { URL.revokeObjectURL(url); }
}
export async function svgToPdf(svg: string): Promise<Uint8Array> {
  const { PDFDocument } = await import('pdf-lib');
  const { w, h } = svgSize(svg);
  const png = new Uint8Array(await (await svgToPng(svg, 2)).arrayBuffer());
  const doc = await PDFDocument.create(); const img = await doc.embedPng(png);
  const k = 0.75, m = 24; // pixels to points
  const page = doc.addPage([w * k + 2 * m, h * k + 2 * m]);
  page.drawImage(img, { x: m, y: m, width: w * k, height: h * k });
  return doc.save();
}
