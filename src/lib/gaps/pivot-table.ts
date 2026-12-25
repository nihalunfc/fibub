// Pivot a table (first row = column names). Pure logic, no DOM.
export type Table = string[][];
export type Agg = 'count' | 'sum' | 'avg' | 'min' | 'max' | 'distinct';
export type ValueDef = { col: string; agg: Agg };
export type Filter = { col: string; values: string[]; not?: boolean };
export type Opts = {
  rows: string[]; cols?: string; values: ValueDef[]; filters?: Filter[];
  sort?: 'label' | 'value-desc' | 'value-asc'; // value sorts use the first value, row totals
};
export type Pivot = {
  rowFields: string[]; rowKeys: string[][]; colKeys: string[]; values: ValueDef[];
  cells: (number | null)[][][]; // [row][col][value]
  rowTotals: (number | null)[][]; // [row][value]
  colTotals: (number | null)[][]; // [col][value]
  grand: (number | null)[]; // [value]
  used: number; skipped: number; notes: string[];
};

export const AGG_NAMES: Record<Agg, string> = { count: 'Count', sum: 'Sum', avg: 'Average', min: 'Minimum', max: 'Maximum', distinct: 'Distinct count' };
export const BLANK = '(blank)';

/** A number from a cell: allows commas, currency signs, a % sign and brackets for negatives. */
export function toNum(v: string): number | null {
  let s = (v ?? '').trim();
  if (!s) return null;
  let neg = false;
  if (/^\(.*\)$/.test(s)) { neg = true; s = s.slice(1, -1); }
  s = s.replace(/[,\s$£€₹%]/g, '');
  if (!/^[-+]?(\d+\.?\d*|\.\d+)(e[-+]?\d+)?$/i.test(s)) return null;
  const n = Number(s);
  return neg ? -n : n;
}

function aggregate(recs: string[][], idx: number, agg: Agg): number | null {
  if (agg === 'count') return recs.length;
  if (agg === 'distinct') return new Set(recs.map((r) => (r[idx] ?? '').trim()).filter((x) => x !== '')).size;
  const nums = recs.map((r) => toNum(r[idx])).filter((x): x is number => x !== null);
  if (!nums.length) return null;
  if (agg === 'sum') return nums.reduce((a, b) => a + b, 0);
  if (agg === 'avg') return nums.reduce((a, b) => a + b, 0) / nums.length;
  if (agg === 'min') return Math.min(...nums);
  return Math.max(...nums);
}

const cmp = (a: string, b: string) => a.localeCompare(b, 'en', { numeric: true, sensitivity: 'base' });
const lab = (v: string | undefined) => { const s = (v ?? '').trim(); return s === '' ? BLANK : s; };

export function pivot(T: Table, o: Opts): Pivot {
  const header = (T[0] ?? []).map((h) => h.trim());
  const ix = (c: string) => header.findIndex((h) => h.toLowerCase() === c.trim().toLowerCase());
  const notes: string[] = [];
  const res: Pivot = { rowFields: o.rows, rowKeys: [], colKeys: [], values: o.values, cells: [], rowTotals: [], colTotals: [], grand: [], used: 0, skipped: 0, notes };
  const rIdx = o.rows.map(ix), cIdx = o.cols ? ix(o.cols) : -1;
  if (rIdx.includes(-1) || (o.cols && cIdx < 0) || o.values.some((v) => ix(v.col) < 0 && v.agg !== 'count')) { notes.push('A chosen column is not in the table.'); return res; }
  if (!o.values.length) { notes.push('Choose a value to calculate.'); return res; }
  const vIdx = o.values.map((v) => ix(v.col));
  const fl = (o.filters ?? []).filter((f) => ix(f.col) >= 0).map((f) => ({ i: ix(f.col), set: new Set(f.values.map((x) => x.trim().toLowerCase())), not: !!f.not }));
  const recs = T.slice(1).filter((r) => fl.every((f) => f.set.has((r[f.i] ?? '').trim().toLowerCase()) !== f.not));
  res.used = recs.length; res.skipped = Math.max(0, T.length - 1 - recs.length);
  // Group
  const rk = (r: string[]) => rIdx.map((i) => lab(r[i]));
  const rowMap = new Map<string, { key: string[]; recs: string[][] }>();
  const colMap = new Set<string>();
  for (const r of recs) {
    const k = rk(r), id = k.join('\u0001');
    (rowMap.get(id) ?? rowMap.set(id, { key: k, recs: [] }).get(id)!).recs.push(r);
    if (cIdx >= 0) colMap.add(lab(r[cIdx]));
  }
  let rows = [...rowMap.values()];
  const colKeys = cIdx >= 0 ? [...colMap].sort(cmp) : ['Total'];
  res.colKeys = colKeys;
  const calc = (rs: string[][]) => o.values.map((v, vi) => aggregate(rs, vIdx[vi], v.agg));
  const cellsFor = (rs: string[][]) => colKeys.map((c) => calc(cIdx >= 0 ? rs.filter((r) => lab(r[cIdx]) === c) : rs));
  let data = rows.map((g) => ({ key: g.key, cells: cellsFor(g.recs), total: calc(g.recs) }));
  const sort = o.sort ?? 'label';
  const lbl = (a: { key: string[] }, b: { key: string[] }) => { for (let i = 0; i < a.key.length; i++) { const c = cmp(a.key[i], b.key[i]); if (c) return c; } return 0; };
  if (sort === 'label') data.sort(lbl);
  else data.sort((a, b) => { const x = a.total[0] ?? -Infinity, y = b.total[0] ?? -Infinity; return (sort === 'value-desc' ? y - x : x - y) || lbl(a, b); });
  res.rowKeys = data.map((d) => d.key);
  res.cells = data.map((d) => d.cells);
  res.rowTotals = data.map((d) => d.total);
  res.colTotals = cIdx >= 0 ? colKeys.map((c) => calc(recs.filter((r) => lab(r[cIdx]) === c))) : [calc(recs)];
  res.grand = calc(recs);
  // Non-numbers ignored?
  o.values.forEach((v, vi) => {
    if (['sum', 'avg', 'min', 'max'].includes(v.agg)) {
      const bad = recs.filter((r) => (r[vIdx[vi]] ?? '').trim() !== '' && toNum(r[vIdx[vi]]) === null).length;
      if (bad) notes.push(`${bad.toLocaleString('en')} cell${bad === 1 ? '' : 's'} in "${v.col}" are not numbers and were left out of the ${AGG_NAMES[v.agg].toLowerCase()}.`);
    }
  });
  return res;
}

/** Share of the grand total (0 to 1) for count and sum values; null for other aggregates. */
export function share(p: Pivot, vi: number, x: number | null): number | null {
  const g = p.grand[vi];
  if (x === null || g === null || g === 0 || !['count', 'sum'].includes(p.values[vi].agg)) return null;
  return x / g;
}

export const valueLabel = (v: ValueDef) => (v.agg === 'count' ? 'Count of rows' : `${AGG_NAMES[v.agg]} of ${v.col}`);
export const fmt = (n: number | null, pct = false) => (n === null ? '' : pct ? (n * 100).toFixed(1) + '%' : String(+n.toFixed(4)));

/** Rows of text for CSV or paste into Excel: header, one line per row, then a Total line. */
export function toRows(p: Pivot, opts: { totals?: boolean; percent?: boolean } = {}): string[][] {
  const t = opts.totals !== false;
  const many = p.values.length > 1;
  const head = [...p.rowFields];
  const colTitle = (c: string, v: ValueDef) => (p.colKeys.length === 1 && c === 'Total' ? valueLabel(v) : many ? `${c}: ${valueLabel(v)}` : c);
  p.colKeys.forEach((c) => p.values.forEach((v) => head.push(colTitle(c, v))));
  if (t && !(p.colKeys.length === 1 && p.colKeys[0] === 'Total')) p.values.forEach((v) => head.push('Total: ' + valueLabel(v)));
  const cellText = (x: number | null, vi: number) => (opts.percent ? fmt(share(p, vi, x), true) || fmt(x) : fmt(x));
  const hasTot = t && !(p.colKeys.length === 1 && p.colKeys[0] === 'Total');
  const out = [head];
  p.rowKeys.forEach((k, ri) => {
    const r = [...k];
    p.colKeys.forEach((_, ci) => p.values.forEach((_v, vi) => r.push(cellText(p.cells[ri][ci][vi], vi))));
    if (hasTot) p.values.forEach((_v, vi) => r.push(cellText(p.rowTotals[ri][vi], vi)));
    out.push(r);
  });
  if (t) {
    const r = ['Grand total', ...p.rowFields.slice(1).map(() => '')];
    p.colKeys.forEach((_, ci) => p.values.forEach((_v, vi) => r.push(cellText(p.colTotals[ci][vi], vi))));
    if (hasTot) p.values.forEach((_v, vi) => r.push(cellText(p.grand[vi], vi)));
    out.push(r);
  }
  return out;
}
const q = (s: string) => (/[",\n\r]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
export const rowsToCsv = (rows: string[][]) => rows.map((r) => r.map(q).join(',')).join('\r\n');
export const rowsToTsv = (rows: string[][]) => rows.map((r) => r.map((c) => c.replace(/[\t\r\n]+/g, ' ')).join('\t')).join('\n');
