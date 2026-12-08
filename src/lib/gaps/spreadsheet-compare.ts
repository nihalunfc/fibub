// Compare two tables (first row = column names). Pure logic, no DOM.
export type Table = string[][];
export type Opts = { keys: string[]; byPosition?: boolean; trim?: boolean; ignoreCase?: boolean };
export type CellChange = { col: string; old: string; new: string };
export type Changed = { key: string; rowA: number; rowB: number; cells: CellChange[] };
export type RowRef = { key: string; row: number; values: string[] };
export type Diff = {
  common: string[]; onlyA: string[]; onlyB: string[];
  added: RowRef[]; removed: RowRef[]; changed: Changed[];
  same: number; rowsA: number; rowsB: number; notes: string[];
};

const norm = (v: string | undefined, o: Opts) => { let s = v ?? ''; if (o.trim !== false) s = s.trim(); if (o.ignoreCase) s = s.toLowerCase(); return s; };
const numEq = (a: string, b: string) => {
  const x = a.replace(/,/g, ''), y = b.replace(/,/g, '');
  return x !== '' && y !== '' && isFinite(Number(x)) && isFinite(Number(y)) && Number(x) === Number(y);
};

/** Columns present in both files (matched by name, ignoring spaces and capitals around the name), and those only in one. */
export function columnDiff(a: string[], b: string[]) {
  const k = (s: string) => s.trim().toLowerCase();
  const bm = new Map(b.map((n, i) => [k(n), i] as const));
  const am = new Set(a.map(k));
  const common: { name: string; ia: number; ib: number }[] = [];
  a.forEach((n, ia) => { const ib = bm.get(k(n)); if (ib !== undefined) common.push({ name: n.trim(), ia, ib }); });
  return { common, onlyA: a.filter((n) => !bm.has(k(n))), onlyB: b.filter((n) => !am.has(k(n))) };
}

export function compare(A: Table, B: Table, o: Opts): Diff {
  const notes: string[] = [];
  const ha = A[0] ?? [], hb = B[0] ?? [];
  const ra = A.slice(1), rb = B.slice(1);
  const cd = columnDiff(ha, hb);
  const out: Diff = { common: cd.common.map((c) => c.name), onlyA: cd.onlyA, onlyB: cd.onlyB, added: [], removed: [], changed: [], same: 0, rowsA: ra.length, rowsB: rb.length, notes };
  const cellsOf = (ra_: string[], rb_: string[]) => {
    const cells: CellChange[] = [];
    for (const c of cd.common) {
      const x = ra_[c.ia] ?? '', y = rb_[c.ib] ?? '';
      if (norm(x, o) !== norm(y, o) && !numEq(x, y)) cells.push({ col: c.name, old: x, new: y });
    }
    return cells;
  };
  const pairs = (ka: (r: string[], i: number) => string, kb: (r: string[], i: number) => string) => {
    const mapB = new Map<string, number[]>();
    rb.forEach((r, i) => { const k = kb(r, i); (mapB.get(k) ?? mapB.set(k, []).get(k)!).push(i); });
    const used = new Set<number>();
    ra.forEach((r, i) => {
      const k = ka(r, i), list = mapB.get(k);
      const j = list?.shift();
      if (j === undefined) { out.removed.push({ key: k, row: i + 2, values: r }); return; }
      used.add(j);
      const cells = cellsOf(r, rb[j]);
      if (cells.length) out.changed.push({ key: k, rowA: i + 2, rowB: j + 2, cells }); else out.same++;
    });
    rb.forEach((r, j) => { if (!used.has(j)) out.added.push({ key: kb(r, j), row: j + 2, values: r }); });
  };
  if (o.byPosition) {
    const n = Math.max(ra.length, rb.length);
    // Position mode: row i against row i, extra rows count as removed or added.
    for (let i = 0; i < n; i++) {
      if (i >= rb.length) out.removed.push({ key: 'row ' + (i + 2), row: i + 2, values: ra[i] });
      else if (i >= ra.length) out.added.push({ key: 'row ' + (i + 2), row: i + 2, values: rb[i] });
      else { const cells = cellsOf(ra[i], rb[i]); if (cells.length) out.changed.push({ key: 'row ' + (i + 2), rowA: i + 2, rowB: i + 2, cells }); else out.same++; }
    }
    return out;
  }
  if (!o.keys.length) { notes.push('Choose at least one key column, or compare by row position.'); return out; }
  const kidx = (h: string[]) => o.keys.map((k) => h.findIndex((n) => n.trim().toLowerCase() === k.trim().toLowerCase()));
  const ia = kidx(ha), ib = kidx(hb);
  if (ia.includes(-1) || ib.includes(-1)) { notes.push('A key column is missing from one of the files. Pick a column both files have.'); return out; }
  const mk = (idx: number[]) => (r: string[]) => idx.map((i) => norm(r[i], { ...o, ignoreCase: true })).join(' | ');
  const fa = mk(ia), fb = mk(ib);
  const seenA = new Map<string, number>(), seenB = new Map<string, number>();
  const dupe = (m: Map<string, number>, k: string) => m.set(k, (m.get(k) ?? 0) + 1);
  ra.forEach((r) => dupe(seenA, fa(r))); rb.forEach((r) => dupe(seenB, fb(r)));
  const da = [...seenA.values()].filter((n) => n > 1).length, db = [...seenB.values()].filter((n) => n > 1).length;
  if (da || db) notes.push(`Some keys repeat (${da} in the first file, ${db} in the second). Repeated keys are matched in the order they appear.`);
  pairs((r) => fa(r), (r) => fb(r));
  return out;
}

const q = (s: string) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
/** The diff as CSV: one line per changed cell, added row or removed row. */
export function diffCsv(d: Diff): string {
  const lines = [['Change', 'Key', 'Row in file A', 'Row in file B', 'Column', 'Old value', 'New value']];
  for (const r of d.removed) lines.push(['removed', r.key, String(r.row), '', '', r.values.join(' | '), '']);
  for (const r of d.added) lines.push(['added', r.key, '', String(r.row), '', '', r.values.join(' | ')]);
  for (const c of d.changed) for (const x of c.cells) lines.push(['changed', c.key, String(c.rowA), String(c.rowB), x.col, x.old, x.new]);
  return lines.map((l) => l.map(q).join(',')).join('\r\n');
}
