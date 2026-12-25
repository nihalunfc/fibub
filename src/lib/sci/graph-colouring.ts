// Graph colouring: parsing, greedy, DSatur, exact chromatic number, chromatic polynomial, Brooks bound, bipartite test.
// Plain TypeScript, no DOM. A graph is { names, adj } with adj[i] a sorted list of neighbour indices.
export type Graph = { names: string[]; adj: number[][] };
export const MAX_VERTICES = 60;

export function makeGraph(names: string[], edges: [number, number][]): Graph {
  const adj: number[][] = names.map(() => []);
  const seen = new Set<string>();
  for (const [a, b] of edges) {
    if (a === b) continue; const k = a < b ? a + ',' + b : b + ',' + a; if (seen.has(k)) continue; seen.add(k); adj[a].push(b); adj[b].push(a);
  }
  adj.forEach((l) => l.sort((x, y) => x - y));
  return { names, adj };
}
export const edgesOf = (g: Graph): [number, number][] => { const e: [number, number][] = []; g.adj.forEach((l, i) => l.forEach((j) => { if (j > i) e.push([i, j]); })); return e; };
export const degree = (g: Graph, v: number) => g.adj[v].length;
export const maxDegree = (g: Graph) => g.adj.reduce((m, l) => Math.max(m, l.length), 0);

export type Parsed = { ok: true; graph: Graph; kind: 'edges' | 'lists' | 'intervals'; intervals?: { name: string; s: number; e: number }[] } | { ok: false; error: string };

/**
 * Parse typed text. Three kinds of line, one kind per input:
 *  - edges: "a-b", chains "a-b-c-a", a bare name declares a vertex ("a, b, c" fixes the order); commas, semicolons and new lines separate;
 *  - lists: "Maths: Ann, Bo" (two names conflict when they share a person);
 *  - intervals: "Talk A: 9-10.5" (two names conflict when their open intervals overlap).
 */
export function parseGraph(text: string): Parsed {
  const lines = text.split(/\r?\n/).map((l) => l.replace(/#.*$/, '').trim()).filter(Boolean);
  if (!lines.length) return { ok: false, error: 'Type some edges such as 1-2, 2-3, 3-1 (or pick an example).' };
  const withColon = lines.filter((l) => l.includes(':'));
  const names: string[] = [], index = new Map<string, number>();
  const id = (s: string) => { let i = index.get(s); if (i === undefined) { i = names.length; names.push(s); index.set(s, i); } return i; };
  const bad = (s: string) => /[^\p{L}\p{N}_.'+ ]/u.test(s);
  if (withColon.length) {
    if (withColon.length !== lines.length) return { ok: false, error: 'Use either "name: ..." lines everywhere or plain edges like a-b everywhere, not both.' };
    const iv = lines.map((l) => /^(.+?):\s*(\d+(?:\.\d+)?)\s*(?:-|–|to)\s*(\d+(?:\.\d+)?)\s*$/.exec(l));
    if (iv.every(Boolean)) {
      const list = iv.map((m) => ({ name: m![1].trim(), s: +m![2], e: +m![3] }));
      for (const it of list) { if (it.e <= it.s) return { ok: false, error: `"${it.name}" ends (${it.e}) before it starts (${it.s}). Write the start first.` }; if (bad(it.name)) return { ok: false, error: `Names may use letters, digits and spaces only: "${it.name}".` }; id(it.name); }
      if (new Set(list.map((x) => x.name)).size !== list.length) return { ok: false, error: 'Each interval needs its own name.' };
      const edges: [number, number][] = []; for (let i = 0; i < list.length; i++) for (let j = i + 1; j < list.length; j++) if (list[i].s < list[j].e && list[j].s < list[i].e) edges.push([i, j]);
      if (names.length > MAX_VERTICES) return { ok: false, error: `Up to ${MAX_VERTICES} items, please.` };
      return { ok: true, graph: makeGraph(names, edges), kind: 'intervals', intervals: list };
    }
    const sets: Set<string>[] = [];
    for (const l of lines) {
      const [h, ...rest] = l.split(':'); const nm = h.trim(); if (!nm || bad(nm)) return { ok: false, error: `Check the name before the colon: "${h}".` };
      const people = rest.join(':').split(/[,;]/).map((s) => s.trim()).filter(Boolean); id(nm); sets.push(new Set(people));
    }
    if (new Set(names).size !== lines.length) return { ok: false, error: 'Each line needs its own name before the colon.' };
    const edges: [number, number][] = []; for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) if ([...sets[i]].some((p) => sets[j].has(p))) edges.push([i, j]);
    if (names.length > MAX_VERTICES) return { ok: false, error: `Up to ${MAX_VERTICES} items, please.` };
    return { ok: true, graph: makeGraph(names, edges), kind: 'lists' };
  }
  const edges: [number, number][] = [];
  for (const tok of text.replace(/#.*$/gm, '').split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean)) {
    const parts = tok.split(/\s*(?:-|–|—|→|--)\s*/).map((s) => s.trim());
    if (parts.some((p) => !p)) return { ok: false, error: `"${tok}" has an empty end. Write edges like a-b.` };
    for (const p of parts) if (bad(p) || /\s/.test(p) && parts.length > 1) return { ok: false, error: `"${p}" is not a valid name. Use letters and digits, joined by - for an edge.` };
    if (parts.length === 1) { const sp = parts[0].split(/\s+/); if (sp.length === 2 && !bad(parts[0])) { edges.push([id(sp[0]), id(sp[1])]); continue; } if (sp.length > 1) return { ok: false, error: `"${tok}": put a comma between vertices or a - for an edge.` }; id(parts[0]); continue; }
    for (let i = 0; i + 1 < parts.length; i++) {
      if (parts[i] === parts[i + 1]) return { ok: false, error: `"${parts[i]}-${parts[i + 1]}" joins a vertex to itself. A vertex cannot be a different colour from itself, so no colouring exists. Remove the loop.` };
      edges.push([id(parts[i]), id(parts[i + 1])]);
    }
    if (names.length > MAX_VERTICES) return { ok: false, error: `Up to ${MAX_VERTICES} vertices, please.` };
  }
  if (names.length > MAX_VERTICES) return { ok: false, error: `Up to ${MAX_VERTICES} vertices, please.` };
  return { ok: true, graph: makeGraph(names, edges), kind: 'edges' };
}

/** Write a graph back as text: declared vertex order, then the edges. */
export function toText(g: Graph): string {
  const e = edgesOf(g); const iso = g.names.map((nm, i) => (g.adj[i].length === 0 ? nm : '')).filter(Boolean);
  return [g.names.join(', '), ...(e.length ? [e.map(([a, b]) => g.names[a] + '-' + g.names[b]).join(', ')] : []), ...(iso.length ? [] : [])].join('\n');
}

// ----- colouring -----
export type Order = 'typed' | 'largest' | 'smallest-last' | 'random';
/** Vertex orders for greedy colouring. */
export function vertexOrder(g: Graph, kind: Order, seed = 1): number[] {
  const n = g.names.length, idx = [...Array(n).keys()];
  if (kind === 'typed') return idx;
  if (kind === 'largest') return idx.sort((a, b) => g.adj[b].length - g.adj[a].length || a - b); // Welsh-Powell
  if (kind === 'random') { let s = seed >>> 0 || 1; const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); for (let i = n - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [idx[i], idx[j]] = [idx[j], idx[i]]; } return idx; }
  // smallest-last: repeatedly remove a vertex of least remaining degree; colour in reverse removal order
  const deg = g.adj.map((l) => l.length), gone = new Array(n).fill(false), out: number[] = [];
  for (let t = 0; t < n; t++) { let b = -1; for (let v = 0; v < n; v++) if (!gone[v] && (b < 0 || deg[v] < deg[b])) b = v; gone[b] = true; out.push(b); for (const u of g.adj[b]) if (!gone[u]) deg[u]--; }
  return out.reverse();
}
/** Greedy: take the vertices in order, give each the smallest colour (1, 2, 3, ...) not used by a neighbour already coloured. */
export function greedy(g: Graph, order: number[]): number[] {
  const col = new Array(g.names.length).fill(0);
  for (const v of order) { const used = new Set(g.adj[v].map((u) => col[u]).filter(Boolean)); let c = 1; while (used.has(c)) c++; col[v] = c; }
  return col;
}
/** DSatur (Brelaz 1979): always colour the vertex whose neighbours already use the most different colours (ties: most uncoloured neighbours). */
export function dsatur(g: Graph): number[] {
  const n = g.names.length, col = new Array(n).fill(0);
  for (let t = 0; t < n; t++) {
    let best = -1, bs = -1, bd = -1;
    for (let v = 0; v < n; v++) if (!col[v]) { const sat = new Set(g.adj[v].map((u) => col[u]).filter(Boolean)).size, un = g.adj[v].filter((u) => !col[u]).length; if (sat > bs || (sat === bs && un > bd)) { best = v; bs = sat; bd = un; } }
    const used = new Set(g.adj[best].map((u) => col[u]).filter(Boolean)); let c = 1; while (used.has(c)) c++; col[best] = c;
  }
  return col;
}
export const colourCount = (col: number[]) => col.reduce((m, c) => Math.max(m, c), 0);
export const isProper = (g: Graph, col: number[]) => g.adj.every((l, i) => l.every((j) => col[i] > 0 && col[j] > 0 && col[i] !== col[j]));
export const conflicts = (g: Graph, col: number[]): [number, number][] => edgesOf(g).filter(([a, b]) => col[a] > 0 && col[a] === col[b]);

/** Exact chromatic number by branch and bound (DSatur order), with a budget of search nodes. `exact` is false if the budget ran out (then `chi` is the best found, an upper bound). */
export function chromatic(g: Graph, budget = 3_000_000): { chi: number; colouring: number[]; exact: boolean; nodes: number } {
  const n = g.names.length; if (n === 0) return { chi: 0, colouring: [], exact: true, nodes: 0 };
  let best = dsatur(g), ub = colourCount(best); const lb = Math.max(g.adj.some((l) => l.length) ? 2 : 1, cliqueNumber(g, 200000).omega);
  let nodes = 0, aborted = false; const col = new Array(n).fill(0);
  if (ub <= lb) return { chi: ub, colouring: best, exact: true, nodes: 0 };
  const rec = (done: number, used: number) => {
    if (aborted || ub <= lb) return;
    if (++nodes > budget) { aborted = true; return; }
    if (done === n) { ub = used; best = [...col]; return; }
    let v = -1, bs = -1, bd = -1;
    for (let u = 0; u < n; u++) if (!col[u]) { const sat = new Set(g.adj[u].map((w) => col[w]).filter(Boolean)).size, un = g.adj[u].filter((w) => !col[w]).length; if (sat > bs || (sat === bs && un > bd)) { v = u; bs = sat; bd = un; } }
    const forb = new Set(g.adj[v].map((w) => col[w]).filter(Boolean));
    for (let c = 1; c <= Math.min(used + 1, ub - 1); c++) { if (forb.has(c)) continue; col[v] = c; rec(done + 1, Math.max(used, c)); col[v] = 0; if (aborted || ub <= lb) return; }
  };
  rec(0, 0);
  return { chi: ub, colouring: best, exact: !aborted, nodes };
}

/** Clique number by simple branch and bound (Bron-Kerbosch with pivot), with a node budget. */
export function cliqueNumber(g: Graph, budget = 2_000_000): { omega: number; clique: number[]; exact: boolean } {
  const n = g.names.length; let best: number[] = n ? [0] : [], nodes = 0, aborted = false;
  const adj = g.adj.map((l) => new Set(l));
  const rec = (R: number[], P: number[], X: number[]) => {
    if (aborted) return; if (++nodes > budget) { aborted = true; return; }
    if (!P.length && !X.length) { if (R.length > best.length) best = [...R]; return; }
    if (R.length + P.length <= best.length) return;
    let piv = -1, pc = -1; for (const u of [...P, ...X]) { const c = P.filter((w) => adj[u].has(w)).length; if (c > pc) { pc = c; piv = u; } }
    for (const v of P.filter((w) => !adj[piv].has(w))) { rec([...R, v], P.filter((w) => adj[v].has(w)), X.filter((w) => adj[v].has(w))); P = P.filter((w) => w !== v); X = [...X, v]; if (aborted) return; }
  };
  rec([], [...Array(n).keys()], []);
  return { omega: best.length, clique: best, exact: !aborted };
}

/** Two-colour test by breadth-first search. If the graph is not bipartite, returns an odd cycle as a witness. */
export function bipartite(g: Graph): { ok: boolean; side: number[]; oddCycle: number[] } {
  const n = g.names.length, side = new Array(n).fill(-1), par = new Array(n).fill(-1), dep = new Array(n).fill(0);
  for (let s = 0; s < n; s++) {
    if (side[s] >= 0) continue; side[s] = 0; const q = [s];
    for (let h = 0; h < q.length; h++) { const v = q[h]; for (const u of g.adj[v]) {
      if (side[u] < 0) { side[u] = 1 - side[v]; par[u] = v; dep[u] = dep[v] + 1; q.push(u); }
      else if (side[u] === side[v]) { // odd cycle: climb both to the common ancestor
        let a = v, b = u; const pa = [a], pb = [b]; while (a !== b) { if (dep[a] >= dep[b]) { a = par[a]; pa.push(a); } else { b = par[b]; pb.push(b); } }
        pb.pop(); return { ok: false, side, oddCycle: [...pa, ...pb.reverse()] };
      } } }
  }
  return { ok: true, side, oddCycle: [] };
}

export const components = (g: Graph): number[][] => {
  const seen = new Array(g.names.length).fill(false), out: number[][] = [];
  for (let s = 0; s < g.names.length; s++) if (!seen[s]) { const c = [s]; seen[s] = true; for (let h = 0; h < c.length; h++) for (const u of g.adj[c[h]]) if (!seen[u]) { seen[u] = true; c.push(u); } out.push(c.sort((a, b) => a - b)); }
  return out;
};
export const isComplete = (g: Graph) => g.adj.every((l) => l.length === g.names.length - 1);
export const isOddCycle = (g: Graph) => g.names.length % 2 === 1 && g.names.length >= 3 && g.adj.every((l) => l.length === 2) && components(g).length === 1;

/** Brooks' theorem: a connected graph that is neither complete nor an odd cycle has chi <= max degree; otherwise chi = max degree + 1. */
export function brooks(g: Graph): { bound: number; exception: boolean; note: string } {
  const n = g.names.length, D = maxDegree(g);
  if (n === 0) return { bound: 0, exception: false, note: '' };
  if (components(g).length > 1) { const parts = components(g).map((c) => { const idx = new Map(c.map((v, i) => [v, i])); return brooks({ names: c.map((v) => g.names[v]), adj: c.map((v) => g.adj[v].map((u) => idx.get(u)!)) }); }); return { bound: Math.max(...parts.map((p) => p.bound)), exception: parts.some((p) => p.exception), note: 'Worked out piece by piece (each connected piece on its own).' }; }
  if (isComplete(g) || isOddCycle(g)) return { bound: D + 1, exception: true, note: isComplete(g) ? 'Complete graphs are one of the two exceptions: they need max degree + 1 colours.' : 'Odd cycles are one of the two exceptions: they need 3 colours although the max degree is 2.' };
  return { bound: Math.max(D, 1), exception: false, note: '' };
}
/** Euler's test for planarity: a simple planar graph with n >= 3 vertices has at most 3n - 6 edges. Failing it proves "not planar"; passing it proves nothing. */
export function eulerPlanarTest(g: Graph): { edges: number; limit: number; passes: boolean } {
  const n = g.names.length, m = edgesOf(g).length, limit = n >= 3 ? 3 * n - 6 : m; return { edges: m, limit, passes: m <= limit };
}
/** Degeneracy (largest minimum degree over subgraphs); chi <= degeneracy + 1. */
export function degeneracy(g: Graph): number {
  const n = g.names.length, deg = g.adj.map((l) => l.length), gone = new Array(n).fill(false); let d = 0;
  for (let t = 0; t < n; t++) { let b = -1; for (let v = 0; v < n; v++) if (!gone[v] && (b < 0 || deg[v] < deg[b])) b = v; d = Math.max(d, deg[b]); gone[b] = true; for (const u of g.adj[b]) if (!gone[u]) deg[u]--; }
  return d;
}

// ----- chromatic polynomial by deletion-contraction -----
export type Poly = bigint[]; // coefficient of k^i at index i
const padd = (a: Poly, b: Poly): Poly => { const r = new Array(Math.max(a.length, b.length)).fill(0n); a.forEach((x, i) => (r[i] += x)); b.forEach((x, i) => (r[i] += x)); return r; };
const psub = (a: Poly, b: Poly): Poly => { const r = new Array(Math.max(a.length, b.length)).fill(0n); a.forEach((x, i) => (r[i] += x)); b.forEach((x, i) => (r[i] -= x)); return r; };
const pmul = (a: Poly, b: Poly): Poly => { const r = new Array(a.length + b.length - 1).fill(0n); a.forEach((x, i) => b.forEach((y, j) => (r[i + j] += x * y))); return r; };
const trim = (p: Poly): Poly => { const r = [...p]; while (r.length > 1 && r[r.length - 1] === 0n) r.pop(); return r; };

/** Chromatic polynomial P(G, k) = number of proper colourings with k colours. Returns null if the work budget runs out. */
export function chromaticPolynomial(g: Graph, budget = 400_000): Poly | null {
  let calls = 0; let aborted = false;
  // working form: n vertices (0..n-1) and an edge set of "a,b" keys
  const solve = (n: number, edges: [number, number][]): Poly => {
    if (aborted) return [0n];
    if (++calls > budget) { aborted = true; return [0n]; }
    const m = edges.length;
    if (m === 0) { const p = new Array(n + 1).fill(0n); p[n] = 1n; return p; }
    // components first: P multiplies
    const par = [...Array(n).keys()]; const f = (x: number): number => (par[x] === x ? x : (par[x] = f(par[x])));
    for (const [a, b] of edges) par[f(a)] = f(b);
    const roots = new Set<number>(); for (let v = 0; v < n; v++) roots.add(f(v));
    if (roots.size > 1) {
      let res: Poly = [1n];
      for (const r of roots) { const vs: number[] = []; for (let v = 0; v < n; v++) if (f(v) === r) vs.push(v); const mp = new Map(vs.map((v, i) => [v, i])); res = pmul(res, solve(vs.length, edges.filter(([a]) => f(a) === r).map(([a, b]) => [mp.get(a)!, mp.get(b)!] as [number, number]))); }
      return res;
    }
    if (m === n - 1) { let p: Poly = [0n, 1n]; for (let i = 1; i < n; i++) p = pmul(p, [-1n, 1n]); return p; } // tree: k (k-1)^(n-1)
    if (m === (n * (n - 1)) / 2) { let p: Poly = [1n]; for (let i = 0; i < n; i++) p = pmul(p, [BigInt(-i), 1n]); return p; } // complete: falling factorial
    // pick the edge at the most connected vertex, delete it and contract it
    const deg = new Array(n).fill(0); for (const [a, b] of edges) { deg[a]++; deg[b]++; }
    let pick = edges[0], sc = -1; for (const e of edges) { const s = deg[e[0]] + deg[e[1]]; if (s > sc) { sc = s; pick = e; } }
    const [u, v] = pick, key = (a: number, b: number) => (a < b ? a * 1000 + b : b * 1000 + a);
    const del = edges.filter((e) => e !== pick);
    // contraction: merge v into u, then close the gap left by v
    const idx = (x: number) => { const y = x === v ? u : x; return y > v ? y - 1 : y; };
    const seen = new Set<number>(), con: [number, number][] = [];
    for (const e of del) { const a = idx(e[0]), b = idx(e[1]); if (a === b) continue; const k = key(a, b); if (seen.has(k)) continue; seen.add(k); con.push([a, b]); }
    return psub(solve(n, del), solve(n - 1, con));
  };
  const res = solve(g.names.length, edgesOf(g));
  return aborted ? null : trim(res);
}
export function evalPoly(p: Poly, k: number): bigint { let r = 0n; const K = BigInt(k); for (let i = p.length - 1; i >= 0; i--) r = r * K + p[i]; return r; }
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹' };
export function polyText(p: Poly): string {
  const parts: string[] = [];
  for (let i = p.length - 1; i >= 0; i--) {
    const c = p[i]; if (c === 0n) continue; const a = c < 0n ? -c : c;
    const term = i === 0 ? String(a) : (a === 1n ? '' : String(a)) + 'k' + (i > 1 ? String(i).split('').map((d) => SUP[d]).join('') : '');
    parts.push(parts.length === 0 ? (c < 0n ? '−' : '') + term : (c < 0n ? ' − ' : ' + ') + term);
  }
  return parts.join('') || '0';
}
/** Smallest k with P(G,k) > 0 (the chromatic number according to the polynomial). */
export function chiFromPoly(p: Poly): number { for (let k = 0; k < 200; k++) if (evalPoly(p, k) > 0n) return k; return -1; }

// ----- example graphs -----
export const cycleText = (n: number) => Array.from({ length: n }, (_, i) => `${i + 1}-${((i + 1) % n) + 1}`).join(', ');
export const completeText = (n: number) => { const e: string[] = []; for (let i = 1; i <= n; i++) for (let j = i + 1; j <= n; j++) e.push(`${i}-${j}`); return e.join(', '); };
/** Crown graph on 2n vertices: a_i joined to b_j for every i different from j. Listing a1, b1, a2, b2, ... first fixes the order that fools greedy. */
export function crownText(n: number): string {
  const order: string[] = [], e: string[] = []; for (let i = 1; i <= n; i++) order.push('a' + i, 'b' + i);
  for (let i = 1; i <= n; i++) for (let j = 1; j <= n; j++) if (i !== j) e.push(`a${i}-b${j}`);
  return order.join(', ') + '\n' + e.join(', ');
}
export const petersenText = () => '1-2, 2-3, 3-4, 4-5, 5-1, 1-6, 2-7, 3-8, 4-9, 5-10, 6-8, 8-10, 10-7, 7-9, 9-6';
/** Grotzsch graph: the Mycielskian of the 5-cycle, 11 vertices, no triangle, chromatic number 4. */
export function grotzschText(): string {
  const e: string[] = [], nx = (i: number) => (i % 5) + 1, pv = (i: number) => ((i + 3) % 5) + 1;
  const order = ['v1', 'v2', 'v3', 'v4', 'v5', 'u1', 'u2', 'u3', 'u4', 'u5', 'w'];
  for (let i = 1; i <= 5; i++) { e.push(`v${i}-v${nx(i)}`, `u${i}-v${nx(i)}`, `u${i}-v${pv(i)}`, `w-u${i}`); }
  return order.join(', ') + '\n' + e.join(', ');
}
