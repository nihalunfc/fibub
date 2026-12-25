// Sankey diagram: parse rows of source, target, value; find loops; lay the nodes out in columns and relax their
// vertical positions (the same idea as d3-sankey, written from scratch); draw through the shared chart painter so the
// canvas, SVG and PDF are identical. Plain TypeScript, no DOM.
//   Column of a node ("justify"): the longest path from a source; nodes with no outgoing flow go to the last column.
//   Node height = value × ky, where value = max(total in, total out) and ky is the largest scale at which every column fits
//   its height with the padding between nodes (so one scale for the whole diagram, as in d3-sankey).
//   Relaxation: repeat (right to left, then left to right) moving each node towards the value-weighted mean of the centres
//   of the nodes it is linked to, by a shrinking fraction (0.99^iteration), and push overlapping nodes apart.
import type { Painter } from './plot';
import { num } from './num.ts';

export type Row = { source: string; target: string; value: number };
export type Link = { source: number; target: number; value: number; width: number; y0: number; y1: number };
export type SNode = { name: string; index: number; layer: number; value: number; valueIn: number; valueOut: number; x0: number; x1: number; y0: number; y1: number; out: number[]; inn: number[] };
export type Layout = { nodes: SNode[]; links: Link[]; layers: number; ky: number; width: number; height: number };
export type Align = 'justify' | 'left' | 'right';

/** Read rows. A header row (third cell not a number) is skipped. Rows with a blank name, or a value that is not above 0, are skipped and counted. */
export function parseRows(table: string[][]): { rows: Row[]; skipped: number; notes: string[] } {
  const notes: string[] = [];
  let t = table.filter((r) => r.some((c) => c.trim() !== ''));
  if (t.length && t[0].length >= 3 && !Number.isFinite(num(t[0][2]))) t = t.slice(1);
  const rows: Row[] = []; let skipped = 0;
  for (const r of t) {
    const s = (r[0] ?? '').trim(), d = (r[1] ?? '').trim(), v = num(r[2]);
    if (!s || !d || !Number.isFinite(v) || v <= 0) { skipped++; continue; }
    rows.push({ source: s, target: d, value: v });
  }
  if (skipped) notes.push(`${skipped} row${skipped === 1 ? ' was' : 's were'} skipped: each row needs a source, a target and a value above 0.`);
  if (!rows.length) throw new Error('No usable rows. Each row is: source, target, value (for example "Salaries, Costs, 250").');
  if (rows.length > 2000) throw new Error('That is more than 2,000 flows; a Sankey diagram with that many links cannot be read. Combine small flows into "Other".');
  return { rows, skipped, notes };
}

/** A loop (A → B → A) the layout cannot draw, as a list of names starting and ending with the same node; null if there is none. */
export function findCycle(rows: Row[]): string[] | null {
  const adj = new Map<string, string[]>();
  for (const r of rows) { if (!adj.has(r.source)) adj.set(r.source, []); adj.get(r.source)!.push(r.target); if (!adj.has(r.target)) adj.set(r.target, []); }
  const state = new Map<string, number>(); // 1 = on the current path, 2 = done
  const path: string[] = [];
  const visit = (n: string): string[] | null => {
    state.set(n, 1); path.push(n);
    for (const m of adj.get(n)!) {
      if (state.get(m) === 1) return [...path.slice(path.indexOf(m)), m];
      if (!state.has(m)) { const c = visit(m); if (c) return c; }
    }
    path.pop(); state.set(n, 2); return null;
  };
  for (const n of adj.keys()) if (!state.has(n)) { const c = visit(n); if (c) return c; }
  return null;
}

export const cycleMessage = (c: string[]) => c.length === 2
  ? `"${c[0]}" flows into itself. A Sankey diagram needs flows that only move forward; remove that row.`
  : `These rows form a loop: ${c.join(' → ')}. A Sankey diagram needs flows that only move forward, so no flow may lead back to where it started. Remove or reverse one of these rows (for example ${c[c.length - 2]} → ${c[c.length - 1]}).`;

export type LayoutOptions = { width: number; height: number; nodeWidth?: number; padding?: number; iterations?: number; align?: Align; order?: 'data' | 'size' };

export function layoutSankey(rows: Row[], o: LayoutOptions): Layout {
  const cyc = findCycle(rows);
  if (cyc) throw new Error(cycleMessage(cyc));
  const nw = o.nodeWidth ?? 15, pad = o.padding ?? 10, iters = o.iterations ?? 6, align = o.align ?? 'justify';
  const ids = new Map<string, number>(), nodes: SNode[] = [];
  const node = (name: string) => { let i = ids.get(name); if (i === undefined) { i = nodes.length; ids.set(name, i); nodes.push({ name, index: i, layer: 0, value: 0, valueIn: 0, valueOut: 0, x0: 0, x1: 0, y0: 0, y1: 0, out: [], inn: [] }); } return i; };
  const links: Link[] = rows.map((r, k) => { const s = node(r.source), t = node(r.target); nodes[s].out.push(k); nodes[t].inn.push(k); nodes[s].valueOut += r.value; nodes[t].valueIn += r.value; return { source: s, target: t, value: r.value, width: 0, y0: 0, y1: 0 }; });
  for (const n of nodes) n.value = Math.max(n.valueIn, n.valueOut);
  // Layers: longest path from the sources (the graph has no loops, so this ends).
  const depth = new Array(nodes.length).fill(0);
  let changed = true;
  for (let guard = 0; changed && guard <= nodes.length; guard++) { changed = false; for (const l of links) if (depth[l.target] < depth[l.source] + 1) { depth[l.target] = depth[l.source] + 1; changed = true; } }
  const maxDepth = Math.max(...depth);
  // Height (longest path to a sink), for right alignment.
  const height = new Array(nodes.length).fill(0);
  changed = true;
  for (let guard = 0; changed && guard <= nodes.length; guard++) { changed = false; for (const l of links) if (height[l.source] < height[l.target] + 1) { height[l.source] = height[l.target] + 1; changed = true; } }
  nodes.forEach((n, i) => { n.layer = align === 'left' ? depth[i] : align === 'right' ? maxDepth - height[i] : n.out.length ? depth[i] : maxDepth; });
  const L = Math.max(...nodes.map((n) => n.layer)) + 1;
  const cols: SNode[][] = Array.from({ length: L }, () => []);
  for (const n of nodes) cols[n.layer].push(n);
  if (o.order === 'size') for (const c of cols) c.sort((a, b) => b.value - a.value || a.index - b.index);
  for (const n of nodes) { n.x0 = L === 1 ? 0 : (n.layer * (o.width - nw)) / (L - 1); n.x1 = n.x0 + nw; }
  let ky = Infinity;
  for (const c of cols) { const sum = c.reduce((s, n) => s + n.value, 0); ky = Math.min(ky, (o.height - (c.length - 1) * pad) / sum); }
  if (!(ky > 0) || !Number.isFinite(ky)) throw new Error('The diagram is too small for this many nodes. Make it taller or leave out small flows.');
  for (const l of links) l.width = l.value * ky;
  // Start: each column stacked from the top, then centred.
  for (const c of cols) {
    const total = c.reduce((s, n) => s + n.value * ky, 0) + (c.length - 1) * pad;
    let y = (o.height - total) / 2;
    for (const n of c) { n.y0 = y; n.y1 = y + n.value * ky; y = n.y1 + pad; }
  }
  const collide = (c: SNode[]) => {
    c.sort((a, b) => a.y0 - b.y0 || a.index - b.index);
    let y = 0;
    for (const n of c) { const dy = y - n.y0; if (dy > 0) { n.y0 += dy; n.y1 += dy; } y = n.y1 + pad; }
    // Push back up from the bottom if the stack ran past the end.
    let over = y - pad - o.height;
    if (over > 0) { let yy = o.height; for (let i = c.length - 1; i >= 0; i--) { const n = c[i], dy = n.y1 - yy; if (dy > 0) { n.y0 -= dy; n.y1 -= dy; } yy = n.y0 - pad; } }
  };
  const centre = (n: SNode) => (n.y0 + n.y1) / 2;
  const pull = (c: SNode[], useOut: boolean, alpha: number) => {
    for (const n of c) {
      const ls = (useOut ? n.out : n.inn).map((k) => links[k]);
      const wsum = ls.reduce((s, l) => s + l.value, 0);
      if (!wsum) continue;
      const target = ls.reduce((s, l) => s + centre(nodes[useOut ? l.target : l.source]) * l.value, 0) / wsum;
      const dy = (target - centre(n)) * alpha;
      n.y0 += dy; n.y1 += dy;
    }
    collide(c);
  };
  for (let it = 0; it < iters; it++) {
    const alpha = 0.99 ** it;
    for (let i = L - 2; i >= 0; i--) pull(cols[i], true, alpha);
    for (let i = 1; i < L; i++) pull(cols[i], false, alpha);
  }
  for (const c of cols) collide(c);
  // Link positions: at each node, outgoing links sorted by the target's height, incoming by the source's, stacked down the node.
  for (const n of nodes) {
    let y = n.y0;
    for (const k of [...n.out].sort((a, b) => centre(nodes[links[a].target]) - centre(nodes[links[b].target]) || a - b)) { links[k].y0 = y + links[k].width / 2; y += links[k].width; }
    y = n.y0;
    for (const k of [...n.inn].sort((a, b) => centre(nodes[links[a].source]) - centre(nodes[links[b].source]) || a - b)) { links[k].y1 = y + links[k].width / 2; y += links[k].width; }
  }
  return { nodes, links, layers: L, ky, width: o.width, height: o.height };
}

// ---------- drawing ----------
export type LinkColour = 'source' | 'target' | 'grey';
export type NodeColour = 'node' | 'layer' | 'single';
export type Style = {
  w: number; h: number; font: number; nodeWidth?: number; padding?: number; align?: Align; order?: 'data' | 'size';
  nodeColour: NodeColour; linkColour: LinkColour; opacity: number; showValues: boolean; unit?: string;
  palette: string[]; custom?: Record<string, string>; ink: string; bg: string; single?: string; title?: string;
};

/** Mix a colour with the background so the ribbon looks see-through but stays one solid colour (the vector outputs have no opacity). */
export function blend(hex: string, bg: string, a: number): string {
  const p = (h: string) => { const s = h.replace('#', ''); const v = s.length === 3 ? s.split('').map((c) => c + c).join('') : s; return [0, 2, 4].map((i) => parseInt(v.slice(i, i + 2), 16)); };
  const c = p(hex), b = p(bg);
  return '#' + c.map((v, i) => Math.round(v * a + b[i] * (1 - a)).toString(16).padStart(2, '0')).join('');
}
export const isHex = (s: string) => /^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(s.trim());

const fmt = (v: number) => (Number.isInteger(v) ? v.toLocaleString('en') : +v.toPrecision(4) + '');

/** Lay out and draw. Returns the layout and the colours used. */
export function drawSankey(P: Painter, rows: Row[], s: Style): Layout {
  const labelOf = (n: { name: string; value: number }) => (s.showValues ? `${n.name} ${fmt(n.value)}${s.unit ? ' ' + s.unit : ''}` : n.name);
  // Margins: the first column's labels go on the left, the last column's on the right; labels of the other columns sit beside their nodes.
  const probe = layoutSankey(rows, { width: 100, height: 100, nodeWidth: s.nodeWidth, padding: s.padding, align: s.align, order: s.order });
  const wOf = (nodes: SNode[]) => Math.max(0, ...nodes.map((n) => P.measure(labelOf(n), s.font))) + 6;
  const lm = probe.layers > 1 ? wOf(probe.nodes.filter((n) => n.layer === 0)) : 0;
  const rm = probe.layers > 1 ? wOf(probe.nodes.filter((n) => n.layer === probe.layers - 1)) : wOf(probe.nodes);
  const top = (s.title ? s.font * 2.2 : s.font), bottom = s.font;
  const iw = Math.max(40, s.w - lm - rm - 8), ih = Math.max(40, s.h - top - bottom);
  const lay = layoutSankey(rows, { width: iw, height: ih, nodeWidth: s.nodeWidth ?? Math.max(8, Math.min(18, s.w / 40)), padding: s.padding ?? Math.max(4, Math.round(s.h / 40)), align: s.align, order: s.order });
  const ox = lm + 4, oy = top;
  P.poly([[0, 0], [s.w, 0], [s.w, s.h], [0, s.h]], s.bg, null);
  if (s.title) P.text(s.w / 2, s.font * 0.5, s.title, s.font * 1.2, s.ink, 'middle', 'top', 0, true);
  const colourOf = (n: SNode) => {
    const c = s.custom?.[n.name]; if (c) return c;
    if (s.nodeColour === 'single') return s.single ?? s.palette[0];
    return s.palette[(s.nodeColour === 'layer' ? n.layer : n.index) % s.palette.length];
  };
  for (const l of lay.links) {
    const a = lay.nodes[l.source], b = lay.nodes[l.target];
    const col = s.linkColour === 'grey' ? blend(s.ink, s.bg, 0.25 * s.opacity) : blend(colourOf(s.linkColour === 'target' ? b : a), s.bg, s.opacity);
    const x0 = ox + a.x1, x1 = ox + b.x0, xm = (x0 + x1) / 2, hw = l.width / 2;
    const upper: [number, number][] = [], lower: [number, number][] = [];
    for (let i = 0; i <= 24; i++) {
      const t = i / 24, u = 1 - t;
      const bez = (p0: number, p1: number, p2: number, p3: number) => u * u * u * p0 + 3 * u * u * t * p1 + 3 * u * t * t * p2 + t * t * t * p3;
      const x = bez(x0, xm, xm, x1);
      upper.push([x, oy + bez(l.y0 - hw, l.y0 - hw, l.y1 - hw, l.y1 - hw)]);
      lower.push([x, oy + bez(l.y0 + hw, l.y0 + hw, l.y1 + hw, l.y1 + hw)]);
    }
    P.poly([...upper, ...lower.reverse()], col, null);
  }
  for (const n of lay.nodes) {
    P.poly([[ox + n.x0, oy + n.y0], [ox + n.x1, oy + n.y0], [ox + n.x1, oy + n.y1], [ox + n.x0, oy + n.y1]], colourOf(n), null);
    const my = oy + (n.y0 + n.y1) / 2, last = n.layer === lay.layers - 1 && lay.layers > 1, first = n.layer === 0 && lay.layers > 1;
    if (first) P.text(ox + n.x0 - 5, my, labelOf(n), s.font, s.ink, 'end', 'middle');
    else if (last) P.text(ox + n.x1 + 5, my, labelOf(n), s.font, s.ink, 'start', 'middle');
    else P.text(ox + n.x1 + 5, my, labelOf(n), s.font, s.ink, 'start', 'middle');
  }
  return lay;
}

export const EXAMPLE = `Funder,Programme,Money (million)
Government,Biology,420
Government,Physics,310
Charity,Biology,180
Charity,Medicine,260
Industry,Physics,150
Industry,Medicine,90
Biology,Papers,380
Biology,Patents,120
Biology,Training,100
Physics,Papers,300
Physics,Patents,80
Physics,Training,80
Medicine,Papers,170
Medicine,Patents,110
Medicine,Training,70`;

export const SIZES: { id: string; name: string; w: number; h: number; font: number; note: string }[] = [
  { id: 'slide', name: 'Slide 16:9', w: 960, h: 540, font: 15, note: '13.33 × 7.5 in' },
  { id: 'single', name: 'Journal, one column (85 mm)', w: 241, h: 190, font: 7.5, note: '85 mm wide' },
  { id: 'onehalf', name: 'Journal, 1.5 columns (114 mm)', w: 323, h: 230, font: 8, note: '114 mm wide' },
  { id: 'double', name: 'Journal, two columns (180 mm)', w: 510, h: 300, font: 9, note: '180 mm wide' },
  { id: 'square', name: 'Square (social post)', w: 720, h: 720, font: 14, note: '10 × 10 in' },
  { id: 'page', name: 'Report, A4 width', w: 540, h: 360, font: 10, note: '7.5 in wide' },
];
