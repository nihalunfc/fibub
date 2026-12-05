// XML checker, pretty-printer and minifier with exact line and column for the first mistake.
export type Tok = { t: 'decl' | 'comment' | 'cdata' | 'doctype' | 'pi' | 'open' | 'close' | 'self' | 'text'; s: string; name?: string; pos: number };
export class XmlError extends Error { pos: number; constructor(m: string, pos: number) { super(m); this.pos = pos; } }
export function lineCol(text: string, pos: number) {
  let line = 1, last = -1;
  for (let i = 0; i < pos && i < text.length; i++) if (text[i] === '\n') { line++; last = i; }
  return { line, col: pos - last };
}
const NAME = /^[A-Za-z_:][\w:.\-]*/;
export function tokenize(x: string): Tok[] {
  const out: Tok[] = []; let i = 0;
  const fail = (m: string, p = i): never => { throw new XmlError(m, p); };
  const stack: { name: string; pos: number }[] = []; let roots = 0;
  const checkText = (s: string, at: number) => {
    const re = /&(?!(amp|lt|gt|quot|apos|#\d+|#x[0-9a-fA-F]+);)/g; let m;
    if ((m = re.exec(s))) fail('An "&" must start a full entity (&amp; &lt; &gt; &quot; &apos; or &#169;). Write &amp; for a plain ampersand', at + m.index);
  };
  while (i < x.length) {
    if (x[i] !== '<') {
      let j = x.indexOf('<', i); if (j < 0) j = x.length;
      const s = x.slice(i, j);
      if (!stack.length && s.trim()) fail(roots ? 'Text after the end of the root element' : 'Text before the root element', i + s.length - s.trimStart().length);
      checkText(s, i);
      if (s.includes(']]>')) fail('"]]>" cannot appear in text', i + s.indexOf(']]>'));
      out.push({ t: 'text', s, pos: i }); i = j; continue;
    }
    const st = i;
    if (x.startsWith('<!--', i)) { const j = x.indexOf('-->', i + 4); if (j < 0) fail('This comment is never closed (missing -->)'); out.push({ t: 'comment', s: x.slice(i, j + 3), pos: st }); i = j + 3; continue; }
    if (x.startsWith('<![CDATA[', i)) { if (!stack.length) fail('CDATA must be inside an element'); const j = x.indexOf(']]>', i); if (j < 0) fail('This CDATA section is never closed (missing ]]>)'); out.push({ t: 'cdata', s: x.slice(i, j + 3), pos: st }); i = j + 3; continue; }
    if (x.startsWith('<?', i)) { const j = x.indexOf('?>', i); if (j < 0) fail('This <? ... ?> instruction is never closed'); const s = x.slice(i, j + 2); out.push({ t: /^<\?xml[\s?]/.test(s) ? 'decl' : 'pi', s, pos: st }); if (/^<\?xml[\s?]/.test(s) && st !== 0 && x.slice(0, st).trim()) fail('The <?xml ?> line must be the very first thing in the file', st); i = j + 2; continue; }
    if (x.startsWith('<!DOCTYPE', i)) { let j = i, depth = 0; for (; j < x.length; j++) { if (x[j] === '[') depth++; else if (x[j] === ']') depth--; else if (x[j] === '>' && depth <= 0) break; } if (j >= x.length) fail('This <!DOCTYPE> is never closed'); out.push({ t: 'doctype', s: x.slice(i, j + 1), pos: st }); i = j + 1; continue; }
    if (x.startsWith('</', i)) {
      const m = NAME.exec(x.slice(i + 2)); if (!m) fail('A closing tag needs a name, like </item>', i + 2);
      let j = i + 2 + m[0].length; while (/\s/.test(x[j] ?? '')) j++;
      if (x[j] !== '>') fail('A closing tag must end with ">"', j);
      const top = stack.pop();
      if (!top) fail(`Closing tag </${m[0]}> has no opening tag`, st);
      if (top!.name !== m[0]) { const l = lineCol(x, top!.pos); fail(`Closing tag </${m[0]}> does not match the open <${top!.name}> from line ${l.line}, column ${l.col}`, st); }
      out.push({ t: 'close', s: x.slice(i, j + 1), name: m[0], pos: st }); i = j + 1; continue;
    }
    // start tag
    const m = NAME.exec(x.slice(i + 1)); if (!m) fail('A "<" must start a tag name (to show a < in text, write &lt;)', i + 1);
    const name = m[0]; let j = i + 1 + name.length; const seen = new Set<string>();
    for (;;) {
      const sp = j; while (/\s/.test(x[j] ?? '')) j++;
      if (j >= x.length) fail(`The tag <${name}> is never closed (missing ">")`, st);
      if (x[j] === '>' || (x[j] === '/' && x[j + 1] === '>')) break;
      if (j === sp) fail(`Expected a space, ">" or "/>" in <${name}> but found "${x[j]}"`, j);
      const a = NAME.exec(x.slice(j)); if (!a) fail(`Unexpected "${x[j]}" inside <${name}> (attributes look like name="value")`, j);
      if (seen.has(a![0])) fail(`The attribute "${a![0]}" is used twice in <${name}>`, j); seen.add(a![0]);
      j += a![0].length; while (/\s/.test(x[j] ?? '')) j++;
      if (x[j] !== '=') fail(`The attribute "${a![0]}" needs ="value"`, j);
      j++; while (/\s/.test(x[j] ?? '')) j++;
      const q = x[j]; if (q !== '"' && q !== "'") fail(`The value of "${a![0]}" must be in quotes`, j);
      const e = x.indexOf(q, j + 1); if (e < 0) fail(`The value of "${a![0]}" is never closed (missing ${q})`, j);
      const val = x.slice(j + 1, e); if (val.includes('<')) fail('A "<" is not allowed inside an attribute value; write &lt;', j + 1 + val.indexOf('<'));
      checkText(val, j + 1); j = e + 1;
    }
    const self = x[j] === '/'; const end = j + (self ? 2 : 1);
    if (!stack.length) { if (roots) fail('Only one root element is allowed; this is a second one', st); roots++; }
    out.push({ t: self ? 'self' : 'open', s: x.slice(i, end), name, pos: st });
    if (!self) stack.push({ name, pos: st });
    i = end;
  }
  if (stack.length) { const t = stack.at(-1)!; const l = lineCol(x, t.pos); fail(`The element <${t.name}> opened at line ${l.line}, column ${l.col} is never closed`, x.length); }
  if (!roots) fail('There is no element in this text');
  return out;
}
export function formatXml(x: string, indent: string, dropComments = false): string {
  const toks = tokenize(x).filter((t) => !(dropComments && t.t === 'comment'));
  const lines: string[] = []; let d = 0;
  const pad = () => indent.repeat(d);
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k];
    if (t.t === 'text') { const s = t.s.trim().replace(/\s*\n\s*/g, ' '); if (s) lines.push(pad() + s); continue; }
    if (t.t === 'open') {
      // keep <a>text</a> on one line
      const n = toks[k + 1], c = toks[k + 2];
      if (n && n.t === 'text' && n.s.trim() && c && c.t === 'close') { lines.push(pad() + t.s + n.s.trim().replace(/\s*\n\s*/g, ' ') + c.s); k += 2; continue; }
      if (n && n.t === 'close') { lines.push(pad() + t.s + n.s); k += 1; continue; }
      lines.push(pad() + t.s); d++; continue;
    }
    if (t.t === 'close') { d = Math.max(0, d - 1); lines.push(pad() + t.s); continue; }
    lines.push(pad() + t.s);
  }
  return lines.join('\n');
}
export function minifyXml(x: string, dropComments = false): string {
  const toks = tokenize(x).filter((t) => !(dropComments && t.t === 'comment'));
  return toks.map((t) => (t.t === 'text' ? (t.s.trim() === '' ? '' : t.s.trim().replace(/\s*\n\s*/g, ' ')) : t.s)).join('');
}
export function stats(x: string) {
  const toks = tokenize(x); let el = 0, attrs = 0, depth = 0, maxd = 0;
  for (const t of toks) {
    if (t.t === 'open' || t.t === 'self') { el++; attrs += (t.s.match(/\s[\w:.\-]+\s*=/g) || []).length; if (t.t === 'open') { depth++; maxd = Math.max(maxd, depth); } else maxd = Math.max(maxd, depth + 1); }
    if (t.t === 'close') depth--;
  }
  return { el, attrs, depth: maxd };
}
