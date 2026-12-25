// Read a picked CSV, TSV, TXT or .xlsx file into tables, one per sheet (shared by spreadsheet-compare and pivot-table).
// Browser only (uses File); everything stays on the device.
import { readDataFile, mb } from '../datafile';
export type Sheet = { name: string; table: string[][] };
export const LIMITS = { maxBytes: 15e6, maxCols: 100, maxRows: 100000 };

const clean = (t: string[][]) => {
  const rows = t.map((r) => r.map((c) => (c ?? '').replace(/[\t\r\n]+/g, ' ').trim())).filter((r) => r.some((c) => c !== ''));
  const w = Math.max(0, ...rows.map((r) => r.length));
  const keep = Array.from({ length: w }, (_, i) => i).filter((i) => rows.some((r) => (r[i] ?? '') !== '')).slice(0, LIMITS.maxCols);
  return rows.slice(0, LIMITS.maxRows + 1).map((r) => keep.map((i) => r[i] ?? ''));
};

export async function loadSheets(f: File): Promise<{ sheets: Sheet[]; notes: string[] }> {
  if (f.name.toLowerCase().endsWith('.xlsx')) {
    if (f.size > LIMITS.maxBytes) throw new Error(`${f.name} is ${mb(f.size)}; this tool takes files up to ${mb(LIMITS.maxBytes)}.`);
    const { xlsxToTables } = await import('../convert/table');
    let all;
    try { all = xlsxToTables(new Uint8Array(await f.arrayBuffer())); } catch { throw new Error(`${f.name} could not be read as an Excel file. Try saving it again as .xlsx or CSV.`); }
    const sheets = all.map((s) => ({ name: s.name, table: clean(s.table) })).filter((s) => s.table.length);
    if (!sheets.length) throw new Error(`${f.name} has no data in any sheet.`);
    return { sheets, notes: [] };
  }
  const r = await readDataFile(f, LIMITS);
  return { sheets: [{ name: 'Sheet', table: r.text.split('\n').map((l) => l.split('\t')) }], notes: r.notes };
}
