// Simple HTML, CSS and JavaScript beautifiers and minifiers written for fibub.
// They only read text and rewrite white space. Nothing is ever run (no eval).
export type BOpts = { indent: number | 'tab' };
const pad = (o: BOpts) => (o.indent === 'tab' ? '\t' : ' '.repeat(o.indent));

/* ---------------- CSS ---------------- */
type CT = { t: 'str' | 'cm' | 'ch'; v: string };
function cssTokens(src: string): CT[] {
  const out: CT[] = []; let i = 0; let buf = '';
  const flush = () => { if (buf) { out.push({ t: 'ch', v: buf }); buf = ''; } };
  while (i < src.length) {
    const c = src[i];
    if (c === '/' && src[i + 1] === '*') { flush(); let j = src.indexOf('*/', i + 2); j = j < 0 ? src.length : j + 2; out.push({ t: 'cm', v: src.slice(i, j) }); i = j; continue; }
    if (c === '"' || c === "'") { flush(); let j = i + 1; while (j < src.length && src[j] !== c) { if (src[j] === '\\') j++; j++; } out.push({ t: 'str', v: src.slice(i, j + 1) }); i = j + 1; continue; }
    buf += c; i++;
  }
  flush(); return out;
}
const tidy = (s: string) => s.replace(/\s+/g, ' ').trim();
export function beautifyCss(src: string, o: BOpts): string {
  const ind = pad(o); const lines: string[] = []; let depth = 0; let cur = ''; let paren = 0;
  const emit = (s: string) => { const t = s.trim(); if (t) lines.push(ind.repeat(Math.max(0, depth)) + t); };
  const fixDecl = (s: string) => { const t = tidy(s); const m = /^([^:]+?)\s*:\s*(.*)$/.exec(t); return m && !/^[a-z-]*[^a-z-]/i.test(m[1]) || (m && /^[-a-z]+$/i.test(m[1].trim())) ? `${m![1].trim()}: ${m![2].replace(/\s*,\s*/g, ', ').replace(/\s*!\s*important/i, ' !important')}` : t; };
  for (const tk of cssTokens(src)) {
    if (tk.t === 'cm') { if (cur.trim()) { emit(cur); cur = ''; } emit(tk.v); continue; }
    if (tk.t === 'str') { cur += tk.v; continue; }
    for (const c of tk.v) {
      if (c === '(') paren++; if (c === ')') paren = Math.max(0, paren - 1);
      if (c === '{' && !paren) { const sel = tidy(cur).replace(/\s*,\s*/g, ', ').replace(/\s*([>+~])\s*/g, ' $1 ').replace(/\s+/g, ' ').trim(); emit(sel + ' {'); cur = ''; depth++; }
      else if (c === '}' && !paren) { if (cur.trim()) emit(fixDecl(cur) + ';'); cur = ''; depth = Math.max(0, depth - 1); emit('}'); if (depth === 0) lines.push(''); }
      else if (c === ';' && !paren) { if (cur.trim()) emit(/^@/.test(cur.trim()) ? tidy(cur) + ';' : fixDecl(cur) + ';'); cur = ''; }
      else cur += c;
    }
  }
  if (cur.trim()) emit(tidy(cur));
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}
export function minifyCss(src: string): string {
  let out = '';
  for (const tk of cssTokens(src)) {
    if (tk.t === 'cm') { if (/^\/\*!/.test(tk.v)) out += tk.v; continue; }
    if (tk.t === 'str') { out += tk.v; continue; }
    out += tk.v.replace(/\s+/g, ' ');
  }
  // remove spaces around punctuation outside strings: do it by re-tokenising the pieces
  const parts = cssTokens(out).map((t) => (t.t === 'ch' ? t.v.replace(/\s*([{};,>~])\s*/g, '$1').replace(/\s*:\s*/g, ':').replace(/;}/g, '}') : t.v));
  let r = parts.join('').trim();
  r = r.replace(/;}/g, '}');
  return r;
}

/* ---------------- JavaScript ---------------- */
type JT = { k: 'w' | 'n' | 's' | 'r' | 'p' | 'c' | 'lc' | 'nl'; v: string; nl?: boolean };
const REGEX_AFTER_WORD = new Set(['return', 'typeof', 'instanceof', 'in', 'of', 'new', 'delete', 'void', 'throw', 'case', 'do', 'else', 'yield', 'await']);
export function jsTokens(src: string): JT[] {
  const out: JT[] = []; let i = 0; const n = src.length; let nl = false;
  const last = () => { for (let j = out.length - 1; j >= 0; j--) if (out[j].k !== 'c' && out[j].k !== 'lc') return out[j]; return null; };
  const push = (k: JT['k'], v: string) => { out.push({ k, v, nl }); nl = false; };
  const readTemplate = (from: number): number => {
    let j = from;
    while (j < n) {
      if (src[j] === '\\') { j += 2; continue; }
      if (src[j] === '`') return j + 1;
      if (src[j] === '$' && src[j + 1] === '{') { let d = 1; j += 2; while (j < n && d > 0) { const ch = src[j]; if (ch === '`') { j = readTemplate(j + 1); continue; } if (ch === '"' || ch === "'") { j++; while (j < n && src[j] !== ch) { if (src[j] === '\\') j++; j++; } } else if (ch === '{') d++; else if (ch === '}') d--; j++; } continue; }
      j++;
    }
    return n;
  };
  while (i < n) {
    const c = src[i];
    if (i === 0 && c === '#' && src[1] === '!') { let j = 0; while (j < n && src[j] !== '\n') j++; push('lc', src.slice(0, j)); i = j; continue; }
    if (c === '\n') { nl = true; i++; continue; }
    if (/\s/.test(c)) { i++; continue; }
    if (c === '/' && src[i + 1] === '/') { let j = i; while (j < n && src[j] !== '\n') j++; push('lc', src.slice(i, j)); i = j; continue; }
    if (c === '/' && src[i + 1] === '*') { let j = src.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; push('c', src.slice(i, j)); i = j; continue; }
    if (c === '"' || c === "'") { let j = i + 1; while (j < n && src[j] !== c && src[j] !== '\n') { if (src[j] === '\\') j++; j++; } push('s', src.slice(i, j + 1)); i = j + 1; continue; }
    if (c === '`') { const j = readTemplate(i + 1); push('s', src.slice(i, j)); i = j; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] || ''))) { const m = /^(0[xXbBoO][0-9a-fA-F_]+n?|\d[\d_]*\.?\d*(?:[eE][+-]?\d+)?n?|\.\d+(?:[eE][+-]?\d+)?)/.exec(src.slice(i))!; push('n', m[0]); i += m[0].length; continue; }
    if (/[A-Za-z_$\u0080-￿]/.test(c)) { let j = i; while (j < n && /[A-Za-z0-9_$\u0080-￿]/.test(src[j])) j++; push('w', src.slice(i, j)); i = j; continue; }
    if (c === '/') {
      const l = last();
      const re = !l || (l.k === 'p' && ![')', ']', '}'].includes(l.v)) || (l.k === 'w' && REGEX_AFTER_WORD.has(l.v));
      if (re) { let j = i + 1, cls = false; while (j < n && src[j] !== '\n') { if (src[j] === '\\') { j += 2; continue; } if (src[j] === '[') cls = true; else if (src[j] === ']') cls = false; else if (src[j] === '/' && !cls) break; j++; } j++; while (j < n && /[a-z]/i.test(src[j])) j++; push('r', src.slice(i, j)); i = j; continue; }
    }
    if (c === '#' && /[A-Za-z_]/.test(src[i + 1] || '')) { let j = i + 1; while (j < n && /[A-Za-z0-9_$]/.test(src[j])) j++; push('w', src.slice(i, j)); i = j; continue; }
    const ops = ['>>>=', '...', '===', '!==', '**=', '<<=', '>>=', '>>>', '&&=', '||=', '??=', '=>', '==', '!=', '<=', '>=', '&&', '||', '??', '?.', '++', '--', '+=', '-=', '*=', '/=', '%=', '&=', '|=', '^=', '**', '<<', '>>'];
    const op = ops.find((o) => src.startsWith(o, i));
    if (op && !(op === '?.' && /[0-9]/.test(src[i + 2] || ''))) { push('p', op); i += op.length; continue; }
    push('p', c); i++;
  }
  return out;
}

const BINARY = new Set(['=', '==', '===', '!=', '!==', '<', '>', '<=', '>=', '+=', '-=', '*=', '/=', '%=', '&&', '||', '??', '&', '|', '^', '<<', '>>', '>>>', '*', '/', '%', '**', '=>', '&=', '|=', '^=', '**=', '<<=', '>>=', '&&=', '||=', '??=', '?', ':', '>>>=']);
const STMT_WORDS = new Set(['if', 'for', 'while', 'switch', 'catch', 'function', 'with']);
const NO_SPACE_BEFORE_PAREN_EXCEPT = new Set(['if', 'for', 'while', 'switch', 'catch', 'with', 'return', 'typeof', 'in', 'of', 'new', 'await', 'yield', 'case', 'else', 'do', 'throw', 'delete', 'void', 'instanceof']);

export function beautifyJs(src: string, o: BOpts): string {
  const toks = jsTokens(src); const ind = pad(o);
  const lines: string[] = []; let cur = ''; let depth = 0;
  type Br = { ch: string; obj: boolean; open: number; caseOpen?: boolean };
  let ternary = 0, inCase = false;
  const br: Br[] = []; // stack of ( [ {
  const parenDepth = () => br.filter((b) => b.ch !== '{').length;
  const flush = () => { if (cur.trim()) lines.push(cur.replace(/\s+$/, '')); cur = ''; };
  const nl = () => { flush(); cur = ind.repeat(Math.max(0, depth)); };
  const empty = () => cur.trim() === '';
  const blankLine = () => { flush(); if (lines.length && lines[lines.length - 1] !== '') lines.push(''); cur = ind.repeat(Math.max(0, depth)); };
  const needSpace = () => cur.length > 0 && !/[\s(\[.]$/.test(cur) && !(/\?\.$/.test(cur));
  let prev: JT | null = null; let unaryNext = false; let ifParenNoBrace: number[] = [];
  const isObjCtx = (p: JT | null) => !p || (p.k === 'p' && ['=', '(', ',', ':', '[', '?', '=>', '||', '&&', '??', '!', '...', '+', '-', 'return'].includes(p.v)) || (p.k === 'w' && ['return', 'case', 'typeof', 'yield', 'await', 'in', 'of'].includes(p.v)) ? !(p && p.v === '=>') : false;
  for (let k = 0; k < toks.length; k++) {
    const t = toks[k], nx = toks[k + 1];
    const prevEndsStmt = prev && ((prev.k === 'p' && [')', ']', '}', '++', '--'].includes(prev.v)) || ['w', 'n', 's', 'r'].includes(prev.k));
    // keep source line breaks where the code could rely on automatic semicolons
    if (t.nl && prev && parenDepth() === 0 && prevEndsStmt && !(t.k === 'p' && ['.', '?.', ',', ')', ']', '?', ':', ';', '=>', '(', '[', '`'].includes(t.v)) && !(t.k === 'p' && BINARY.has(t.v) && t.v !== '/') && !(t.k === 'w' && ['else', 'catch', 'finally', 'instanceof', 'in', 'of'].includes(t.v)) && !(prev.v === '}' && br.length === 0 && false)) {
      if (!empty()) nl();
    }
    if (t.k === 'lc') { if (!empty()) cur += ' '; cur += t.v; nl(); prev = t; continue; }
    if (t.k === 'c') { if (t.nl && !empty()) nl(); if (!empty() && needSpace()) cur += ' '; cur += t.v; if (/\n/.test(t.v) || t.nl) nl(); prev = prev; continue; }
    if (t.k === 'p') {
      const v = t.v;
      if (v === '{') {
        const obj = isObjCtx(prev) || (prev && prev.k === 'p' && prev.v === '{' && br[br.length - 1] && br[br.length - 1].obj && false);
        const emptyBlock = nx && nx.k === 'p' && nx.v === '}';
        if (needSpace() && !(prev && prev.v === '(')) cur += ' ';
        cur += '{'; br.push({ ch: '{', obj: !!obj, open: lines.length });
        if (emptyBlock) { prev = t; continue; }
        depth++; nl(); prev = t; continue;
      }
      if (v === '}') {
        const b = br.pop();
        if (b && b.caseOpen) depth = Math.max(0, depth - 1);
        const wasEmpty = prev && prev.v === '{' && prev.k === 'p';
        if (wasEmpty) { cur += '}'; }
        else { depth = Math.max(0, depth - 1); if (!empty()) nl(); else cur = ind.repeat(depth); cur += '}'; }
        prev = t;
        const nw = nx && nx.k === 'w' ? nx.v : '';
        const sameLine = nx && ((nx.k === 'p' && [')', ',', ';', '.', ']', '?.'].includes(nx.v)) || ['else', 'catch', 'finally'].includes(nw) || (nw === 'while' && b && !b.obj && false));
        if (!sameLine && (!nx || !nx.nl || true) && nx) { if (b && b.obj && nx.k === 'p' && [')', ',', ';', '.', ']'].includes(nx.v)) { /* stays */ } else { nl(); } }
        continue;
      }
      if (v === '(' || v === '[') {
        const kw = prev && prev.k === 'w' && NO_SPACE_BEFORE_PAREN_EXCEPT.has(prev.v) && v === '(';
        if (kw || (prev && prev.k === 'p' && (BINARY.has(prev.v) || [',', ':', '?', '...'].includes(prev.v)) && needSpace())) { if (needSpace()) cur += ' '; }
        else if (prev && prev.k === 'w' && prev.v === 'function' ) { /* function( */ }
        cur += v; br.push({ ch: v, obj: false, open: lines.length }); prev = t; continue;
      }
      if (v === ')' || v === ']') { br.pop(); cur = cur.replace(/\s+$/, '') + v; prev = t; continue; }
      if (v === ';') {
        cur = cur.replace(/\s+$/, '') + ';';
        if (parenDepth() === 0) { prev = t; if (nx && !(nx.k === 'lc' && !nx.nl)) { nl(); if (nx.nl && nx.k !== 'p' && false) blankLine(); } } else { cur += ' '; prev = t; }
        continue;
      }
      if (v === ',') {
        cur = cur.replace(/\s+$/, '') + ',';
        const top = br[br.length - 1];
        if (top && top.ch === '{' && top.obj) nl(); else cur += ' ';
        prev = t; continue;
      }
      if (v === '.' || v === '?.') { cur = cur.replace(/\s+$/, '') + v; prev = t; continue; }
      if (v === '...') { if (needSpace() && !(prev && prev.v === '(')) cur += ' '; cur += v; prev = t; continue; }
      if (v === '!' || v === '~' || ((v === '++' || v === '--') && (!prev || prev.k === 'p' && ![')', ']'].includes(prev.v)))) { if (needSpace() && !(prev && prev.k === 'p' && ['!', '~', '++', '--'].includes(prev.v))) cur += ' '; cur += v; unaryNext = true; prev = t; continue; }
      if (v === '++' || v === '--') { cur = cur.replace(/\s+$/, '') + v; prev = t; continue; }
      if ((v === '-' || v === '+') ) {
        const unary = !prev || (prev.k === 'p' && ![')', ']', '}', '++', '--'].includes(prev.v)) || (prev.k === 'w' && REGEX_AFTER_WORD.has(prev.v));
        if (unary) { if (needSpace() && !(prev && prev.k === 'p' && ['(', '[', '!', '~', '-', '+'].includes(prev.v))) cur += ' '; cur += v; unaryNext = true; prev = t; continue; }
        cur += ' ' + v + ' '; prev = t; continue;
      }
      if (v === ':') {
        const top = br[br.length - 1];
        if (top && top.ch === '{' && top.obj) { cur = cur.replace(/\s+$/, '') + ': '; }
        else if (ternary > 0) { ternary--; cur = cur.replace(/\s+$/, '') + ' : '; }
        else if (top && top.ch === '{' && (inCase || (prev && prev.k === 'w' && prev.v === 'default'))) { cur = cur.replace(/\s+$/, '') + ':'; if (!top.caseOpen) { top.caseOpen = true; depth++; } inCase = false; nl(); }
        else { cur = cur.replace(/\s+$/, '') + ':'; if (nx && !nx.nl) cur += ' '; }
        prev = t; unaryNext = false; continue;
      }
      if (v === '?') { ternary++; cur = cur.replace(/\s+$/, '') + ' ? '; prev = t; continue; }
      if (v === '=>' || BINARY.has(v)) { cur = cur.replace(/\s+$/, '') + ' ' + v + ' '; prev = t; continue; }
      if (v === '@') { cur += v; prev = t; continue; }
      cur += v; prev = t; continue;
    }
    // words, numbers, strings, regexes
    if (t.k === 'w' && (t.v === 'case' || t.v === 'default') && parenDepth() === 0 && br.length && br[br.length - 1].ch === '{' && !br[br.length - 1].obj) {
      const tb = br[br.length - 1];
      if (tb.caseOpen) { tb.caseOpen = false; depth = Math.max(0, depth - 1); }
      if (!empty()) nl(); else cur = ind.repeat(depth);
      if (t.v === 'case') inCase = true;
    }
    const gap = !(cur.length === 0 || /[\s(\[.!~]$/.test(cur) || unaryNext || /^\s*$/.test(cur) || (prev && prev.k === 'p' && (prev.v === '++' || prev.v === '--') && unaryNext));
    if (gap && !(prev && prev.k === 'p' && prev.v === '@')) cur += ' ';
    cur += t.v; unaryNext = false; prev = t;
  }
  flush();
  return lines.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

export function minifyJs(src: string): string {
  const toks = jsTokens(src).filter((t) => t.k !== 'c' || /^\/\*[!@]/.test(t.v));
  let out = ''; let prev: JT | null = null;
  const wordy = (t: JT) => t.k === 'w' || t.k === 'n' || t.k === 's' || t.k === 'r';
  for (const t of toks) {
    if (t.k === 'lc') { if (/^\/\/[!@#]/.test(t.v)) { out += (out ? '\n' : '') + t.v + '\n'; prev = null; } continue; }
    if (prev) {
      const pEnd = wordy(prev) || (prev.k === 'p' && [')', ']', '}', '++', '--'].includes(prev.v));
      const nStart = wordy(t) || (t.k === 'p' && ['(', '[', '{', '++', '--', '!', '~', '+', '-', '`'].includes(t.v));
      if (t.nl && pEnd && nStart && !(t.k === 'p' && ['(', '[', '+', '-', '`'].includes(t.v)) && !(prev.k === 'p' && prev.v === '}' && false)) {
        // a line break the program may depend on (automatic semicolon insertion)
        if (!(t.k === 'w' && ['else', 'catch', 'finally', 'instanceof', 'in', 'of'].includes(t.v)) && !(prev.k === 'p' && prev.v === '}' && false)) out += '\n'; else if (wordy(prev) && wordy(t)) out += ' ';
      } else if (t.nl && pEnd && t.k === 'p' && ['(', '[', '+', '-', '`'].includes(t.v)) { out += '\n'; }
      else if (wordy(prev) && wordy(t)) out += ' ';
      else if (prev.k === 'p' && t.k === 'p' && ((prev.v === '+' && /^\+/.test(t.v)) || (prev.v === '-' && /^-/.test(t.v)) || (prev.v === '/' && t.v === '/'))) out += ' ';
      else if (prev.k === 'w' && t.k === 'p' && t.v === '#') out += ' ';
    }
    out += t.v; prev = t;
  }
  return out.replace(/;}/g, '}');
}

/* ---------------- HTML ---------------- */
const VOID = new Set('area base br col embed hr img input link meta param source track wbr'.split(' '));
const INLINE = new Set('a abbr b bdi bdo cite code data dfn em i kbd mark q s samp small span strong sub sup time u var label button select option img input textarea svg'.split(' '));
const RAW = new Set(['pre', 'textarea', 'script', 'style']);
type HT = { k: 'open' | 'close' | 'self' | 'text' | 'comment' | 'doctype' | 'raw'; name?: string; v: string };
function htmlTokens(src: string): HT[] {
  const out: HT[] = []; let i = 0; const n = src.length;
  while (i < n) {
    if (src[i] === '<') {
      if (src.startsWith('<!--', i)) { let j = src.indexOf('-->', i + 4); j = j < 0 ? n : j + 3; out.push({ k: 'comment', v: src.slice(i, j) }); i = j; continue; }
      if (/^<!doctype/i.test(src.slice(i, i + 9))) { const j = src.indexOf('>', i); const e = j < 0 ? n : j + 1; out.push({ k: 'doctype', v: src.slice(i, e) }); i = e; continue; }
      const m = /^<\/?([A-Za-z][A-Za-z0-9:-]*)/.exec(src.slice(i));
      if (m) {
        let j = i + m[0].length; let q = '';
        while (j < n) { const c = src[j]; if (q) { if (c === q) q = ''; } else if (c === '"' || c === "'") q = c; else if (c === '>') break; j++; }
        const raw = src.slice(i, j + 1); const name = m[1].toLowerCase();
        const closing = raw.startsWith('</'); const selfc = /\/>$/.test(raw) || VOID.has(name);
        const tag = raw.replace(/\s+/g, ' ').replace(/\s+>$/, '>').replace(/\s+\/>$/, ' />');
        if (closing) out.push({ k: 'close', name, v: `</${name}>` });
        else if (RAW.has(name) && !selfc) {
          const re = new RegExp(`</${name}\\s*>`, 'i'); const rest = src.slice(j + 1); const mm = re.exec(rest);
          const body = mm ? rest.slice(0, mm.index) : rest; const endLen = mm ? mm[0].length : 0;
          out.push({ k: 'raw', name, v: tag + '\u0000' + body + '\u0000' + (mm ? `</${name}>` : '') });
          i = j + 1 + body.length + endLen; continue;
        }
        else out.push({ k: selfc ? 'self' : 'open', name, v: tag });
        i = j + 1; continue;
      }
    }
    let j = i + 1; while (j < n && src[j] !== '<') j++;
    out.push({ k: 'text', v: src.slice(i, j) }); i = j;
  }
  return out;
}
export function beautifyHtml(src: string, o: BOpts): string {
  const ind = pad(o); const toks = htmlTokens(src);
  const lines: string[] = []; let cur = ''; let depth = 0; let inlineDepth = 0;
  const flush = () => { if (cur.trim()) lines.push(cur.replace(/\s+$/, '')); cur = ''; };
  const start = () => { flush(); cur = ind.repeat(Math.max(0, depth)); };
  const stack: string[] = [];
  const isInl = (n?: string) => !!n && INLINE.has(n);
  for (const t of toks) {
    if (t.k === 'text') {
      const s = t.v.replace(/\s+/g, ' ');
      if (!s.trim()) { if (inlineDepth > 0 || (cur.trim() && /\S$/.test(cur))) { if (cur.trim() && !cur.endsWith(' ')) cur += ' '; } continue; }
      if (cur.trim() === '' ) cur = ind.repeat(depth) + s.trimStart(); else cur += (s.startsWith(' ') && !cur.endsWith(' ') ? ' ' : '') + (cur.endsWith(' ') ? s.trimStart() : s.trimStart());
      continue;
    }
    if (t.k === 'comment' || t.k === 'doctype') { start(); cur += t.v; flush(); continue; }
    if (t.k === 'raw') {
      const [open, body, close] = t.v.split('\u0000');
      start(); cur += open; 
      let b = body;
      if (t.name === 'script' && !/type\s*=\s*["'](?!module|text\/javascript|application\/javascript)/i.test(open)) b = beautifyJs(body, o);
      else if (t.name === 'style') b = beautifyCss(body, o);
      if (t.name === 'pre' || t.name === 'textarea') { cur += body + close; flush(); continue; }
      if (b.trim()) { flush(); const pre = ind.repeat(depth + 1); b.split('\n').forEach((l) => lines.push(l ? pre + l : '')); cur = ind.repeat(depth) + close; flush(); }
      else { cur += close; flush(); }
      continue;
    }
    if (t.k === 'self') { if (isInl(t.name)) { if (cur.trim() === '') cur = ind.repeat(depth); else if (!cur.endsWith(' ')) cur += ' '; cur += t.v; } else { start(); cur += t.v; flush(); } continue; }
    if (t.k === 'open') {
      if (isInl(t.name)) { if (cur.trim() === '') cur = ind.repeat(depth); else if (!cur.endsWith(' ') && !/[(\[]$/.test(cur) && false) cur += ' '; cur += t.v; inlineDepth++; stack.push(t.name!); continue; }
      start(); cur += t.v; flush(); depth++; stack.push(t.name!); continue;
    }
    if (t.k === 'close') {
      const idx = stack.lastIndexOf(t.name!); if (idx < 0) { cur += t.v; continue; }
      while (stack.length > idx + 1) { const x = stack.pop()!; if (isInl(x)) inlineDepth--; else depth = Math.max(0, depth - 1); }
      stack.pop();
      if (isInl(t.name)) { inlineDepth = Math.max(0, inlineDepth - 1); cur = cur.replace(/ $/, '') + t.v; continue; }
      depth = Math.max(0, depth - 1);
      // keep a short element with only text on one line: <p>Hello</p>
      const last = lines[lines.length - 1];
      if (cur.trim() && !/^\s*</.test(cur) || (cur.trim() && inlineDepth === 0 && false)) { flush(); }
      flush();
      const prevLine = lines[lines.length - 1];
      if (prevLine !== undefined && /^\s*<[a-z0-9]+(\s[^>]*)?>[^<]*$|^\s*<[a-z0-9]+(\s[^>]*)?>.*<\/[a-z0-9]+>$/.test('') ) {}
      cur = ind.repeat(depth) + t.v; flush();
    }
  }
  flush();
  // fold "<p>" + one text line + "</p>" into one line when short
  const outL: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const a = lines[i], b = lines[i + 1], c = lines[i + 2];
    const m = /^(\s*)<([a-z0-9]+)(\s[^>]*)?>$/i.exec(a);
    if (m && b !== undefined && c !== undefined && c.trim() === `</${m[2].toLowerCase()}>` && c.startsWith(m[1]) && !b.trim().startsWith('</') && !/^\s*<(?!\/?(a|abbr|b|code|em|i|span|strong|small|sub|sup|u|mark|kbd|label)\b)/i.test(b) && (a + b.trim() + c.trim()).length <= 100) { outL.push(a + b.trim() + c.trim()); i += 2; continue; }
    outL.push(a);
  }
  return outL.join('\n');
}
export function minifyHtml(src: string): string {
  const toks = htmlTokens(src); let out = ''; let rawDepth = 0;
  for (const t of toks) {
    if (t.k === 'comment') { if (/^<!--\[if|^<!--<!/.test(t.v)) out += t.v; continue; }
    if (t.k === 'raw') {
      const [open, body, close] = t.v.split('\u0000');
      let b = body;
      if (t.name === 'style') b = minifyCss(body); else if (t.name === 'script' && !/type\s*=\s*["'](?!module|text\/javascript|application\/javascript)/i.test(open)) b = minifyJs(body);
      out += open + b + close; continue;
    }
    if (t.k === 'text') { out += t.v.replace(/\s+/g, ' '); continue; }
    out += t.v;
  }
  // drop spaces between tags and at the edges of block tags
  return out.replace(/>\s+</g, (m, off) => { return '><'; }).replace(/\s+(<\/?(div|p|ul|ol|li|table|thead|tbody|tr|td|th|h[1-6]|section|article|header|footer|nav|main|aside|form|head|body|html|title|meta|link|script|style|br|hr)\b)/gi, '$1').replace(/(<\/?(div|p|ul|ol|li|table|thead|tbody|tr|td|th|h[1-6]|section|article|header|footer|nav|main|aside|form|head|body|html|title|meta|link|br|hr)\b[^>]*>)\s+/gi, '$1').trim();
}

export function detectLang(src: string): 'html' | 'css' | 'js' {
  const s = src.trim();
  if (/^<[!a-zA-Z]/.test(s)) return 'html';
  if (/^(@[a-z-]+|[.#]?[a-zA-Z][\w\s.#:>,*\[\]="'-]*)\s*\{[^{}]*:[^{}]*\}/.test(s) && !/\b(function|const|let|var|=>|return)\b/.test(s)) return 'css';
  return 'js';
}
