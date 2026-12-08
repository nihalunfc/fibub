// Join two tables like dplyr or VLOOKUP/XLOOKUP. Plain TypeScript with no DOM.
// A table is an array of rows of text cells; the first row holds the column names.
export type Table = string[][];
export type JoinType = 'inner' | 'left' | 'right' | 'full' | 'anti' | 'semi';
export type JoinOpts = {
  type: JoinType;
  leftKeys: number[];        // key column(s) of the left table
  rightKeys: number[];       // matching key column(s) of the right table (same count)
  trim: boolean;             // ignore spaces at the ends
  ignoreCase: boolean;       // "Ann" = "ann"
  numeric: boolean;          // 7, 7.0 and 007 are the same key
};
export type KeyInfo = { key: string; count: number };
export type JoinReport = {
  leftRows: number; rightRows: number; resultRows: number;
  matchedKeys: number;
  unmatchedLeft: KeyInfo[]; unmatchedRight: KeyInfo[];   // keys with no partner, with how many rows carry them
  unmatchedLeftRows: number; unmatchedRightRows: number;
  dupLeft: KeyInfo[]; dupRight: KeyInfo[];               // keys that appear on more than one row of that table
  manyToMany: string[];                                  // keys duplicated on both sides: every pair is produced
  blankLeft: number; blankRight: number;                 // rows with an empty key (they never match)
};

const NUM = /^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i;
function norm(v: string, o: JoinOpts): string {
  let s = v ?? '';
  if (o.trim) s = s.trim();
  if (o.numeric && NUM.test(s.trim())) return String(Number(s.trim()));
  if (o.ignoreCase) s = s.toLowerCase();
  return s;
}
// A blank key never matches anything (as in Excel), and is counted in the report.
function keyOf(r: string[], cols: number[], o: JoinOpts): string | null {
  const parts = cols.map((c) => norm(r[c] ?? '', o));
  if (parts.some((p) => p.trim() === '')) return null;
  return JSON.stringify(parts);
}
const show = (r: string[], cols: number[]) => cols.map((c) => r[c] ?? '').join(' | ');

export function joinTables(L: Table, R: Table, o: JoinOpts): { table: Table; report: JoinReport } {
  const [lh, ...lb] = L, [rh, ...rb] = R;
  if (!o.leftKeys.length || o.leftKeys.length !== o.rightKeys.length) throw new Error('Choose the same number of key columns on both sides.');
  const lk = lb.map((r) => keyOf(r, o.leftKeys, o)), rk = rb.map((r) => keyOf(r, o.rightKeys, o));
  const rIndex = new Map<string, number[]>(), lIndex = new Map<string, number[]>();
  rk.forEach((k, i) => { if (k !== null) (rIndex.get(k) ?? rIndex.set(k, []).get(k)!).push(i); });
  lk.forEach((k, i) => { if (k !== null) (lIndex.get(k) ?? lIndex.set(k, []).get(k)!).push(i); });

  // Output columns: all left columns, then right columns without its key columns; clashing names get .x and .y.
  const rKeep = rh.map((_, i) => i).filter((i) => !o.rightKeys.includes(i));
  const lNames = new Set(lh), rNames = new Set(rKeep.map((i) => rh[i]));
  const lOut = lh.map((h, i) => (rNames.has(h) && !o.leftKeys.includes(i) ? h + '.x' : h));
  const rOut = rKeep.map((i) => (lNames.has(rh[i]) ? rh[i] + '.y' : rh[i]));
  const lOnly = o.type === 'anti' || o.type === 'semi';
  const out: Table = [lOnly ? lOut : [...lOut, ...rOut]];
  const blankR = rKeep.map(() => ''), blankL = lh.map(() => '');
  const rightPart = (r: string[]) => rKeep.map((i) => r[i] ?? '');
  const matchedL = new Set<number>(), matchedR = new Set<number>();
  const pad = (r: string[], n: number) => (r.length >= n ? r : [...r, ...Array(n - r.length).fill('')]);

  const pairs: [number | null, number | null][] = [];
  if (o.type === 'right') {
    rb.forEach((_, j) => { const m = rk[j] === null ? undefined : lIndex.get(rk[j]!); if (m) m.forEach((i) => pairs.push([i, j])); else pairs.push([null, j]); });
  } else {
    lb.forEach((_, i) => {
      const m = lk[i] === null ? undefined : rIndex.get(lk[i]!);
      if (o.type === 'anti') { if (!m) pairs.push([i, null]); }
      else if (o.type === 'semi') { if (m) pairs.push([i, null]); }
      else if (m) m.forEach((j) => pairs.push([i, j]));
      else if (o.type === 'left' || o.type === 'full') pairs.push([i, null]);
    });
    if (o.type === 'full') rb.forEach((_, j) => { const m = rk[j] === null ? undefined : lIndex.get(rk[j]!); if (!m) pairs.push([null, j]); });
  }
  for (const [i, j] of pairs) {
    if (i !== null && j !== null) { matchedL.add(i); matchedR.add(j); }
    if (lOnly) { out.push(pad(lb[i!], lh.length)); continue; }
    const left = i === null ? blankL.slice() : pad(lb[i], lh.length).slice();
    if (i === null && j !== null) o.leftKeys.forEach((c, n) => { left[c] = rb[j][o.rightKeys[n]] ?? ''; }); // key from the right table
    out.push([...left, ...(j === null ? blankR : rightPart(rb[j]))]);
  }

  const tally = (keys: (string | null)[], rows: string[][], cols: number[], keep: (i: number) => boolean) => {
    const m = new Map<string, KeyInfo>();
    keys.forEach((k, i) => { if (k !== null && keep(i)) { const e = m.get(k); if (e) e.count++; else m.set(k, { key: show(rows[i], cols), count: 1 }); } });
    return [...m.values()];
  };
  const dup = (idx: Map<string, number[]>, rows: string[][], cols: number[]) => [...idx.values()].filter((a) => a.length > 1).map((a) => ({ key: show(rows[a[0]], cols), count: a.length }));
  const unL = tally(lk, lb, o.leftKeys, (i) => !rIndex.has(lk[i]!)), unR = tally(rk, rb, o.rightKeys, (j) => !lIndex.has(rk[j]!));
  const m2m: string[] = [];
  for (const [k, a] of lIndex) { const b = rIndex.get(k); if (b && a.length > 1 && b.length > 1) m2m.push(`${show(lb[a[0]], o.leftKeys)} (${a.length} x ${b.length} = ${a.length * b.length} rows)`); }
  const report: JoinReport = {
    leftRows: lb.length, rightRows: rb.length, resultRows: out.length - 1,
    matchedKeys: [...lIndex.keys()].filter((k) => rIndex.has(k)).length,
    unmatchedLeft: unL, unmatchedRight: unR,
    unmatchedLeftRows: unL.reduce((s, e) => s + e.count, 0), unmatchedRightRows: unR.reduce((s, e) => s + e.count, 0),
    dupLeft: dup(lIndex, lb, o.leftKeys), dupRight: dup(rIndex, rb, o.rightKeys), manyToMany: m2m,
    blankLeft: lk.filter((k) => k === null).length, blankRight: rk.filter((k) => k === null).length,
  };
  return { table: out, report };
}
