// CSV/TSV text to SQL: a small parser, type guesser and writer for four dialects. All on the device.
export type Dialect = 'sqlite' | 'postgres' | 'mysql' | 'sqlserver';
export type ColType = 'int' | 'bigint' | 'real' | 'bool' | 'date' | 'timestamp' | 'text';

export function detectDelimiter(text: string): string {
  const head = text.split(/\r?\n/).slice(0, 5).join('\n');
  const c = (ch: string) => (head.match(new RegExp(ch === '|' ? '\\|' : ch === '\t' ? '\\t' : ch, 'g')) || []).length;
  const best = [[',', c(',')], ['\t', c('\t')], [';', c(';')], ['|', c('|')]].sort((a, b) => (b[1] as number) - (a[1] as number))[0];
  return (best[1] as number) > 0 ? (best[0] as string) : ',';
}
export function parseDelimited(text: string, delim: string): string[][] {
  const rows: string[][] = []; let row: string[] = []; let f = ''; let q = false; let i = 0; const n = text.length;
  if (text.charCodeAt(0) === 0xfeff) i = 1;
  let any = false;
  for (; i < n; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"' && f === '') { q = true; any = true; continue; }
    if (c === delim) { row.push(f); f = ''; any = true; continue; }
    if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(f); if (row.length > 1 || row[0] !== '' || any) rows.push(row); row = []; f = ''; any = false; continue; }
    f += c; any = true;
  }
  if (f !== '' || row.length || any) { row.push(f); rows.push(row); }
  return rows;
}
const MAXI = 9223372036854775807n;
export function guessType(vals: string[]): ColType {
  const v = vals.map((s) => s.trim()).filter((s) => s !== '' && s.toLowerCase() !== 'null');
  if (!v.length) return 'text';
  if (v.every((s) => /^(true|false)$/i.test(s))) return 'bool';
  if (v.every((s) => /^[-+]?(0|[1-9]\d*)$/.test(s))) { const big = v.some((s) => { const b = BigInt(s); return b > MAXI || b < -MAXI; }); if (big) return 'text'; return v.every((s) => { const b = BigInt(s); return b >= -2147483648n && b <= 2147483647n; }) ? 'int' : 'bigint'; }
  if (v.every((s) => /^[-+]?(0|[1-9]\d*)?\.\d+$|^[-+]?(0|[1-9]\d*)\.\d*$|^[-+]?\d+(\.\d+)?[eE][-+]?\d+$|^[-+]?(0|[1-9]\d*)$/.test(s))) return 'real';
  if (v.every((s) => /^\d{4}-\d{2}-\d{2}$/.test(s) && okDate(s))) return 'date';
  if (v.every((s) => /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[-+]\d{2}:?\d{2})?$/.test(s) && okDate(s.slice(0, 10)))) return 'timestamp';
  return 'text';
}
const okDate = (s: string) => { const [y, m, d] = s.split('-').map(Number); const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };

export const quoteId = (n: string, d: Dialect) => (d === 'mysql' ? '`' + n.replace(/`/g, '``') + '`' : d === 'sqlserver' ? '[' + n.replace(/]/g, ']]') + ']' : '"' + n.replace(/"/g, '""') + '"');
export function cleanName(raw: string, i: number, snake: boolean): string {
  let s = raw.trim();
  if (snake) s = s.toLowerCase();
  s = s.replace(/[^\p{L}\p{N}_]+/gu, '_').replace(/^_+|_+$/g, '');
  if (!s) s = 'column_' + (i + 1);
  if (/^\d/.test(s)) s = '_' + s;
  return s;
}
export function typeSql(t: ColType, d: Dialect, maxLen: number): string {
  const text = d === 'sqlserver' ? (maxLen <= 4000 ? `NVARCHAR(${Math.max(1, Math.min(4000, Math.ceil(maxLen / 10) * 10))})` : 'NVARCHAR(MAX)') : d === 'mysql' ? (maxLen <= 255 ? `VARCHAR(${Math.max(1, Math.ceil(maxLen / 10) * 10)})` : 'TEXT') : 'TEXT';
  const m: Record<ColType, Record<Dialect, string>> = {
    int: { sqlite: 'INTEGER', postgres: 'INTEGER', mysql: 'INT', sqlserver: 'INT' },
    bigint: { sqlite: 'INTEGER', postgres: 'BIGINT', mysql: 'BIGINT', sqlserver: 'BIGINT' },
    real: { sqlite: 'REAL', postgres: 'DOUBLE PRECISION', mysql: 'DOUBLE', sqlserver: 'FLOAT' },
    bool: { sqlite: 'INTEGER', postgres: 'BOOLEAN', mysql: 'BOOLEAN', sqlserver: 'BIT' },
    date: { sqlite: 'TEXT', postgres: 'DATE', mysql: 'DATE', sqlserver: 'DATE' },
    timestamp: { sqlite: 'TEXT', postgres: 'TIMESTAMP', mysql: 'DATETIME', sqlserver: 'DATETIME2' },
    text: { sqlite: 'TEXT', postgres: 'TEXT', mysql: text, sqlserver: text },
  };
  return m[t][d];
}
export function literal(raw: string, t: ColType, d: Dialect, emptyNull: boolean): string {
  const s = raw.trim();
  // An empty number, true/false or date cell has no other valid form, so it is NULL even when empty text is kept.
  if ((s === '' && (emptyNull || t !== 'text')) || (s.toLowerCase() === 'null' && t !== 'text')) return 'NULL';
  if (t === 'text' && emptyNull && raw === '') return 'NULL';
  if (t === 'int' || t === 'bigint' || t === 'real') return s.replace(/^\+/, '');
  if (t === 'bool') { const b = /^true$/i.test(s); return d === 'postgres' ? (b ? 'TRUE' : 'FALSE') : b ? '1' : '0'; }
  const body = (t === 'text' ? raw : s);
  let e = body.replace(/'/g, "''");
  if (d === 'mysql') e = e.replace(/\\/g, '\\\\');
  const uni = d === 'sqlserver' && /[^\x00-\x7f]/.test(e);
  return (uni ? "N'" : "'") + e + "'";
}
export type Opts = { dialect: Dialect; table: string; header: boolean; create: boolean; drop: boolean; batch: number; emptyNull: boolean; snake: boolean; delim: string };
export type Result = { sql: string; cols: { name: string; type: ColType; sql: string }[]; rows: number; statements: number; skipped: number; warn: string[] };

export function csvToSql(text: string, o: Opts): Result {
  const warn: string[] = [];
  const all = parseDelimited(text, o.delim);
  if (!all.length) return { sql: '', cols: [], rows: 0, statements: 0, skipped: 0, warn: ['Paste some CSV or choose a file.'] };
  const width = Math.max(...all.map((r) => r.length));
  const headRow = o.header ? all[0] : [];
  const data = (o.header ? all.slice(1) : all).map((r) => { const x = r.slice(); while (x.length < width) x.push(''); return x.slice(0, width); });
  const seen = new Set<string>(); const names: string[] = [];
  for (let i = 0; i < width; i++) { let nm = cleanName(headRow[i] ?? '', i, o.snake); let k = 2; const base = nm; while (seen.has(nm.toLowerCase())) nm = base + '_' + k++; seen.add(nm.toLowerCase()); names.push(nm); }
  if (o.header && all.slice(1).some((r) => r.length !== all[0].length)) warn.push('Some rows have a different number of cells than the header. Short rows were filled with empty cells.');
  const table = cleanName(o.table || 'my_table', 0, false);
  const cols = names.map((name, i) => { const vals = data.map((r) => r[i]); const type = guessType(vals); const maxLen = Math.max(1, ...vals.map((v) => v.length)); return { name, type, sql: typeSql(type, o.dialect, maxLen) }; });
  const T = quoteId(table, o.dialect); const out: string[] = [];
  if (o.drop) out.push(o.dialect === 'sqlserver' ? `DROP TABLE IF EXISTS ${T};` : `DROP TABLE IF EXISTS ${T};`);
  if (o.create) out.push(`CREATE TABLE ${T} (\n${cols.map((c) => `  ${quoteId(c.name, o.dialect)} ${c.sql}`).join(',\n')}\n);`);
  const colList = cols.map((c) => quoteId(c.name, o.dialect)).join(', ');
  const batch = Math.max(1, Math.min(o.dialect === 'sqlserver' ? 1000 : 100000, Math.floor(o.batch) || 1));
  if (o.dialect === 'sqlserver' && o.batch > 1000) warn.push('SQL Server allows at most 1,000 rows in one INSERT, so the batch size was lowered to 1,000.');
  let statements = 0;
  for (let i = 0; i < data.length; i += batch) {
    const chunk = data.slice(i, i + batch).map((r) => '  (' + r.map((v, j) => literal(v, cols[j].type, o.dialect, o.emptyNull)).join(', ') + ')');
    out.push(`INSERT INTO ${T} (${colList}) VALUES\n${chunk.join(',\n')};`); statements++;
  }
  if (!data.length) warn.push('There are no data rows, only a header, so only the table is written.');
  if (o.dialect === 'sqlite' && cols.some((c) => c.type === 'date' || c.type === 'timestamp')) warn.push('SQLite has no date type, so dates are kept as text in ISO form, which SQLite date functions understand.');
  return { sql: out.join('\n\n'), cols, rows: data.length, statements, skipped: 0, warn };
}
