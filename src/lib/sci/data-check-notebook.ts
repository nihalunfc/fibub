// Data check notebook: a table and an ordered list of steps (filter, sort, new column, group, plot). Running the steps
// in order gives the same result every time; the log and the final table can be exported so an analysis can be repeated.
// Plain TypeScript, no DOM. Reuses the table reader (dataset), the formula reader (expr) and the CSV writer.
import { readTable, cellNumber, isMissing, toCsvText, type Table } from './dataset.ts';
import { parse, compile, variables } from './expr.ts';

export type Op = '=' | '!=' | '>' | '>=' | '<' | '<=' | 'contains' | 'empty' | 'notempty';
export type Agg = 'count' | 'sum' | 'mean' | 'median' | 'min' | 'max';
export type Step =
  | { type: 'filter'; column: string; op: Op; value: string }
  | { type: 'sort'; column: string; dir: 'asc' | 'desc' }
  | { type: 'newcol'; name: string; formula: string }
  | { type: 'group'; by: string; aggs: { fn: Agg; column: string }[] }
  | { type: 'plot'; kind: 'scatter' | 'line' | 'histogram' | 'bar'; x: string; y: string };

export type Out = { table: Table; plot?: { kind: string; x: string; y: string; xs: number[]; ys: number[]; labels?: string[] }; text: string; error?: string };
export const OPS: Record<Op, string> = { '=': 'is', '!=': 'is not', '>': 'is more than', '>=': 'is at least', '<': 'is less than', '<=': 'is at most', contains: 'contains', empty: 'is empty', notempty: 'is not empty' };
export const AGGS: Agg[] = ['count', 'sum', 'mean', 'median', 'min', 'max'];

export const clean = (x: number) => (Number.isFinite(x) ? String(+x.toPrecision(12)) : '');
/** A column name as it is written inside a formula: letters, digits and _ only. */
export const alias = (name: string) => { const a = name.replace(/[^\p{L}\p{N}_]+/gu, '_').replace(/^_+|_+$/g, ''); return /^\p{L}|^_/u.test(a) ? a : `_${a}`; };

export function describe(s: Step): string {
  switch (s.type) {
    case 'filter': return `Keep rows where ${s.column} ${OPS[s.op]}${s.op === 'empty' || s.op === 'notempty' ? '' : ` ${s.value}`}`;
    case 'sort': return `Sort by ${s.column}, ${s.dir === 'asc' ? 'smallest first' : 'largest first'}`;
    case 'newcol': return `New column ${s.name} = ${s.formula}`;
    case 'group': return `Group by ${s.by} and work out ${s.aggs.map((a) => (a.fn === 'count' ? 'count' : `${a.fn} of ${a.column}`)).join(', ')}`;
    case 'plot': return `Plot ${s.kind === 'histogram' ? `a histogram of ${s.x}` : `${s.y} against ${s.x} (${s.kind})`}`;
  }
}

const col = (t: Table, name: string) => { const i = t.head.indexOf(name); if (i < 0) throw new Error(`There is no column called "${name}" at this step.`); return i; };
const median = (v: number[]) => { const s = [...v].sort((a, b) => a - b), n = s.length; return n % 2 ? s[(n - 1) / 2] : (s[n / 2 - 1] + s[n / 2]) / 2; };

export function applyStep(t: Table, s: Step): Out {
  switch (s.type) {
    case 'filter': {
      const i = col(t, s.column), num = Number(s.value.trim());
      const keep = (c: string) => {
        if (s.op === 'empty') return isMissing(c);
        if (s.op === 'notempty') return !isMissing(c);
        if (s.op === 'contains') return c.toLowerCase().includes(s.value.toLowerCase());
        const numeric = s.value.trim() !== '' && Number.isFinite(num) && Number.isFinite(cellNumber(c));
        const a: number | string = numeric ? cellNumber(c) : c.trim().toLowerCase(), b: number | string = numeric ? num : s.value.trim().toLowerCase();
        if (isMissing(c) && s.op !== '!=') return false;
        switch (s.op) { case '=': return a === b; case '!=': return a !== b; case '>': return a > b; case '>=': return a >= b; case '<': return a < b; case '<=': return a <= b; default: return false; }
      };
      const rows = t.rows.filter((r) => keep(r[i]));
      return { table: { ...t, rows }, text: `Kept ${rows.length} of ${t.rows.length} rows.` };
    }
    case 'sort': {
      const i = col(t, s.column), k = s.dir === 'asc' ? 1 : -1;
      const nums = t.rows.every((r) => isMissing(r[i]) || Number.isFinite(cellNumber(r[i])));
      const rows = t.rows.map((r, n) => [r, n] as const).sort(([a, x], [b, y]) => {
        const am = isMissing(a[i]), bm = isMissing(b[i]);
        if (am || bm) return am && bm ? x - y : am ? 1 : -1; // empty cells go last either way
        const c = nums ? cellNumber(a[i]) - cellNumber(b[i]) : a[i].localeCompare(b[i], 'en', { numeric: true, sensitivity: 'base' });
        return c * k || x - y;
      }).map(([r]) => r);
      return { table: { ...t, rows }, text: `Sorted ${rows.length} rows (${nums ? 'as numbers' : 'as text'}).` };
    }
    case 'newcol': {
      const name = s.name.trim();
      if (!name) throw new Error('Give the new column a name.');
      if (t.head.some((h) => h.toLowerCase() === name.toLowerCase())) throw new Error(`There is already a column called "${name}".`);
      let f: ReturnType<typeof compile>, used: string[];
      try { const tree = parse(s.formula); used = variables(tree); f = compile(tree, used); } catch (e) { throw new Error(`Could not read the formula: ${(e as Error).message}`); }
      const idx = used.map((u) => { const k = t.head.findIndex((h) => alias(h) === u || h === u); if (k < 0) throw new Error(`The formula uses ${u}, which is not a column. Columns: ${t.head.map(alias).join(', ')}.`); return k; });
      let bad = 0;
      const rows = t.rows.map((r) => { const v = f(idx.map((k) => cellNumber(r[k]))); if (!Number.isFinite(v)) bad++; return [...r, clean(v)]; });
      return { table: { head: [...t.head, name], rows, headerGuessed: false }, text: `Added column ${name}.${bad ? ` ${bad} row${bad === 1 ? '' : 's'} left empty (a missing value, a non-number or a division by zero).` : ''}` };
    }
    case 'group': {
      const b = col(t, s.by);
      const aggs = s.aggs.length ? s.aggs : [{ fn: 'count' as Agg, column: '' }];
      const idx = aggs.map((a) => (a.fn === 'count' ? -1 : col(t, a.column)));
      const groups = new Map<string, string[][]>();
      for (const r of t.rows) { const key = isMissing(r[b]) ? '(empty)' : r[b]; (groups.get(key) ?? groups.set(key, []).get(key)!).push(r); }
      const names = aggs.map((a) => (a.fn === 'count' ? 'count' : `${a.fn}_${alias(a.column)}`));
      const head = [s.by, ...names.map((n, i) => (names.indexOf(n) === i ? n : `${n}_${i + 1}`))];
      const rows = [...groups.entries()].map(([key, rs]) => [key, ...aggs.map((a, j) => {
        if (a.fn === 'count') return String(rs.length);
        const v = rs.map((r) => cellNumber(r[idx[j]])).filter(Number.isFinite);
        if (!v.length) return '';
        return clean(a.fn === 'sum' ? v.reduce((x, y) => x + y, 0) : a.fn === 'mean' ? v.reduce((x, y) => x + y, 0) / v.length : a.fn === 'median' ? median(v) : a.fn === 'min' ? Math.min(...v) : Math.max(...v));
      })]);
      return { table: { head, rows, headerGuessed: false }, text: `${rows.length} group${rows.length === 1 ? '' : 's'}.` };
    }
    case 'plot': {
      const xi = col(t, s.x), yi = s.kind === 'histogram' ? xi : col(t, s.y);
      if (s.kind === 'bar') {
        const labels = t.rows.map((r) => r[xi]), ys = t.rows.map((r) => cellNumber(r[yi]));
        const keep = ys.map((y, i) => Number.isFinite(y) && labels[i] !== '' ? i : -1).filter((i) => i >= 0).slice(0, 40);
        return { table: t, plot: { kind: 'bar', x: s.x, y: s.y, xs: keep.map((_, i) => i), ys: keep.map((i) => ys[i]), labels: keep.map((i) => labels[i]) }, text: `Bar chart of ${keep.length} values.` };
      }
      const xs: number[] = [], ys: number[] = [];
      for (const r of t.rows) { const x = cellNumber(r[xi]), y = cellNumber(r[yi]); if (Number.isFinite(x) && Number.isFinite(y)) { xs.push(x); ys.push(y); } }
      if (!xs.length) throw new Error('There are no rows with numbers in the chosen column(s) to plot.');
      return { table: t, plot: { kind: s.kind, x: s.x, y: s.kind === 'histogram' ? 'Count' : s.y, xs, ys }, text: `Plotted ${xs.length} of ${t.rows.length} rows (rows without numbers are left out).` };
    }
  }
}

/** Run every step in order; a step that fails stops the run and says why. */
export function run(input: Table, steps: Step[]): { outs: Out[]; final: Table } {
  const outs: Out[] = [];
  let t = input;
  for (const s of steps) {
    try { const o = applyStep(t, s); outs.push(o); t = o.table; }
    catch (e) { outs.push({ table: t, text: '', error: (e as Error).message }); break; }
  }
  return { outs, final: t };
}

export const finalTable = (head: string[], rows: string[][]) => toCsvText(head, rows);

const mdCell = (c: string) => String(c).replace(/\|/g, '\\|').replace(/\n/g, ' ');
export function mdTable(t: Table, max = 5): string {
  if (!t.head.length) return '';
  const rows = t.rows.slice(0, max);
  return [`| ${t.head.map(mdCell).join(' | ')} |`, `| ${t.head.map(() => '---').join(' | ')} |`, ...rows.map((r) => `| ${r.map(mdCell).join(' | ')} |`)].join('\n') + (t.rows.length > max ? `\n\n(first ${max} of ${t.rows.length} rows)` : '');
}

/** The steps log as Markdown, so the analysis can be read, cited and repeated. */
export function toMarkdown(title: string, input: Table, hash: string, steps: Step[], outs: Out[], date = ''): string {
  const L: string[] = [`# ${title || 'Data check notebook'}`, ''];
  L.push(`Made with the fibub data check notebook${date ? ` on ${date}` : ''}. Every step ran in the browser; nothing was uploaded.`, '');
  L.push('## Input', '', `- Rows: ${input.rows.length}`, `- Columns (${input.head.length}): ${input.head.join(', ')}`, `- Fingerprint (SHA-256 of the pasted or opened text): \`${hash}\``, '', 'Run the same steps on data with the same fingerprint and you get the same result.', '');
  L.push('## Steps', '');
  steps.forEach((s, i) => {
    const o = outs[i];
    L.push(`### Step ${i + 1}: ${describe(s)}`, '', '```json', JSON.stringify(s), '```', '');
    if (!o) { L.push('Not run.', ''); return; }
    if (o.error) { L.push(`Stopped: ${o.error}`, ''); return; }
    L.push(`Result: ${o.text} Table now has ${o.table.rows.length} rows and ${o.table.head.length} columns.`, '');
    if (s.type !== 'plot') L.push(mdTable(o.table), '');
  });
  const last = outs.length ? outs[outs.length - 1].table : input;
  L.push('## Final table', '', `${last.rows.length} rows, ${last.head.length} columns: ${last.head.join(', ')}`, '');
  return L.join('\n');
}

export async function sha256(text: string): Promise<string> {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
  return [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}
export const STEPS_FORMAT = 'fibub-data-check-steps';
export const stepsJson = (title: string, steps: Step[]) => JSON.stringify({ format: STEPS_FORMAT, version: 1, title, steps }, null, 2);
export function readSteps(text: string): { title: string; steps: Step[] } {
  let o: any; try { o = JSON.parse(text); } catch { throw new Error('That file is not a saved steps file (not JSON).'); }
  if (o?.format !== STEPS_FORMAT || !Array.isArray(o.steps)) throw new Error('That file is not a fibub data check steps file.');
  const types = ['filter', 'sort', 'newcol', 'group', 'plot'];
  if (!o.steps.every((s: any) => s && types.includes(s.type))) throw new Error('The steps file has a step this page does not know.');
  return { title: String(o.title ?? ''), steps: o.steps as Step[] };
}
export { readTable };

export const EXAMPLE = `city,month,sales,returns
Toronto,Jan,120,4
Toronto,Feb,135,6
Mumbai,Jan,210,9
Mumbai,Feb,190,3
London,Jan,95,2
London,Feb,,5
Dubai,Jan,160,7
Dubai,Feb,175,5
`;
