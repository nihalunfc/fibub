// Flowchart from text: "Start -> Check ID? -> yes: Approve; no: Reject". Parse, layer, route and draw SVG. Plain TypeScript, no DOM.
export type Kind = 'term' | 'proc' | 'dec';
export type FNode = { id: number; text: string; kind: Kind; layer: number; x: number; y: number; w: number; h: number };
export type FEdge = { from: number; to: number; label: string };
export type Flow = { nodes: FNode[]; edges: FEdge[]; warnings: string[]; svg: string; width: number; height: number; error?: string };
export const SYNTAX = 'Start -> Check ID? -> yes: Approve; no: Reject\nApprove -> End\nReject -> End';

const TERM = /^(start|begin|end|stop|finish|done)$/i;
const kindOf = (t: string): Kind => (TERM.test(t) ? 'term' : t.endsWith('?') ? 'dec' : 'proc');
const SIZE: Record<Kind, [number, number]> = { term: [160, 48], proc: [176, 56], dec: [196, 88] };
const PITCH = 150, GAPX = 36, PAD = 24, BACK = 28;

export function parse(text: string): { nodes: FNode[]; edges: FEdge[]; warnings: string[] } {
  const nodes: FNode[] = [], edges: FEdge[] = [], warnings: string[] = [];
  const idx = new Map<string, number>();
  const node = (raw: string): number => {
    const t = raw.trim().replace(/\s+/g, ' ');
    const k = t.toLowerCase();
    if (!idx.has(k)) { const kind = kindOf(t); nodes.push({ id: nodes.length, text: t, kind, layer: 0, x: 0, y: 0, w: SIZE[kind][0], h: SIZE[kind][1] }); idx.set(k, nodes.length - 1); }
    return idx.get(k)!;
  };
  const add = (from: number, to: number, label: string) => {
    if (from === to) { warnings.push(`"${nodes[from].text}" points to itself; that arrow is left out.`); return; }
    if (!edges.some((e) => e.from === from && e.to === to && e.label === label)) edges.push({ from, to, label });
  };
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const parts = line.split('->').map((s) => s.trim());
    let prev = -1;
    parts.forEach((p, i) => {
      if (!p) { warnings.push(`An empty step in "${line}" was skipped.`); return; }
      if (i > 0 && prev >= 0 && (p.includes(';') || /^[^:]{1,40}:\s*\S/.test(p))) {
        for (const b of p.split(';')) {
          const s = b.trim(); if (!s) continue;
          const c = s.indexOf(':');
          if (c > 0) add(prev, node(s.slice(c + 1)), s.slice(0, c).trim()); else add(prev, node(s), '');
        }
        prev = -1; return;
      }
      const id = node(p);
      if (prev >= 0) add(prev, id, '');
      prev = id;
    });
  }
  return { nodes, edges, warnings };
}

function wrap(s: string, n: number, max: number): string[] {
  const out: string[] = []; let cur = '';
  for (const w of s.split(' ')) {
    if ((cur + ' ' + w).trim().length <= n) cur = (cur + ' ' + w).trim();
    else { if (cur) out.push(cur); cur = w; }
  }
  if (cur) out.push(cur);
  if (out.length > max) { out.length = max; out[max - 1] = out[max - 1].slice(0, n - 1) + '…'; }
  return out.map((l) => (l.length > n ? l.slice(0, n - 1) + '…' : l));
}
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function build(text: string): Flow {
  const { nodes, edges, warnings } = parse(text);
  const empty = (error: string): Flow => ({ nodes: [], edges: [], warnings, svg: '', width: 0, height: 0, error });
  if (!nodes.length) return empty('Type at least one step. Example: Start -> Check ID? -> yes: Approve; no: Reject');
  if (nodes.length > 150) return empty('That is more than 150 steps. Split it into smaller charts.');
  // DFS to find back edges (loops), starting from steps with no incoming arrow, in order.
  const out: number[][] = nodes.map(() => []);
  edges.forEach((e, i) => out[e.from].push(i));
  const hasIn = new Set(edges.map((e) => e.to));
  const state = nodes.map(() => 0); const back = new Set<number>();
  const dfs = (u: number) => { state[u] = 1; for (const ei of out[u]) { const v = edges[ei].to; if (state[v] === 1) back.add(ei); else if (state[v] === 0) dfs(v); } state[u] = 2; };
  nodes.forEach((n) => { if (!hasIn.has(n.id) && state[n.id] === 0) dfs(n.id); });
  nodes.forEach((n) => { if (state[n.id] === 0) dfs(n.id); });
  // layers: longest path over forward edges
  const fwd = edges.map((e, i) => i).filter((i) => !back.has(i));
  const indeg = nodes.map(() => 0); fwd.forEach((i) => indeg[edges[i].to]++);
  const q = nodes.filter((n) => indeg[n.id] === 0).map((n) => n.id);
  while (q.length) { const u = q.shift()!; for (const i of fwd) if (edges[i].from === u) { const v = edges[i].to; nodes[v].layer = Math.max(nodes[v].layer, nodes[u].layer + 1); if (--indeg[v] === 0) q.push(v); } }
  // dummies for long arrows
  type P = { w: number; layer: number; real: number };
  const pts: P[] = nodes.map((n) => ({ w: n.w, layer: n.layer, real: n.id }));
  const paths = new Map<number, number[]>();
  fwd.forEach((i) => {
    const e = edges[i]; const chain = [e.from];
    for (let l = nodes[e.from].layer + 1; l < nodes[e.to].layer; l++) { pts.push({ w: 8, layer: l, real: -1 }); chain.push(pts.length - 1); }
    chain.push(e.to); paths.set(i, chain);
  });
  const nb: number[][] = pts.map(() => []);
  paths.forEach((c) => { for (let i = 0; i + 1 < c.length; i++) { nb[c[i]].push(c[i + 1]); nb[c[i + 1]].push(c[i]); } });
  const L = Math.max(...pts.map((p) => p.layer)) + 1;
  const layers: number[][] = Array.from({ length: L }, () => []);
  pts.forEach((p, i) => layers[p.layer].push(i));
  const order = new Map<number, number>(); const setOrder = () => layers.forEach((l) => l.forEach((p, i) => order.set(p, i)));
  setOrder();
  const sweep = (down: boolean) => {
    const rng = down ? [...layers.keys()].slice(1) : [...layers.keys()].reverse().slice(1);
    for (const li of rng) {
      const ref = down ? li - 1 : li + 1;
      const bc = new Map<number, number>();
      layers[li].forEach((p) => { const ns = nb[p].filter((n) => pts[n].layer === ref); bc.set(p, ns.length ? ns.reduce((s, n) => s + order.get(n)!, 0) / ns.length : order.get(p)!); });
      layers[li].sort((a, b) => bc.get(a)! - bc.get(b)! || order.get(a)! - order.get(b)!);
      layers[li].forEach((p, i) => order.set(p, i));
    }
  };
  for (let k = 0; k < 4; k++) { sweep(true); sweep(false); }
  // x positions: pack, then pull toward neighbours without overlap
  const X = pts.map(() => 0);
  layers.forEach((l) => { let x = 0; l.forEach((p) => { X[p] = x + pts[p].w / 2; x += pts[p].w + GAPX; }); });
  const pack = (l: number[], want: number[]) => {
    let edge = -Infinity;
    l.forEach((p, i) => { X[p] = Math.max(want[i], edge + (i ? pts[l[i - 1]].w / 2 + pts[p].w / 2 + GAPX : -Infinity)); if (i === 0) X[p] = want[i]; edge = X[p]; });
    for (let i = 1; i < l.length; i++) X[l[i]] = Math.max(X[l[i]], X[l[i - 1]] + pts[l[i - 1]].w / 2 + pts[l[i]].w / 2 + GAPX);
  };
  const pull = (li: number, ref: number) => pack(layers[li], layers[li].map((p) => { const ns = nb[p].filter((n) => pts[n].layer === ref); return ns.length ? ns.reduce((s, n) => s + X[n], 0) / ns.length : X[p]; }));
  for (let k = 0; k < 4; k++) { for (let li = 1; li < L; li++) pull(li, li - 1); for (let li = L - 2; li >= 0; li--) pull(li, li + 1); }
  let minX = Infinity, maxX = -Infinity;
  pts.forEach((p, i) => { minX = Math.min(minX, X[i] - p.w / 2); maxX = Math.max(maxX, X[i] + p.w / 2); });
  const backN = back.size;
  const shift = PAD - minX;
  pts.forEach((p, i) => { if (p.real >= 0) { const n = nodes[p.real]; n.x = X[i] + shift; n.y = PAD + p.layer * PITCH + 50; } });
  const W = maxX - minX + 2 * PAD + backN * BACK + (backN ? 20 : 0);
  const H = PAD * 2 + (L - 1) * PITCH + 100;
  const px = (i: number) => X[i] + shift, py = (i: number) => PAD + pts[i].layer * PITCH + 50;
  const s: string[] = [`<svg xmlns="http://www.w3.org/2000/svg" width="${Math.round(W)}" height="${Math.round(H)}" viewBox="0 0 ${Math.round(W)} ${Math.round(H)}" font-family="system-ui, -apple-system, Segoe UI, Roboto, Arial, sans-serif">`,
    '<defs><marker id="ar" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="8" markerHeight="8" orient="auto-start-reverse"><path d="M0 0L10 5L0 10z" fill="#333333"/></marker></defs>', `<rect width="${Math.round(W)}" height="${Math.round(H)}" fill="#ffffff"/>`];
  const half = (n: FNode) => n.h / 2;
  let bi = 0;
  const lab = (x: number, y: number, t: string) => t ? `<text x="${x}" y="${y}" text-anchor="middle" font-size="12" font-weight="700" fill="#111111" stroke="#ffffff" stroke-width="4" paint-order="stroke">${esc(t)}</text>` : '';
  edges.forEach((e, i) => {
    const a = nodes[e.from], b = nodes[e.to];
    if (back.has(i)) {
      const rx = maxX + shift + 14 + (bi++) * BACK;
      s.push(`<path d="M${a.x + a.w / 2} ${a.y} H${rx} V${b.y} H${b.x + b.w / 2}" fill="none" stroke="#333333" stroke-width="1.5" marker-end="url(#ar)"/>`, lab(a.x + a.w / 2 + 22, a.y - 6, e.label));
      return;
    }
    const chain = paths.get(i)!;
    const P: [number, number][] = [[a.x, a.y + half(a)]];
    chain.slice(1, -1).forEach((c) => P.push([px(c), py(c)]));
    P.push([b.x, b.y - half(b)]);
    let d = `M${P[0][0]} ${P[0][1]}`;
    for (let k = 1; k < P.length; k++) { const [x1, y1] = P[k - 1], [x2, y2] = P[k], ym = (y1 + y2) / 2; d += ` C${x1} ${ym} ${x2} ${ym} ${x2} ${y2}`; }
    s.push(`<path d="${d}" fill="none" stroke="#333333" stroke-width="1.5" marker-end="url(#ar)"/>`);
    const dir = P[1][0] === P[0][0] ? 0 : P[1][0] > P[0][0] ? 1 : -1;
    s.push(lab(P[0][0] + dir * 22, P[0][1] + 16, e.label));
  });
  for (const n of nodes) {
    const t = `<title>${esc(n.text)}</title>`;
    let shape: string, lines: string[];
    if (n.kind === 'dec') { shape = `<polygon points="${n.x},${n.y - n.h / 2} ${n.x + n.w / 2},${n.y} ${n.x},${n.y + n.h / 2} ${n.x - n.w / 2},${n.y}" fill="#fbe5c8" stroke="#a85a00" stroke-width="1.5"/>`; lines = wrap(n.text, 17, 3); }
    else if (n.kind === 'term') { shape = `<rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="${n.h / 2}" fill="#d6f0de" stroke="#146c34" stroke-width="1.5"/>`; lines = wrap(n.text, 22, 1); }
    else { shape = `<rect x="${n.x - n.w / 2}" y="${n.y - n.h / 2}" width="${n.w}" height="${n.h}" rx="6" fill="#ffffff" stroke="#111111" stroke-width="1.5"/>`; lines = wrap(n.text, 24, 3); }
    const lh = 15, y0 = n.y - ((lines.length - 1) * lh) / 2 + 4;
    s.push(`<g class="node ${n.kind}">${t}${shape}${lines.map((l, k) => `<text x="${n.x}" y="${y0 + k * lh}" text-anchor="middle" font-size="13" fill="#111111">${esc(l)}</text>`).join('')}</g>`);
  }
  s.push('</svg>');
  if (back.size) warnings.push(`${back.size} loop arrow${back.size > 1 ? 's go' : ' goes'} back up the chart on the right-hand side.`);
  return { nodes, edges, warnings, svg: s.join('\n'), width: W, height: H };
}
