// Small strict JSON parser that reports the exact line and column of the first mistake (RFC 8259).
export type JErr = { message: string; pos: number; line: number; col: number };
export class JsonError extends Error {
  pos: number;
  constructor(message: string, pos: number) { super(message); this.pos = pos; }
}
export function lineCol(text: string, pos: number): { line: number; col: number } {
  let line = 1, last = -1;
  for (let i = 0; i < pos && i < text.length; i++) if (text[i] === '\n') { line++; last = i; }
  return { line, col: pos - last };
}
const WS = ' \t\n\r';
export function parseJson(text: string): any {
  let i = 0;
  const fail = (m: string, p = i): never => { throw new JsonError(m, p); };
  const ws = () => { while (i < text.length && WS.includes(text[i])) i++; };
  const desc = () => (i >= text.length ? 'the end of the text' : `"${text[i]}"`);
  const str = (): string => {
    const start = i; i++;
    let out = '';
    for (;;) {
      if (i >= text.length) fail('The text ends inside a string (a closing " is missing)', start);
      const c = text[i];
      if (c === '"') { i++; return out; }
      if (c === '\n' || c < ' ') fail(c === '\n' ? 'A string cannot run over a new line (use \\n inside it)' : 'A control character must be written as an escape like \\u0009');
      if (c === '\\') {
        const e = text[i + 1];
        const map: Record<string, string> = { '"': '"', '\\': '\\', '/': '/', b: '\b', f: '\f', n: '\n', r: '\r', t: '\t' };
        if (e in map) { out += map[e]; i += 2; }
        else if (e === 'u') {
          const h = text.slice(i + 2, i + 6);
          if (!/^[0-9a-fA-F]{4}$/.test(h)) fail('\\u must be followed by 4 hex digits', i);
          out += String.fromCharCode(parseInt(h, 16)); i += 6;
        } else fail(`Unknown escape "\\${e ?? ''}"`, i);
      } else { out += c; i++; }
    }
  };
  const val = (): any => {
    ws();
    const c = text[i];
    if (c === '{') {
      i++; const o: any = {}; ws();
      if (text[i] === '}') { i++; return o; }
      for (;;) {
        ws();
        if (text[i] !== '"') fail(`Expected a property name in double quotes but found ${desc()}`);
        const k = str(); ws();
        if (text[i] !== ':') fail(`Expected ":" after the property name but found ${desc()}`);
        i++; Object.defineProperty(o, k, { value: val(), enumerable: true, writable: true, configurable: true }); ws();
        if (text[i] === ',') { i++; ws(); if (text[i] === '}') fail('A trailing comma before "}" is not allowed in JSON'); continue; }
        if (text[i] === '}') { i++; return o; }
        fail(`Expected "," or "}" but found ${desc()}`);
      }
    }
    if (c === '[') {
      i++; const a: any[] = []; ws();
      if (text[i] === ']') { i++; return a; }
      for (;;) {
        a.push(val()); ws();
        if (text[i] === ',') { i++; ws(); if (text[i] === ']') fail('A trailing comma before "]" is not allowed in JSON'); continue; }
        if (text[i] === ']') { i++; return a; }
        fail(`Expected "," or "]" but found ${desc()}`);
      }
    }
    if (c === '"') return str();
    for (const [w, v] of [['true', true], ['false', false], ['null', null]] as const) if (text.startsWith(w, i)) { i += w.length; return v; }
    const m = /^-?(0|[1-9]\d*)(\.\d+)?([eE][+-]?\d+)?/.exec(text.slice(i));
    if (m) { i += m[0].length; return Number(m[0]); }
    if (c === "'") fail('Strings need double quotes ("), not single quotes');
    if (i >= text.length) fail('The text ends where a value was expected');
    fail(`Unexpected ${desc()} where a value was expected`);
  };
  ws();
  if (i >= text.length) fail('Nothing to read: the text is empty');
  const v = val(); ws();
  if (i < text.length) fail(`Extra text after the end of the JSON: found ${desc()}`);
  return v;
}
export function tryParse(text: string): { ok: true; value: any } | ({ ok: false } & JErr) {
  try { return { ok: true, value: parseJson(text) }; }
  catch (e: any) { const p = e instanceof JsonError ? e.pos : 0; return { ok: false, message: e.message, pos: p, ...lineCol(text, p) }; }
}
export function sortKeys(v: any): any {
  if (Array.isArray(v)) return v.map(sortKeys);
  if (v && typeof v === 'object') { const o: any = {}; for (const k of Object.keys(v).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))) Object.defineProperty(o, k, { value: sortKeys(v[k]), enumerable: true, writable: true, configurable: true }); return o; }
  return v;
}
export const pretty = (v: any, indent: number | string) => JSON.stringify(v, null, indent);
// Key-by-key comparison
export type Diff = { path: string; kind: 'added' | 'removed' | 'changed'; a?: any; b?: any };
export function diffJson(a: any, b: any, path = '$', out: Diff[] = []): Diff[] {
  const isO = (x: any) => x && typeof x === 'object' && !Array.isArray(x);
  const has = (o: any, k: string) => Object.prototype.hasOwnProperty.call(o, k); // own keys only, so "constructor" or "toString" are not found on the prototype
  if (isO(a) && isO(b)) {
    for (const k of Object.keys(a)) {
      const p = /^[A-Za-z_]\w*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`;
      if (!has(b, k)) out.push({ path: p, kind: 'removed', a: a[k] }); else diffJson(a[k], b[k], p, out);
    }
    for (const k of Object.keys(b)) if (!has(a, k)) out.push({ path: /^[A-Za-z_]\w*$/.test(k) ? `${path}.${k}` : `${path}[${JSON.stringify(k)}]`, kind: 'added', b: b[k] });
  } else if (Array.isArray(a) && Array.isArray(b)) {
    const n = Math.max(a.length, b.length);
    for (let i = 0; i < n; i++) {
      if (i >= a.length) out.push({ path: `${path}[${i}]`, kind: 'added', b: b[i] });
      else if (i >= b.length) out.push({ path: `${path}[${i}]`, kind: 'removed', a: a[i] });
      else diffJson(a[i], b[i], `${path}[${i}]`, out);
    }
  } else if (JSON.stringify(a) !== JSON.stringify(b)) out.push({ path, kind: 'changed', a, b });
  return out;
}
