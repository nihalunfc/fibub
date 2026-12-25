// Reshape tables the way R tidyr does: wide to long (pivot_longer), long to wide (pivot_wider) and transpose.
// Plain TypeScript with no DOM. A table is an array of rows of text cells; the first row holds the column names.
export type Table = string[][];

export const isBlank = (s: string | undefined) => s === undefined || s.trim() === '';
const toNum = (s: string) => (s.trim() === '' || !Number.isFinite(Number(s.trim().replace(/,/g, '.') as string)) ? NaN : Number(s.trim().replace(/,/g, '.')));
export const fmtNum = (x: number) => (Number.isFinite(x) ? String(Number(x.toPrecision(15))) : '');

export type LongOpts = {
  idCols: number[];          // columns that stay as they are
  valueCols: number[];       // columns turned into rows
  namesTo: string[];         // name(s) of the new column(s) that hold the old column names
  valuesTo: string;          // name of the new column that holds the values
  sep?: string;              // split old column names at this text into several namesTo columns ('' = no split)
  dropBlank?: boolean;       // drop rows whose value is empty (tidyr values_drop_na)
  order?: 'row' | 'column';  // 'row' (tidyr): all values of one input row together; 'column' (melt in R data.table and pandas): one old column after another
};

// tidyr::pivot_longer. Rows come out in input order, and within a row in the order of the chosen columns.
export function wideToLong(t: Table, o: LongOpts): Table {
  const [head, ...body] = t;
  const names = o.namesTo.length ? o.namesTo : ['name'];
  const out: Table = [[...o.idCols.map((i) => head[i]), ...names, o.valuesTo]];
  const pairs: [string[], number][] = [];
  if (o.order === 'column') for (const v of o.valueCols) for (const r of body) pairs.push([r, v]);
  else for (const r of body) for (const v of o.valueCols) pairs.push([r, v]);
  {
    for (const [r, v] of pairs) {
      const val = r[v] ?? '';
      if (o.dropBlank && isBlank(val)) continue;
      let keys: string[];
      if (o.sep && names.length > 1) {
        const parts = head[v].split(o.sep);
        // More pieces than columns: the extra text stays in the last column; fewer: the rest is empty.
        keys = parts.length > names.length ? [...parts.slice(0, names.length - 1), parts.slice(names.length - 1).join(o.sep)] : [...parts, ...Array(names.length - parts.length).fill('')];
      } else keys = [head[v]];
      out.push([...o.idCols.map((i) => r[i] ?? ''), ...keys, val]);
    }
  }
  return out;
}

export type Agg = 'first' | 'last' | 'mean' | 'sum' | 'count' | 'min' | 'max';
export type WideOpts = {
  idCols: number[];          // columns that identify one row of the result (can be empty)
  namesFrom: number[];       // column(s) whose values become the new column names (several are joined with "_")
  valuesFrom: number;        // column that holds the values
  agg: Agg;                  // what to do when several rows share the same id and name
  fill: string;              // text for cells with no data
  sep?: string;
};
export type WideResult = { table: Table; duplicates: number; cells: number };

// tidyr::pivot_wider (names_sort = FALSE: new columns in order of first appearance).
export function longToWide(t: Table, o: WideOpts): WideResult {
  const [head, ...body] = t;
  const sep = o.sep ?? '_';
  const colKeys: string[] = [], colIdx = new Map<string, number>();
  const rowKeys: string[][] = [], rowIdx = new Map<string, number>();
  const cells = new Map<string, string[]>();
  for (const r of body) {
    const idv = o.idCols.map((i) => r[i] ?? '');
    const nm = o.namesFrom.map((i) => r[i] ?? '').join(sep);
    const rk = JSON.stringify(idv);
    if (!rowIdx.has(rk)) { rowIdx.set(rk, rowKeys.length); rowKeys.push(idv); }
    if (!colIdx.has(nm)) { colIdx.set(nm, colKeys.length); colKeys.push(nm); }
    const ck = rk + '\u0000' + nm;
    const a = cells.get(ck); const v = r[o.valuesFrom] ?? '';
    if (a) a.push(v); else cells.set(ck, [v]);
  }
  let duplicates = 0;
  const out: Table = [[...o.idCols.map((i) => head[i]), ...colKeys]];
  rowKeys.forEach((idv, ri) => {
    const row = [...idv];
    for (const nm of colKeys) {
      const a = cells.get(JSON.stringify(idv) + '\u0000' + nm);
      if (!a) { row.push(o.fill); continue; }
      if (a.length > 1) duplicates++;
      row.push(aggregate(a, o.agg, o.fill));
    }
    out.push(row);
  });
  void rowIdx;
  return { table: out, duplicates, cells: rowKeys.length * colKeys.length };
}

export function aggregate(a: string[], agg: Agg, fill: string): string {
  if (agg === 'first') return a[0];
  if (agg === 'last') return a[a.length - 1];
  if (agg === 'count') return String(a.filter((x) => !isBlank(x)).length);
  const n = a.map(toNum).filter((x) => !Number.isNaN(x));
  if (!n.length) return fill;
  if (agg === 'sum') return fmtNum(n.reduce((s, x) => s + x, 0));
  if (agg === 'mean') return fmtNum(n.reduce((s, x) => s + x, 0) / n.length);
  if (agg === 'min') return fmtNum(Math.min(...n));
  return fmtNum(Math.max(...n));
}

// Rows become columns and columns become rows (the first column becomes the new header row when `header` is on).
export function transpose(t: Table): Table {
  const w = Math.max(0, ...t.map((r) => r.length));
  const out: Table = [];
  for (let c = 0; c < w; c++) out.push(t.map((r) => r[c] ?? ''));
  return out;
}

// Pad ragged rows so every row has as many cells as the header.
export function square(t: Table): Table {
  const w = Math.max(0, ...t.map((r) => r.length));
  return t.map((r) => (r.length === w ? r : [...r, ...Array(w - r.length).fill('')]));
}
