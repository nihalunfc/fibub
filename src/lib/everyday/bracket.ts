// Tournament bracket maker: single and double elimination (byes, seeding), and round robin (circle method).
// Matches say where each side comes from; resolve() works out who plays whom from the results entered so far.
export type Src = { t: 'team'; i: number } | { t: 'win'; m: string } | { t: 'lose'; m: string };
export type Match = { id: string; section: 'W' | 'L' | 'F'; round: number; no: number; a: Src; b: Src; gf2?: boolean };
export type Result = 'a' | 'b';
export type Res = Record<string, Result>;

/** Standard seed order for a bracket of `size` (a power of 2): 1 plays the lowest seed, 1 and 2 meet only in the final. */
export function seedOrder(size: number): number[] {
  let s = [1];
  while (s.length < size) { const n = s.length * 2; s = s.flatMap((x) => [x, n + 1 - x]); }
  return s;
}
export const pow2 = (n: number) => { let p = 1; while (p < n) p *= 2; return p; };

const team = (i: number): Src => ({ t: 'team', i });
const win = (m: string): Src => ({ t: 'win', m });
const lose = (m: string): Src => ({ t: 'lose', m });

export function buildSingle(n: number): Match[] {
  const size = Math.max(2, pow2(n)), order = seedOrder(size), out: Match[] = [];
  for (let j = 0; j < size / 2; j++) out.push({ id: `W1-${j + 1}`, section: 'W', round: 1, no: j, a: team(order[2 * j] - 1), b: team(order[2 * j + 1] - 1) });
  for (let r = 2, c = size / 4; c >= 1; r++, c /= 2) for (let j = 0; j < c; j++) out.push({ id: `W${r}-${j + 1}`, section: 'W', round: r, no: j, a: win(`W${r - 1}-${2 * j + 1}`), b: win(`W${r - 1}-${2 * j + 2}`) });
  return out;
}

/** Double elimination for 3 or more teams (a bracket of 4, 8, 16, ...). Ends with a final and, if the loser-bracket team wins it, a second final. */
export function buildDouble(n: number): Match[] {
  const out = buildSingle(Math.max(n, 4)), size = pow2(Math.max(n, 4)), k = Math.log2(size);
  const L = (r: number, j: number) => `L${r}-${j + 1}`;
  const add = (r: number, j: number, a: Src, b: Src) => out.push({ id: L(r, j), section: 'L', round: r, no: j, a, b });
  for (let j = 0; j < size / 4; j++) add(1, j, lose(`W1-${2 * j + 1}`), lose(`W1-${2 * j + 2}`));
  for (let r = 1; r <= k - 1; r++) {
    const cnt = size / 2 ** (r + 1);
    for (let j = 0; j < cnt; j++) add(2 * r, j, win(L(2 * r - 1, j)), lose(`W${r + 1}-${j + 1}`));
    if (r <= k - 2) for (let j = 0; j < cnt / 2; j++) add(2 * r + 1, j, win(L(2 * r, 2 * j)), win(L(2 * r, 2 * j + 1)));
  }
  const wf = `W${k}-1`, lf = L(2 * (k - 1), 0);
  out.push({ id: 'F1', section: 'F', round: 1, no: 0, a: win(wf), b: win(lf) });
  out.push({ id: 'F2', section: 'F', round: 2, no: 0, a: win(wf), b: win(lf), gf2: true });
  return out;
}

export type Slot = number | null | -1; // team index; null = not known yet; -1 = nobody will ever be here (a bye)
export type Resolved = { m: Match; a: Slot; b: Slot; winner: Slot; loser: Slot; live: boolean };

export function resolve(ms: Match[], res: Res, n: number): Map<string, Resolved> {
  const out = new Map<string, Resolved>();
  const byId = new Map(ms.map((m) => [m.id, m]));
  const get = (id: string): Resolved => {
    const hit = out.get(id); if (hit) return hit;
    const m = byId.get(id)!;
    const slot = (s: Src): Slot => (s.t === 'team' ? (s.i < n ? s.i : -1) : s.t === 'win' ? get(s.m).winner : get(s.m).loser);
    const a = slot(m.a), b = slot(m.b);
    let winner: Slot = null, loser: Slot = null, live = false;
    if (m.gf2) {
      const f1 = get('F1');
      if (f1.winner !== null && f1.winner !== -1 && f1.winner === f1.b) { live = true; const w = res[m.id]; if (w) { winner = w === 'a' ? a : b; loser = w === 'a' ? b : a; } }
      else if (f1.winner !== null) { winner = -1; loser = -1; }
      const r: Resolved = { m, a, b, winner, loser, live }; out.set(id, r); return r;
    }
    if (a === -1 && b === -1) { winner = -1; loser = -1; }
    else if (a === -1) { winner = b; loser = -1; }
    else if (b === -1) { winner = a; loser = -1; }
    else if (a !== null && b !== null) {
      live = true; const w = res[id];
      if (w) { winner = w === 'a' ? a : b; loser = w === 'a' ? b : a; }
    }
    const r: Resolved = { m, a, b, winner, loser, live }; out.set(id, r); return r;
  };
  ms.forEach((m) => get(m.id));
  return out;
}

export function champion(ms: Match[], rs: Map<string, Resolved>): number | null {
  const last = ms.find((m) => m.gf2);
  if (last) { const f1 = rs.get('F1')!, f2 = rs.get('F2')!; if (f1.winner === null) return null; if (f1.winner === f1.a) return f1.winner as number; return f2.winner !== null && f2.winner !== -1 ? (f2.winner as number) : null; }
  const lastW = ms.filter((m) => m.section === 'W').slice(-1)[0];
  const w = rs.get(lastW.id)!.winner; return w === null || w === -1 ? null : w;
}

/** Round robin by the circle method: every team plays every other once. Odd numbers get a rest (bye) each round. */
export function roundRobin(n: number): { a: number; b: number }[][] {
  if (n < 2) return [];
  const ids: (number | null)[] = Array.from({ length: n }, (_, i) => i);
  if (n % 2) ids.push(null);
  const m = ids.length, rounds: { a: number; b: number }[][] = [];
  for (let r = 0; r < m - 1; r++) {
    const round: { a: number; b: number }[] = [];
    for (let i = 0; i < m / 2; i++) {
      const x = ids[i], y = ids[m - 1 - i];
      if (x === null || y === null) continue;
      round.push(i === 0 && r % 2 ? { a: y, b: x } : { a: x, b: y });
    }
    rounds.push(round);
    ids.splice(1, 0, ids.pop()!);
  }
  return rounds;
}

export type Outcome = 'a' | 'd' | 'b';
export function standings(n: number, rounds: { a: number; b: number }[][], res: Record<string, Outcome>) {
  const t = Array.from({ length: n }, (_, i) => ({ i, p: 0, w: 0, d: 0, l: 0, played: 0 }));
  rounds.forEach((rd, r) => rd.forEach((g, j) => {
    const o = res[`${r}-${j}`]; if (!o) return;
    const A = t[g.a], B = t[g.b]; A.played++; B.played++;
    if (o === 'a') { A.w++; A.p += 3; B.l++; } else if (o === 'b') { B.w++; B.p += 3; A.l++; } else { A.d++; B.d++; A.p++; B.p++; }
  }));
  return t.sort((x, y) => y.p - x.p || y.w - x.w || x.i - y.i);
}
