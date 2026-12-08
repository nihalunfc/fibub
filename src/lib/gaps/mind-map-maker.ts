// Pure logic for the Mind map maker: outline text <-> tree, radial and tree layouts, label wrapping.
export type MNode = { text: string; children: MNode[] };
export type Placed = { id: string; text: string; lines: string[]; x: number; y: number; w: number; h: number; depth: number; branch: number; parent: string | null; hasKids: boolean; collapsed: boolean };
export type Link = { from: string; to: string; branch: number };

const SEP = '\u0001';

/** Indented outline (spaces, tabs, or "-", "*" bullets) to a tree. Several top lines get a shared root. */
export function parseOutline(text: string, rootName = 'Mind map'): MNode {
  const rows: { d: number; t: string }[] = [];
  for (const raw of text.replace(/\r/g, '').split('\n')) {
    if (!raw.trim()) continue;
    const m = raw.match(/^([ \t]*)(.*)$/)!;
    let ind = 0;
    for (const ch of m[1]) ind += ch === '\t' ? 4 : 1;
    const t = m[2].replace(/^([-*+•]\s+)/, '').trim();
    if (t) rows.push({ d: ind, t });
  }
  if (!rows.length) return { text: rootName, children: [] };
  const top: MNode[] = [];
  const stack: { d: number; n: MNode }[] = [];
  for (const r of rows) {
    const n: MNode = { text: r.t, children: [] };
    while (stack.length && stack[stack.length - 1].d >= r.d) stack.pop();
    if (stack.length) stack[stack.length - 1].n.children.push(n); else top.push(n);
    stack.push({ d: r.d, n });
  }
  return top.length === 1 ? top[0] : { text: rootName, children: top };
}

/** Tree back to a two-space indented outline. */
export function toOutline(root: MNode): string {
  const out: string[] = [];
  const walk = (n: MNode, d: number) => { out.push('  '.repeat(d) + n.text); n.children.forEach((c) => walk(c, d + 1)); };
  walk(root, 0);
  return out.join('\n');
}

export const idOf = (parent: string | null, text: string): string => (parent === null ? text : parent + SEP + text);
export const pathOf = (id: string): string[] => id.split(SEP);

export function find(root: MNode, id: string): MNode | null {
  const p = pathOf(id);
  if (p[0] !== root.text) return null;
  let n = root;
  for (const s of p.slice(1)) { const c = n.children.find((k) => k.text === s); if (!c) return null; n = c; }
  return n;
}
export function findParent(root: MNode, id: string): MNode | null {
  const p = pathOf(id);
  if (p.length < 2) return null;
  return find(root, p.slice(0, -1).join(SEP));
}
export function addChild(root: MNode, id: string, text: string): boolean { const n = find(root, id); if (!n) return false; n.children.push({ text, children: [] }); return true; }
export function addSibling(root: MNode, id: string, text: string): boolean {
  const par = findParent(root, id); if (!par) return addChild(root, id, text);
  const last = pathOf(id).slice(-1)[0]; const i = par.children.findIndex((c) => c.text === last);
  par.children.splice(i + 1, 0, { text, children: [] }); return true;
}
export function removeNode(root: MNode, id: string): boolean {
  const par = findParent(root, id); if (!par) return false;
  const last = pathOf(id).slice(-1)[0]; const i = par.children.findIndex((c) => c.text === last);
  if (i < 0) return false; par.children.splice(i, 1); return true;
}
export function renameNode(root: MNode, id: string, text: string): boolean { const n = find(root, id); if (!n || !text.trim()) return false; n.text = text.trim(); return true; }
export function countNodes(n: MNode): number { return 1 + n.children.reduce((s, c) => s + countNodes(c), 0); }

/** Wrap a label on spaces to at most `max` characters a line (long words are kept whole). */
export function wrapText(text: string, max = 18): string[] {
  const words = text.split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let cur = '';
  for (const w of words) {
    if (!cur) cur = w;
    else if ((cur + ' ' + w).length <= max) cur += ' ' + w;
    else { lines.push(cur); cur = w; }
  }
  if (cur) lines.push(cur);
  return lines.length ? lines : [''];
}

export const PALETTE = ['#2563eb', '#dc2626', '#059669', '#d97706', '#7c3aed', '#0891b2', '#db2777', '#4d7c0f'];
export const branchColor = (b: number): string => (b < 0 ? '#111111' : PALETTE[b % PALETTE.length]);

const CH = 7.4; // estimated pixel width of one character at 13 px
const LH = 16;
const sizeOf = (text: string, depth: number) => {
  const lines = wrapText(text, depth === 0 ? 14 : 20);
  const w = Math.max(...lines.map((l) => l.length)) * CH + 22;
  return { lines, w: Math.max(w, 44), h: lines.length * LH + 14 };
};

/** Visible leaves under a node (a collapsed node counts as one leaf). */
export function visibleLeaves(n: MNode, id: string, collapsed: Set<string>): number {
  if (!n.children.length || collapsed.has(id)) return 1;
  return n.children.reduce((s, c) => s + visibleLeaves(c, idOf(id, c.text), collapsed), 0);
}

export type LayoutOpts = { mode: 'radial' | 'tree'; collapsed?: Set<string>; ring?: number; rowGap?: number };

export function layout(root: MNode, opts: LayoutOpts) {
  const collapsed = opts.collapsed ?? new Set<string>();
  const ring = opts.ring ?? 170;
  const nodes: Placed[] = [];
  const links: Link[] = [];
  const mk = (n: MNode, id: string, depth: number, branch: number, parent: string | null): Placed => {
    const s = sizeOf(n.text, depth);
    const p: Placed = { id, text: n.text, lines: s.lines, x: 0, y: 0, w: s.w, h: s.h, depth, branch, parent, hasKids: n.children.length > 0, collapsed: collapsed.has(id) && n.children.length > 0 };
    nodes.push(p);
    if (parent) links.push({ from: parent, to: id, branch });
    return p;
  };
  if (opts.mode === 'radial') {
    const place = (n: MNode, id: string, depth: number, a0: number, a1: number, branch: number, parent: string | null) => {
      const p = mk(n, id, depth, branch, parent);
      const a = (a0 + a1) / 2;
      // deeper rings sit further out, with room for the wider labels
      const r = depth === 0 ? 0 : ring * depth + (depth > 1 ? 30 * (depth - 1) : 0);
      p.x = Math.cos(a) * r; p.y = Math.sin(a) * r;
      if (collapsed.has(id)) return;
      const total = n.children.reduce((s, c) => s + visibleLeaves(c, idOf(id, c.text), collapsed), 0);
      let cur = a0;
      n.children.forEach((c, i) => {
        const span = (a1 - a0) * visibleLeaves(c, idOf(id, c.text), collapsed) / total;
        place(c, idOf(id, c.text), depth + 1, cur, cur + span, depth === 0 ? i : branch, id);
        cur += span;
      });
    };
    place(root, root.text, 0, -Math.PI / 2, 1.5 * Math.PI, -1, null);
  } else {
    const rowGap = opts.rowGap ?? 14;
    let row = 0;
    const colW: number[] = [];
    const sizes = new Map<string, number>();
    const measure = (n: MNode, id: string, d: number) => { const s = sizeOf(n.text, d); colW[d] = Math.max(colW[d] ?? 0, s.w); sizes.set(id, s.h); if (!collapsed.has(id)) n.children.forEach((c) => measure(c, idOf(id, c.text), d + 1)); };
    measure(root, root.text, 0);
    const colX: number[] = []; let acc = 0;
    colW.forEach((w, d) => { colX[d] = acc + w / 2; acc += w + 70; });
    const place = (n: MNode, id: string, depth: number, branch: number, parent: string | null): Placed => {
      const p = mk(n, id, depth, branch, parent);
      p.x = colX[depth];
      if (collapsed.has(id) || !n.children.length) { p.y = row * (LH * 2 + 14 + rowGap); row++; return p; }
      const kids = n.children.map((c, i) => place(c, idOf(id, c.text), depth + 1, depth === 0 ? i : branch, id));
      p.y = (kids[0].y + kids[kids.length - 1].y) / 2;
      return p;
    };
    place(root, root.text, 0, -1, null);
  }
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of nodes) { minX = Math.min(minX, p.x - p.w / 2); maxX = Math.max(maxX, p.x + p.w / 2); minY = Math.min(minY, p.y - p.h / 2); maxY = Math.max(maxY, p.y + p.h / 2); }
  return { nodes, links, bounds: { minX, minY, maxX, maxY, w: maxX - minX, h: maxY - minY } };
}

/** All descendant ids of a placed node (for dragging a whole branch). */
export function descendants(nodes: Placed[], id: string): string[] {
  const out: string[] = [];
  const kids = (pid: string) => { for (const n of nodes) if (n.parent === pid) { out.push(n.id); kids(n.id); } };
  kids(id);
  return out;
}
