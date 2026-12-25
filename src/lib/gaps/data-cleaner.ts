// Data cleaner: steps applied in order to a table (first row = column names). Plain TypeScript, no DOM.
export type Table = string[][];
export type Step = {
  type: 'trim' | 'blank' | 'dedupe' | 'case' | 'dates' | 'missing' | 'split' | 'transpose' | 'rename' | 'move' | 'delete';
  cols?: string[];        // column names; empty or missing = every column
  collapse?: boolean;     // trim: also turn runs of spaces inside a cell into one
  mode?: string;          // case: upper|lower|title; dates: dmy|mdy|auto; missing: value|previous|common|mean|median|flag|drop; move: left|right
  value?: string;         // missing: the text to fill with; rename: the new name
  sep?: string;           // split: the separator
  keep?: boolean;         // split: keep the original column
};
export type Result = { table: Table; notes: string[] };

export const MISSING = new Set(['', 'na', 'n/a', 'nan', 'null', 'none', '#n/a', '?', '-', '.', 'nil']);
export const isMissing = (v: string) => MISSING.has(v.trim().toLowerCase());
const wide = (t: Table) => Math.max(0, ...t.map((r) => r.length));
const pad = (t: Table): Table => { const w = wide(t); return t.map((r) => (r.length < w ? [...r, ...Array(w - r.length).fill('')] : r)); };
const plural = (n: number, w: string) => `${n.toLocaleString('en')} ${w}${n === 1 ? '' : 's'}`;

/** Column indexes for names (all columns when none named). */
export function pick(header: string[], cols?: string[]): number[] {
  if (!cols || !cols.length) return header.map((_, i) => i);
  return cols.map((c) => header.indexOf(c)).filter((i) => i >= 0);
}

export const titleCase = (s: string) => s.toLowerCase().replace(/(^|[\s\-'(/])(\p{L})/gu, (_m, a, b) => a + b.toUpperCase());

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const valid = (y: number, m: number, d: number) => { const t = new Date(Date.UTC(y, m - 1, d)); return t.getUTCFullYear() === y && t.getUTCMonth() === m - 1 && t.getUTCDate() === d; };
const year2 = (y: string) => (y.length === 2 ? (+y <= 69 ? 2000 + +y : 1900 + +y) : +y);
const iso = (y: number, m: number, d: number) => `${String(y).padStart(4, '0')}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

/** Which order do the numeric dates in a column use? 'unknown' when every value could be either. */
export function detectOrder(values: string[]): 'dmy' | 'mdy' | 'unknown' {
  let dmy = 0, mdy = 0;
  for (const v of values) {
    const m = /^\s*(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})\s*$/.exec(v);
    if (!m) continue;
    if (+m[1] > 12 && +m[2] <= 12) dmy++; else if (+m[2] > 12 && +m[1] <= 12) mdy++;
  }
  return dmy > mdy ? 'dmy' : mdy > dmy ? 'mdy' : 'unknown';
}
/** One date to YYYY-MM-DD, or null when it is not recognised or not a real date. */
export function toIso(v: string, order: 'dmy' | 'mdy'): string | null {
  const s = v.trim();
  let m = /^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})(?:[T ].*)?$/.exec(s);
  if (m) return valid(+m[1], +m[2], +m[3]) ? iso(+m[1], +m[2], +m[3]) : null;
  m = /^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2}|\d{4})(?:[T ].*)?$/.exec(s);
  if (m) { const y = year2(m[3]); const [d, mo] = order === 'dmy' ? [+m[1], +m[2]] : [+m[2], +m[1]]; return valid(y, mo, d) ? iso(y, mo, d) : null; }
  m = /^(\d{1,2})(?:st|nd|rd|th)?[ \-]([A-Za-z]{3,9})\.?,?[ \-](\d{2}|\d{4})$/.exec(s);
  if (m) { const mo = MONTHS.indexOf(m[2].slice(0, 3).toLowerCase()) + 1; const y = year2(m[3]); return mo && valid(y, mo, +m[1]) ? iso(y, mo, +m[1]) : null; }
  m = /^([A-Za-z]{3,9})\.? (\d{1,2})(?:st|nd|rd|th)?,? (\d{4})$/.exec(s);
  if (m) { const mo = MONTHS.indexOf(m[1].slice(0, 3).toLowerCase()) + 1; return mo && valid(+m[3], mo, +m[2]) ? iso(+m[3], mo, +m[2]) : null; }
  return null;
}

const num = (v: string) => { const x = Number(v.replace(/,/g, '').trim()); return v.trim() !== '' && isFinite(x) ? x : NaN; };

export function applyStep(input: Table, s: Step): Result {
  const t = pad(input.map((r) => r.slice()));
  if (!t.length) return { table: t, notes: ['There is no data yet.'] };
  const header = t[0], body = t.slice(1);
  const idx = pick(header, s.cols);
  switch (s.type) {
    case 'trim': {
      let n = 0;
      for (const r of body) for (const i of idx) { let v = r[i].replace(/^[\s ]+|[\s ]+$/g, ''); if (s.collapse) v = v.replace(/[ \t ]{2,}/g, ' '); if (v !== r[i]) { r[i] = v; n++; } }
      return { table: [header, ...body], notes: [`Trim spaces: ${plural(n, 'cell')} changed.`] };
    }
    case 'blank': {
      const keep = body.filter((r) => r.some((c) => c.trim() !== ''));
      return { table: [header, ...keep], notes: [`Remove blank rows: ${plural(body.length - keep.length, 'row')} removed.`] };
    }
    case 'dedupe': {
      const seen = new Set<string>(), keep: Table = [];
      for (const r of body) { const k = JSON.stringify(idx.map((i) => r[i])); if (!seen.has(k)) { seen.add(k); keep.push(r); } }
      return { table: [header, ...keep], notes: [`Remove duplicates (${s.cols && s.cols.length ? 'by ' + s.cols.join(', ') : 'whole rows'}): ${plural(body.length - keep.length, 'row')} removed, first one kept.`] };
    }
    case 'case': {
      let n = 0; const f = s.mode === 'upper' ? (v: string) => v.toUpperCase() : s.mode === 'lower' ? (v: string) => v.toLowerCase() : titleCase;
      for (const r of body) for (const i of idx) { const v = f(r[i]); if (v !== r[i]) { r[i] = v; n++; } }
      return { table: [header, ...body], notes: [`Fix case (${s.mode === 'upper' ? 'UPPER' : s.mode === 'lower' ? 'lower' : 'Title Case'}): ${plural(n, 'cell')} changed.`] };
    }
    case 'dates': {
      let n = 0, bad = 0; const notes: string[] = [];
      for (const i of idx) {
        const vals = body.map((r) => r[i]).filter((v) => v.trim() !== '');
        let order: 'dmy' | 'mdy' = s.mode === 'mdy' ? 'mdy' : 'dmy';
        if (s.mode === 'auto') { const d = detectOrder(vals); if (d === 'unknown') notes.push(`"${header[i]}": every date could be day-first or month-first, so day first was used. Choose month first if that is wrong.`); else order = d; }
        let c = 0, b = 0;
        for (const r of body) { if (r[i].trim() === '') continue; const o = toIso(r[i], order); if (o === null) b++; else { if (o !== r[i]) { r[i] = o; c++; } } }
        if (c || b) notes.push(`"${header[i]}": ${plural(c, 'date')} changed${b ? `, ${plural(b, 'value')} not recognised and left as they were` : ''}.`);
        n += c; bad += b;
      }
      return { table: [header, ...body], notes: [`Dates to YYYY-MM-DD: ${plural(n, 'date')} changed${bad ? `, ${bad} left alone` : ''}.`, ...notes] };
    }
    case 'missing': {
      const mode = s.mode || 'value';
      if (mode === 'drop') {
        const keep = body.filter((r) => !idx.some((i) => isMissing(r[i])));
        return { table: [header, ...keep], notes: [`Missing values: ${plural(body.length - keep.length, 'row')} with a gap removed.`] };
      }
      if (mode === 'flag') {
        const names = idx.map((i) => header[i]); let n = 0;
        const out = body.map((r) => { const m = idx.filter((i) => isMissing(r[i])).map((i) => header[i]); if (m.length) n++; return [...r, m.join('; ')]; });
        return { table: [[...header, 'missing_in'], ...out], notes: [`Missing values: ${plural(n, 'row')} flagged in a new "missing_in" column (checked ${names.length} column${names.length === 1 ? '' : 's'}).`] };
      }
      let n = 0; const notes: string[] = [];
      for (const i of idx) {
        const present = body.map((r) => r[i]).filter((v) => !isMissing(v));
        let fill = s.value ?? '';
        if (mode === 'common') { const c = new Map<string, number>(); for (const v of present) c.set(v, (c.get(v) || 0) + 1); fill = [...c.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? ''; }
        else if (mode === 'mean' || mode === 'median') {
          const xs = present.map(num).filter((x) => !isNaN(x));
          if (!xs.length || xs.length < present.length) { if (body.some((r) => isMissing(r[i]))) notes.push(`"${header[i]}" is not all numbers, so it was left alone.`); continue; }
          xs.sort((a, b) => a - b);
          const v = mode === 'mean' ? xs.reduce((a, b) => a + b, 0) / xs.length : xs.length % 2 ? xs[(xs.length - 1) / 2] : (xs[xs.length / 2 - 1] + xs[xs.length / 2]) / 2;
          fill = String(Math.round(v * 1e6) / 1e6);
        }
        let last = '';
        for (const r of body) {
          if (isMissing(r[i])) { const f = mode === 'previous' ? last : fill; if (f !== '' || mode === 'value') { r[i] = f; n++; } }
          else last = r[i];
        }
      }
      return { table: [header, ...body], notes: [`Fill missing values (${{ value: 'with your text', previous: 'with the value above', common: 'with the most common value', mean: 'with the average', median: 'with the median' }[mode] || mode}): ${plural(n, 'cell')} filled.`, ...notes] };
    }
    case 'split': {
      const i = idx[0], sep = s.sep ?? ',';
      if (i === undefined || sep === '') return { table: t, notes: ['Split column: pick a column and a separator.'] };
      const parts = body.map((r) => r[i].split(sep).map((x) => x.trim()));
      const k = Math.max(1, ...parts.map((p) => p.length));
      const names = Array.from({ length: k }, (_, j) => `${header[i]}_${j + 1}`);
      const out = body.map((r, ri) => { const p = parts[ri]; const cells = Array.from({ length: k }, (_, j) => p[j] ?? ''); return s.keep ? [...r.slice(0, i + 1), ...cells, ...r.slice(i + 1)] : [...r.slice(0, i), ...cells, ...r.slice(i + 1)]; });
      const h = s.keep ? [...header.slice(0, i + 1), ...names, ...header.slice(i + 1)] : [...header.slice(0, i), ...names, ...header.slice(i + 1)];
      return { table: [h, ...out], notes: [`Split "${header[i]}" on "${sep}": ${plural(k, 'new column')}.`] };
    }
    case 'transpose': {
      const w = wide(t), out: Table = [];
      for (let c = 0; c < w; c++) out.push(t.map((r) => r[c]));
      return { table: out, notes: [`Transpose: now ${plural(out.length, 'row')} by ${plural(out[0]?.length ?? 0, 'column')} (the first row is the new header).`] };
    }
    case 'rename': {
      const i = idx[0]; const nm = (s.value ?? '').trim();
      if (i === undefined || !nm) return { table: t, notes: ['Rename: pick a column and type the new name.'] };
      const old = header[i]; header[i] = nm;
      return { table: [header, ...body], notes: [`Rename "${old}" to "${nm}".`] };
    }
    case 'move': {
      const i = idx[0]; const j = s.mode === 'right' ? i + 1 : i - 1;
      if (i === undefined || j < 0 || j >= header.length) return { table: t, notes: ['Move: the column cannot go further that way.'] };
      const out = t.map((r) => { const c = r.slice(); [c[i], c[j]] = [c[j], c[i]]; return c; });
      return { table: out, notes: [`Move "${header[i]}" ${s.mode === 'right' ? 'right' : 'left'}.`] };
    }
    case 'delete': {
      if (!s.cols || !s.cols.length) return { table: t, notes: ['Delete columns: pick the columns to remove.'] };
      const drop = new Set(idx);
      return { table: t.map((r) => r.filter((_, i) => !drop.has(i))), notes: [`Delete ${plural(drop.size, 'column')}: ${s.cols.join(', ')}.`] };
    }
  }
  return { table: t, notes: [] };
}

/** Run every step in order; the notes of all steps are returned in order. */
export function run(table: Table, steps: Step[]): Result {
  let t = table; const notes: string[] = [];
  for (const s of steps) { const r = applyStep(t, s); t = r.table; notes.push(...r.notes); }
  return { table: t, notes };
}

/** Table to text with the chosen separator; quotes cells that need them. */
export function toText(t: Table, sep = ','): string {
  const q = (v: string) => (v.includes(sep) || /["\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
  return t.map((r) => r.map(q).join(sep)).join('\n') + '\n';
}
/** Make the first row a header (generated names when there is none), with blank and repeated names made unique. */
export function withHeader(t: Table, hasHeader: boolean): Table {
  if (!t.length) return t;
  const w = wide(t), p = pad(t);
  const h = hasHeader ? p[0].slice() : Array.from({ length: w }, (_, i) => `Column ${i + 1}`);
  const seen = new Map<string, number>();
  const names = h.map((x, i) => { let n = x.trim() || `Column ${i + 1}`; const c = seen.get(n) || 0; seen.set(n, c + 1); return c ? `${n} (${c + 1})` : n; });
  return [names, ...(hasHeader ? p.slice(1) : p)];
}
