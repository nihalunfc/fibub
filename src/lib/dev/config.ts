// Small parsers and writers for JSON, YAML, TOML, XML and CSV. No dependencies. XML needs the browser's DOMParser.
import { parseJson } from './json';

export class ConfigError extends Error { line?: number; constructor(m: string, line?: number) { super(line ? `Line ${line}: ${m}` : m); this.line = line; } }
const isObj = (x: any) => x && typeof x === 'object' && !Array.isArray(x);
const ID = /^[A-Za-z0-9_-]+$/;

// ---------- scalars shared by YAML ----------
function yamlScalar(s: string): any {
  const t = s.trim();
  if (t === '' || t === '~' || /^null$/i.test(t)) return null;
  if (/^(true|false)$/i.test(t)) return t.toLowerCase() === 'true';
  if (/^[-+]?(0|[1-9]\d*)$/.test(t)) return Number(t);
  if (/^[-+]?(\d+\.\d*|\.\d+|\d+)([eE][-+]?\d+)?$/.test(t)) return Number(t);
  if (/^0x[0-9a-fA-F]+$/.test(t)) return parseInt(t, 16);
  if (t[0] === '"') { try { return JSON.parse(t); } catch { throw new ConfigError('Bad double-quoted string: ' + t); } }
  if (t[0] === "'") { if (t.length < 2 || t.at(-1) !== "'") throw new ConfigError('Bad single-quoted string: ' + t); return t.slice(1, -1).replace(/''/g, "'"); }
  return t;
}
function stripComment(s: string): string {
  let q = '';
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (q) { if (c === q && s[i - 1] !== '\\') q = ''; }
    else if (c === '"' || c === "'") { if (i === 0 || /[\s:\[{,-]/.test(s[i - 1])) q = c; }
    else if (c === '#' && (i === 0 || /\s/.test(s[i - 1]))) return s.slice(0, i);
  }
  return s;
}
function flow(s: string, ln: number): any {
  let i = 0;
  const ws = () => { while (/\s/.test(s[i] ?? '')) i++; };
  const item = (): any => {
    ws();
    if (s[i] === '[') {
      i++; const a: any[] = []; ws();
      if (s[i] === ']') { i++; return a; }
      for (;;) { a.push(item()); ws(); if (s[i] === ',') { i++; ws(); if (s[i] === ']') { i++; return a; } continue; } if (s[i] === ']') { i++; return a; } throw new ConfigError('Expected , or ] in a flow list', ln); }
    }
    if (s[i] === '{') {
      i++; const o: any = {}; ws();
      if (s[i] === '}') { i++; return o; }
      for (;;) {
        ws(); const k = String(scalarTok(':,}'));
        ws(); let v: any = null;
        if (s[i] === ':') { i++; v = item(); }
        o[k] = v; ws();
        if (s[i] === ',') { i++; continue; }
        if (s[i] === '}') { i++; return o; }
        throw new ConfigError('Expected , or } in a flow map', ln);
      }
    }
    return scalarTok(',]}');
  };
  const scalarTok = (stop: string): any => {
    ws();
    if (s[i] === '"' || s[i] === "'") {
      const q = s[i]; let j = i + 1;
      while (j < s.length && !(s[j] === q && s[j - 1] !== '\\')) j++;
      const raw = s.slice(i, j + 1); i = j + 1; return yamlScalar(raw);
    }
    let j = i;
    while (j < s.length && !stop.includes(s[j])) j++;
    const raw = s.slice(i, j); i = j; return yamlScalar(raw);
  };
  const v = item(); ws();
  if (i < s.length) throw new ConfigError('Extra text after the flow value', ln);
  return v;
}
// ---------- YAML (the common subset: maps, lists, scalars, flow, block text, comments) ----------
export function parseYaml(text: string): any {
  const raw = text.replace(/\r\n?/g, '\n').split('\n');
  type L = { ind: number; s: string; n: number; full: string };
  const lines: L[] = [];
  for (let n = 0; n < raw.length; n++) {
    const full = raw[n];
    if (full.includes('\t') && /^\s*\t/.test(full)) throw new ConfigError('Tabs cannot be used to indent YAML; use spaces', n + 1);
    const noC = stripComment(full);
    if (!noC.trim()) { lines.push({ ind: -1, s: '', n: n + 1, full }); continue; }
    if (/^---\s*$/.test(noC) || /^\.\.\.\s*$/.test(noC)) { continue; }
    lines.push({ ind: noC.length - noC.trimStart().length, s: noC.trim(), n: n + 1, full });
  }
  let p = 0;
  const skip = () => { while (p < lines.length && lines[p].ind < 0) p++; };
  const keySplit = (s: string): [string, string] | null => {
    let q = '';
    for (let i = 0; i < s.length; i++) {
      const c = s[i];
      if (q) { if (c === q) q = ''; continue; }
      if ((c === '"' || c === "'") && i === 0) { q = c; continue; }
      if (c === ':' && (i === s.length - 1 || s[i + 1] === ' ')) return [s.slice(0, i), s.slice(i + 1).trim()];
    }
    return null;
  };
  const keyOf = (k: string) => { const v = yamlScalar(k); return String(v === null && k.trim() !== '~' && k.trim().toLowerCase() !== 'null' ? '' : k.trim()[0] === '"' || k.trim()[0] === "'" ? v : k.trim()); };
  const block = (ind: number, style: string, from: number): string => {
    const buf: string[] = []; let bi = -1;
    while (p < lines.length) {
      const l = lines[p];
      if (l.ind < 0) { buf.push(''); p++; continue; }
      const fi = l.full.length - l.full.trimStart().length;
      if (fi <= ind) break;
      if (bi < 0) bi = fi;
      buf.push(l.full.slice(Math.min(bi, fi))); p++;
    }
    while (buf.length && buf.at(-1) === '') buf.pop();
    const keep = style.includes('-') ? '' : '\n';
    if (style[0] === '|') return buf.join('\n') + (buf.length ? keep : '');
    return buf.join('\n').replace(/([^\n])\n(?=[^\n])/g, '$1 ') + (buf.length ? keep : '');
  };
  const inline = (s: string, n: number): any => {
    if (s[0] === '[' || s[0] === '{') return flow(s, n);
    if (s[0] === '&' || s[0] === '*' || s[0] === '!') throw new ConfigError('Anchors, aliases and tags are not supported', n);
    return yamlScalar(s);
  };
  const value = (ind: number): any => {
    skip();
    if (p >= lines.length) return null;
    const l = lines[p];
    if (l.s.startsWith('- ') || l.s === '-') return seq(l.ind);
    if (keySplit(l.s)) return map(l.ind);
    p++; return inline(l.s, l.n);
  };
  const after = (rest: string, ind: number, n: number): any => {
    if (rest === '') { skip(); if (p < lines.length && (lines[p].ind > ind || (lines[p].ind === ind && lines[p].s.startsWith('-') && false))) return value(lines[p].ind); return null; }
    if (/^[|>][+-]?$/.test(rest)) return block(ind, rest, n);
    return inline(rest, n);
  };
  const map = (ind: number): any => {
    const o: any = {};
    for (;;) {
      skip();
      if (p >= lines.length || lines[p].ind !== ind) { if (p < lines.length && lines[p].ind > ind) throw new ConfigError('Unexpected extra indentation', lines[p].n); return o; }
      const l = lines[p]; const kv = keySplit(l.s);
      if (!kv) { if (l.s.startsWith('- ')) return o; throw new ConfigError('Expected "key: value" here', l.n); }
      p++;
      const key = keyOf(kv[0]);
      if (Object.prototype.hasOwnProperty.call(o, key)) throw new ConfigError(`The key "${key}" appears twice`, l.n);
      // a list may sit at the same indent as its key
      if (kv[1] === '') { skip(); if (p < lines.length && lines[p].ind === ind && lines[p].s.startsWith('-')) { o[key] = seq(ind); continue; } }
      Object.defineProperty(o, key, { value: after(kv[1], ind, l.n), enumerable: true, writable: true, configurable: true });
    }
  };
  const seq = (ind: number): any[] => {
    const a: any[] = [];
    for (;;) {
      skip();
      if (p >= lines.length || lines[p].ind !== ind || !(lines[p].s.startsWith('- ') || lines[p].s === '-')) return a;
      const l = lines[p]; const rest = l.s === '-' ? '' : l.s.slice(2).trim();
      if (rest !== '' && keySplit(rest) && rest[0] !== '[' && rest[0] !== '{' && rest[0] !== '"') {
        // "- key: value" starts a map whose indent is the column of the key
        const off = l.s.length - l.s.slice(2).trimStart().length;
        lines[p] = { ...l, ind: ind + off, s: rest };
        a.push(map(ind + off));
      } else { p++; a.push(after(rest, ind, l.n)); }
    }
  };
  skip();
  if (p >= lines.length) return null;
  const v = value(lines[p].ind); skip();
  if (p < lines.length) throw new ConfigError('Could not read this line (check its indentation)', lines[p].n);
  return v;
}
const yStr = (s: string) => {
  if (s === '' || /^\s|\s$/.test(s) || /^[-?:,\[\]{}#&*!|>'"%@`]/.test(s) || /: |\s#|^(true|false|null|yes|no|on|off|~)$/i.test(s) || /^[-+]?[\d.]/.test(s) && !isNaN(Number(s)) || /[\n\r\t]/.test(s) && false) return JSON.stringify(s);
  return /[\n]/.test(s) ? JSON.stringify(s) : s;
};
export function dumpYaml(v: any, ind = 0): string {
  const pad = ' '.repeat(ind);
  const sc = (x: any) => x === null || x === undefined ? 'null' : typeof x === 'string' ? yStr(x) : String(x);
  if (Array.isArray(v)) {
    if (!v.length) return pad + '[]';
    return v.map((x) => {
      if (isObj(x) && Object.keys(x).length) return pad + '- ' + dumpYaml(x, ind + 2).slice(ind + 2);
      if (Array.isArray(x) && x.length) return pad + '- ' + dumpYaml(x, ind + 2).slice(ind + 2);
      return pad + '- ' + (isObj(x) ? '{}' : Array.isArray(x) ? '[]' : sc(x));
    }).join('\n');
  }
  if (isObj(v)) {
    const ks = Object.keys(v); if (!ks.length) return pad + '{}';
    return ks.map((k) => {
      const x = v[k], key = ID.test(k) ? k : JSON.stringify(k);
      if (isObj(x) && Object.keys(x).length) return `${pad}${key}:\n${dumpYaml(x, ind + 2)}`;
      if (Array.isArray(x) && x.length) return `${pad}${key}:\n${dumpYaml(x, ind + 2)}`;
      return `${pad}${key}: ${isObj(x) ? '{}' : Array.isArray(x) ? '[]' : sc(x)}`;
    }).join('\n');
  }
  return pad + sc(v);
}
// ---------- TOML ----------
export function parseToml(text: string): any {
  const root: any = {}; let cur = root;
  const src = text.replace(/\r\n?/g, '\n'); let i = 0, ln = 1;
  const err = (m: string): never => { throw new ConfigError(m, ln); };
  const peek = () => src[i];
  const skipWs = () => { while (src[i] === ' ' || src[i] === '\t') i++; };
  const skipLine = () => { while (i < src.length && src[i] !== '\n') i++; };
  const skipBlank = () => { for (;;) { skipWs(); if (src[i] === '#') skipLine(); if (src[i] === '\n') { i++; ln++; } else return; } };
  const key = (): string[] => {
    const parts: string[] = [];
    for (;;) {
      skipWs();
      if (src[i] === '"') parts.push(basic()); else if (src[i] === "'") parts.push(literal());
      else { const m = /^[A-Za-z0-9_-]+/.exec(src.slice(i)); if (!m) err('Expected a key name'); parts.push(m![0]); i += m![0].length; }
      skipWs();
      if (src[i] === '.') { i++; continue; }
      return parts;
    }
  };
  const basic = (): string => {
    if (src.startsWith('"""', i)) {
      i += 3; if (src[i] === '\n') { i++; ln++; }
      let o = '';
      while (!src.startsWith('"""', i)) {
        if (i >= src.length) err('A """ string is never closed');
        if (src[i] === '\\') { if (src[i + 1] === '\n') { i += 2; ln++; while (/\s/.test(src[i] ?? '')) { if (src[i] === '\n') ln++; i++; } continue; } o += esc(); }
        else { if (src[i] === '\n') ln++; o += src[i++]; }
      }
      i += 3; return o;
    }
    i++; let o = '';
    while (src[i] !== '"') { if (i >= src.length || src[i] === '\n') err('A string is never closed'); o += src[i] === '\\' ? esc() : src[i++]; }
    i++; return o;
  };
  const esc = (): string => {
    const e = src[i + 1]; const m: any = { b: '\b', t: '\t', n: '\n', f: '\f', r: '\r', '"': '"', '\\': '\\' };
    if (e in m) { i += 2; return m[e]; }
    if (e === 'u' || e === 'U') { const n = e === 'u' ? 4 : 8; const h = src.slice(i + 2, i + 2 + n); if (!/^[0-9a-fA-F]+$/.test(h) || h.length < n) err('Bad \\u escape'); i += 2 + n; return String.fromCodePoint(parseInt(h, 16)); }
    return err('Unknown escape \\' + e);
  };
  const literal = (): string => {
    if (src.startsWith("'''", i)) { i += 3; if (src[i] === '\n') { i++; ln++; } const j = src.indexOf("'''", i); if (j < 0) err("A ''' string is never closed"); const s = src.slice(i, j); ln += s.split('\n').length - 1; i = j + 3; return s; }
    const j = src.indexOf("'", i + 1); const nl = src.indexOf('\n', i); if (j < 0 || (nl >= 0 && nl < j)) err('A string is never closed');
    const s = src.slice(i + 1, j); i = j + 1; return s;
  };
  const val = (): any => {
    skipWs(); const c = peek();
    if (c === '"') return basic();
    if (c === "'") return literal();
    if (c === '[') {
      i++; const a: any[] = [];
      for (;;) { skipBlank(); if (src[i] === ']') { i++; return a; } a.push(val()); skipBlank(); if (src[i] === ',') { i++; continue; } if (src[i] === ']') { i++; return a; } err('Expected , or ] in a list'); }
    }
    if (c === '{') {
      i++; const o: any = {}; skipWs();
      if (src[i] === '}') { i++; return o; }
      for (;;) { const k = key(); skipWs(); if (src[i] !== '=') err('Expected = after the key'); i++; setPath(o, k, val()); skipWs(); if (src[i] === ',') { i++; continue; } if (src[i] === '}') { i++; return o; } err('Expected , or } in an inline table'); }
    }
    const m = /^[^\s,\]}#]+/.exec(src.slice(i)); if (!m) return err('Missing value');
    const t = m[0]; i += t.length;
    if (t === 'true') return true; if (t === 'false') return false;
    if (/^[+-]?(inf|nan)$/.test(t)) return t.includes('nan') ? NaN : t[0] === '-' ? -Infinity : Infinity;
    if (/^[+-]?(0|[1-9][\d_]*)$/.test(t)) return Number(t.replace(/_/g, ''));
    if (/^0x[0-9a-fA-F_]+$/.test(t)) return parseInt(t.slice(2).replace(/_/g, ''), 16);
    if (/^0o[0-7_]+$/.test(t)) return parseInt(t.slice(2).replace(/_/g, ''), 8);
    if (/^0b[01_]+$/.test(t)) return parseInt(t.slice(2).replace(/_/g, ''), 2);
    if (/^[+-]?(\d[\d_]*)(\.\d[\d_]*)?([eE][+-]?\d+)?$/.test(t)) return Number(t.replace(/_/g, ''));
    if (/^\d{4}-\d\d-\d\d([Tt ]\d\d:\d\d(:\d\d(\.\d+)?)?([Zz]|[+-]\d\d:\d\d)?)?$/.test(t) || /^\d\d:\d\d:\d\d(\.\d+)?$/.test(t)) return t;
    return err(`Cannot read the value "${t}" (text needs quotes)`);
  };
  const setPath = (o: any, k: string[], v: any) => { let t = o; k.slice(0, -1).forEach((p) => { t = t[p] ??= {}; if (Array.isArray(t)) t = t.at(-1); }); const last = k.at(-1)!; if (Object.prototype.hasOwnProperty.call(t, last)) err(`The key "${k.join('.')}" is set twice`); t[last] = v; };
  const walk = (k: string[], arr: boolean) => {
    let t = root;
    k.forEach((p, idx) => {
      const lastp = idx === k.length - 1;
      if (lastp && arr) { t[p] ??= []; if (!Array.isArray(t[p])) err(`"${p}" is not a list of tables`); const n = {}; t[p].push(n); t = n; }
      else { t[p] ??= {}; t = Array.isArray(t[p]) ? t[p].at(-1) : t[p]; if (!isObj(t)) err(`"${p}" is already set to a plain value`); }
    });
    cur = t;
  };
  for (;;) {
    skipBlank(); if (i >= src.length) break;
    if (src[i] === '[') {
      const arr = src[i + 1] === '['; i += arr ? 2 : 1; const k = key(); skipWs();
      if (src.slice(i, i + (arr ? 2 : 1)) !== (arr ? ']]' : ']')) err('Expected the table header to end with ]'); i += arr ? 2 : 1;
      walk(k, arr);
    } else { const k = key(); skipWs(); if (src[i] !== '=') err('Expected = after the key'); i++; setPath(cur, k, val()); }
    skipWs(); if (src[i] === '#') skipLine();
    if (i < src.length && src[i] !== '\n') err('Unexpected text after the value');
  }
  return root;
}
const tKey = (k: string) => (ID.test(k) ? k : JSON.stringify(k));
const tVal = (x: any): string => {
  if (x === null || x === undefined) return '""';
  if (typeof x === 'string') return JSON.stringify(x);
  if (typeof x === 'number') return Number.isFinite(x) ? String(x) : isNaN(x) ? 'nan' : x > 0 ? 'inf' : '-inf';
  if (Array.isArray(x)) return '[' + x.map(tVal).join(', ') + ']';
  if (isObj(x)) return '{ ' + Object.keys(x).map((k) => `${tKey(k)} = ${tVal(x[k])}`).join(', ') + ' }';
  return String(x);
};
export function dumpToml(v: any): string {
  if (!isObj(v)) throw new ConfigError('TOML needs a key/value object at the top, not a list or a single value');
  const out: string[] = [];
  const isTables = (a: any) => Array.isArray(a) && a.length > 0 && a.every(isObj);
  const emit = (o: any, path: string[]) => {
    const ks = Object.keys(o);
    const simple = ks.filter((k) => !isObj(o[k]) && !isTables(o[k]));
    for (const k of simple) out.push(`${tKey(k)} = ${tVal(o[k])}`);
    for (const k of ks) {
      const x = o[k], p = [...path, k], h = p.map(tKey).join('.');
      if (isObj(x)) { if (out.length) out.push(''); out.push(`[${h}]`); emit(x, p); }
      else if (isTables(x)) for (const t of x) { if (out.length) out.push(''); out.push(`[[${h}]]`); emit(t, p); }
    }
  };
  emit(v, []); return out.join('\n');
}
// ---------- XML (attributes become "@name", text becomes "#text") ----------
export function parseXml(text: string): any {
  const doc = new DOMParser().parseFromString(text, 'application/xml');
  const bad = doc.querySelector('parsererror');
  if (bad) throw new ConfigError('The XML is not valid: ' + (bad.textContent || '').split('\n').find((l) => l.trim() && !/^This page|^Below is/i.test(l.trim()))?.trim());
  const conv = (el: Element): any => {
    const o: any = {}; let has = false;
    for (const a of Array.from(el.attributes)) { o['@' + a.name] = a.value; has = true; }
    let txt = '';
    for (const n of Array.from(el.childNodes)) {
      if (n.nodeType === 1) { const c = n as Element; const cv = conv(c); has = true; if (c.nodeName in o) { if (!Array.isArray(o[c.nodeName])) o[c.nodeName] = [o[c.nodeName]]; o[c.nodeName].push(cv); } else o[c.nodeName] = cv; }
      else if (n.nodeType === 3 || n.nodeType === 4) txt += n.nodeValue;
    }
    txt = txt.trim();
    if (!has) return txt === '' ? null : autoType(txt);
    if (txt) o['#text'] = autoType(txt);
    return o;
  };
  return { [doc.documentElement.nodeName]: conv(doc.documentElement) };
}
const autoType = (s: string): any => (/^-?(0|[1-9]\d*)(\.\d+)?$/.test(s) ? Number(s) : s === 'true' ? true : s === 'false' ? false : s);
const xe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const xa = (s: string) => xe(s).replace(/"/g, '&quot;');
export function dumpXml(v: any): string {
  let root = v;
  if (!(isObj(v) && Object.keys(v).length === 1 && !Array.isArray(v[Object.keys(v)[0]]) && /^[A-Za-z_][\w.-]*$/.test(Object.keys(v)[0]))) root = { root: v };
  const nm = (k: string) => { const s = k.replace(/[^\w.-]/g, '_'); return /^[A-Za-z_]/.test(s) ? s : '_' + s; };
  const el = (name: string, x: any, ind: string): string => {
    name = nm(name);
    if (Array.isArray(x)) return x.map((y) => el(name, y, ind)).join('\n');
    if (x === null || x === undefined) return `${ind}<${name}/>`;
    if (!isObj(x)) return `${ind}<${name}>${xe(String(x))}</${name}>`;
    let attrs = '', kids: string[] = [], txt = '';
    for (const k of Object.keys(x)) {
      if (k[0] === '@') attrs += ` ${nm(k.slice(1))}="${xa(String(x[k]))}"`;
      else if (k === '#text') txt = xe(String(x[k]));
      else kids.push(el(k, x[k], ind + '  '));
    }
    if (!kids.length) return txt ? `${ind}<${name}${attrs}>${txt}</${name}>` : `${ind}<${name}${attrs}/>`;
    return `${ind}<${name}${attrs}>${txt ? '\n' + ind + '  ' + txt : ''}\n${kids.join('\n')}\n${ind}</${name}>`;
  };
  const k = Object.keys(root)[0];
  return '<?xml version="1.0" encoding="UTF-8"?>\n' + el(k, root[k], '');
}
// ---------- CSV (first row = column names) ----------
export function parseCsvRows(text: string, sep = ','): string[][] {
  const rows: string[][] = []; let row: string[] = [], f = '', q = false, any = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (q) { if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; } else f += c; continue; }
    if (c === '"' && f === '') { q = true; any = true; }
    else if (c === sep) { row.push(f); f = ''; any = true; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; if (any || f !== '' || row.length) { row.push(f); rows.push(row); } row = []; f = ''; any = false; }
    else { f += c; any = true; }
  }
  if (q) throw new ConfigError('A quoted CSV value is never closed');
  if (any || f !== '' || row.length) { row.push(f); rows.push(row); }
  return rows;
}
export function parseCsv(text: string): any {
  const t = text.replace(/^\uFEFF/, '');
  const first = t.split('\n')[0] ?? '';
  const sep = [',', ';', '\t'].map((s) => [s, first.split(s).length] as const).sort((a, b) => b[1] - a[1])[0][0];
  const rows = parseCsvRows(t, sep);
  if (!rows.length) return [];
  const head = rows[0];
  return rows.slice(1).map((r) => { const o: any = {}; head.forEach((h, i) => { o[h || `column${i + 1}`] = r[i] === undefined ? '' : autoType(r[i]); }); return o; });
}
export function dumpCsv(v: any): string {
  let rows: any[] = Array.isArray(v) ? v : isObj(v) ? [v] : [];
  if (!Array.isArray(v) && !isObj(v)) throw new ConfigError('CSV needs a list of records (or one record)');
  const flat = (o: any, p = '', out: any = {}) => { if (isObj(o)) { for (const k of Object.keys(o)) flat(o[k], p ? `${p}.${k}` : k, out); } else out[p || 'value'] = o; return out; };
  const fr = rows.map((r) => (isObj(r) ? flat(r) : { value: r }));
  const cols: string[] = []; fr.forEach((r) => Object.keys(r).forEach((k) => { if (!cols.includes(k)) cols.push(k); }));
  const cell = (x: any) => { if (x === null || x === undefined) return ''; const s = Array.isArray(x) ? JSON.stringify(x) : String(x); return /[",\n\r]/.test(s) || /^\s|\s$/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s; };
  return [cols.map(cell).join(','), ...fr.map((r) => cols.map((c) => cell(r[c])).join(','))].join('\n');
}
// ---------- one door ----------
export type Fmt = 'json' | 'yaml' | 'toml' | 'xml' | 'csv';
export function parseAs(f: Fmt, t: string): any {
  if (f === 'json') return parseJson(t);
  if (f === 'yaml') return parseYaml(t);
  if (f === 'toml') return parseToml(t);
  if (f === 'xml') return parseXml(t);
  return parseCsv(t);
}
export function dumpAs(f: Fmt, v: any, indent = 2): string {
  if (f === 'json') return JSON.stringify(v, (_k, x) => (typeof x === 'number' && !Number.isFinite(x) ? String(x) : x), indent);
  if (f === 'yaml') return dumpYaml(v);
  if (f === 'toml') return dumpToml(v);
  if (f === 'xml') return dumpXml(v);
  return dumpCsv(v);
}
