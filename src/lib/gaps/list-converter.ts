// Turn a column of values into a comma list, SQL IN (...), JSON array or quoted list, and back. Plain TypeScript, no DOM.
export type Input = 'auto' | 'lines' | 'comma' | 'semicolon' | 'tab' | 'space';
export type Format = 'lines' | 'comma' | 'quoted' | 'sql' | 'json';
export type Opts = {
  input: Input; trim: boolean; removeBlank: boolean; dedupe: boolean; ignoreCase: boolean;
  sort: 'none' | 'az' | 'za' | 'num' | 'len'; prefix: string; suffix: string;
  format: Format; sep: string; quote: 'single' | 'double'; numbersBare: boolean; wrap: number; frequent: boolean;
};
export const defaults: Opts = { input: 'auto', trim: true, removeBlank: true, dedupe: false, ignoreCase: false, sort: 'none', prefix: '', suffix: '', format: 'comma', sep: ', ', quote: 'single', numbersBare: false, wrap: 0, frequent: false };

/** Split on a delimiter, respecting 'single', "double" and doubled-quote escapes at the start of an item. */
export function splitQuoted(text: string, delim: RegExp): string[] {
  const out: string[] = []; let cur = '', i = 0;
  const isDelim = (ch: string) => delim.test(ch);
  while (i <= text.length) {
    // start of an item: skip spaces (not for a space delimiter) to see whether a quote opens
    let j = i; while (j < text.length && /[ \t]/.test(text[j]) && !isDelim(text[j])) j++;
    const ch = text[j];
    if (ch === "'" || ch === '"') {
      let k = j + 1, v = '', closed = false;
      while (k < text.length) {
        if (text[k] === '\\' && k + 1 < text.length) { v += text[k + 1]; k += 2; }
        else if (text[k] === ch) { if (text[k + 1] === ch) { v += ch; k += 2; } else { closed = true; k++; break; } }
        else v += text[k++];
      }
      if (closed) { while (k < text.length && !isDelim(text[k]) && /[ \t\r\n]/.test(text[k])) k++; if (k >= text.length || isDelim(text[k])) { out.push(v); i = k + 1; if (k >= text.length) return out; continue; } }
    }
    let k = i; cur = '';
    while (k < text.length && !isDelim(text[k])) cur += text[k++];
    out.push(cur); i = k + 1; if (k >= text.length) return out;
  }
  return out;
}

const DELIM: Record<string, RegExp> = { lines: /\n/, comma: /,/, semicolon: /;/, tab: /\t/, space: / / };
export function detect(text: string): Input | 'json' | 'sql' {
  const t = text.trim();
  if (t.startsWith('[')) { try { if (Array.isArray(JSON.parse(t))) return 'json'; } catch { /* not json */ } }
  if (/^(?:[\w.`"\[\]]+\s+)?(?:not\s+)?(?:in\s*)?\([\s\S]*\)\s*;?$/i.test(t) && /\bin\s*\(/i.test(t) || /^\(.*\)$/s.test(t)) return 'sql';
  if (t.includes('\n')) return 'lines';
  if (t.includes(',')) return 'comma';
  if (t.includes(';')) return 'semicolon';
  if (t.includes('\t')) return 'tab';
  return 'lines';
}

export function parseItems(text: string, input: Input): string[] {
  const norm = text.replace(/\r\n?/g, '\n');
  const kind = input === 'auto' ? detect(norm) : input;
  if (kind === 'json') return (JSON.parse(norm.trim()) as unknown[]).map((x) => (typeof x === 'string' ? x : JSON.stringify(x)));
  if (kind === 'sql') { const m = /\(([\s\S]*)\)\s*;?\s*$/.exec(norm.trim()); return splitQuoted(m ? m[1] : norm, /[,\n]/); }
  if (kind === 'lines') return norm.split('\n').map((l) => { const m = /^\s*(['"])(.*)\1\s*,?\s*$/.exec(l); return m ? m[2].replace(new RegExp(m[1] + m[1], 'g'), m[1]) : l; });
  // the comma, semicolon, tab and space modes also treat new lines as separators when the text has several lines
  return splitQuoted(norm.includes('\n') && kind === 'comma' ? norm.replace(/\n/g, ',') : norm, DELIM[kind]);
}

const isNum = (s: string) => /^-?(?:\d+\.?\d*|\.\d+)$/.test(s);
export function prepare(items: string[], o: Opts): string[] {
  let a = items.map((s) => (o.trim ? s.trim() : s));
  if (o.removeBlank) a = a.filter((s) => s.trim() !== '');
  if (o.dedupe) { const seen = new Set<string>(); a = a.filter((s) => { const k = o.ignoreCase ? s.toLowerCase() : s; if (seen.has(k)) return false; seen.add(k); return true; }); }
  if (o.sort !== 'none') {
    const c = (x: string, y: string) => { const p = x.toLowerCase(), q = y.toLowerCase(); return p < q ? -1 : p > q ? 1 : 0; };
    a = a.map((s, i) => ({ s, i })).sort((x, y) => (o.sort === 'az' ? c(x.s, y.s) : o.sort === 'za' ? c(y.s, x.s) : o.sort === 'num' ? (parseFloat(x.s) || 0) - (parseFloat(y.s) || 0) : x.s.length - y.s.length) || x.i - y.i).map((x) => x.s);
  }
  return a.map((s) => o.prefix + s + o.suffix);
}

export function frequent(items: string[], o: Pick<Opts, 'ignoreCase'>): { item: string; count: number }[] {
  const m = new Map<string, { item: string; count: number; i: number }>();
  items.forEach((s, i) => { const k = o.ignoreCase ? s.toLowerCase() : s; const e = m.get(k); if (e) e.count++; else m.set(k, { item: s, count: 1, i }); });
  return [...m.values()].sort((a, b) => b.count - a.count || a.i - b.i).map(({ item, count }) => ({ item, count }));
}

function q(s: string, o: Opts, style: 'single' | 'double', sql: boolean): string {
  if (o.numbersBare && isNum(s)) return s;
  if (style === 'single') return "'" + (sql ? s.replace(/'/g, "''") : s.replace(/\\/g, '\\\\').replace(/'/g, "\\'")) + "'";
  return '"' + s.replace(/\\/g, '\\\\').replace(/"/g, '\\"') + '"';
}

export function convert(text: string, o: Opts): { text: string; count: number } {
  const base = parseItems(text, o.input);
  let items = o.frequent ? base.map((s) => (o.trim ? s.trim() : s)).filter((s) => !o.removeBlank || s !== '') : prepare(base, o);
  if (o.frequent) { const f = frequent(items, o); return { text: f.map((x) => `${x.item}\t${x.count}`).join('\n'), count: f.length }; }
  const n = items.length; if (!n) return { text: '', count: 0 };
  let cells: string[], sep = o.sep;
  switch (o.format) {
    case 'lines': cells = items; sep = '\n'; break;
    case 'comma': cells = items; break;
    case 'quoted': cells = items.map((s) => q(s, o, o.quote, false)); break;
    case 'sql': cells = items.map((s) => q(s, o, 'single', true)); break;
    case 'json': cells = items.map((s) => (o.numbersBare && isNum(s) ? s : JSON.stringify(s))); sep = ','; break;
  }
  let body: string;
  if (o.wrap > 0 && o.format !== 'lines') {
    const rows: string[] = []; for (let i = 0; i < cells.length; i += o.wrap) rows.push(cells.slice(i, i + o.wrap).join(sep));
    body = rows.join(sep.trimEnd() + '\n' + (o.format === 'sql' || o.format === 'json' ? '  ' : ''));
    if (o.format === 'sql' || o.format === 'json') body = '\n  ' + body + '\n';
  } else body = cells.join(sep);
  const outText = o.format === 'sql' ? `IN (${body})` : o.format === 'json' ? `[${body}]` : body;
  return { text: outText, count: n };
}
