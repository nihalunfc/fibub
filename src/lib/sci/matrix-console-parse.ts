// Matrix console: lexer and parser for a MATLAB / Octave subset. Plain TypeScript, no eval.
export type Expr =
  | { k: 'num'; re: number; im: number }
  | { k: 'str'; v: string }
  | { k: 'id'; name: string }
  | { k: 'colon' }
  | { k: 'end' }
  | { k: 'tilde' }
  | { k: 'bin'; op: string; a: Expr; b: Expr; line: number }
  | { k: 'un'; op: string; a: Expr }
  | { k: 'post'; op: string; a: Expr }
  | { k: 'andand' | 'oror'; a: Expr; b: Expr }
  | { k: 'range'; a: Expr; step: Expr | null; b: Expr }
  | { k: 'idx'; base: Expr; args: Expr[]; line: number }
  | { k: 'field'; base: Expr; name: string }
  | { k: 'mat'; rows: Expr[][]; cell?: boolean }
  | { k: 'anon'; params: string[]; body: Expr; text: string }
  | { k: 'fh'; name: string };
export type LV = { name: string; chain: ({ t: 'idx'; args: Expr[] } | { t: 'field'; name: string })[] } | null;
export type Stmt =
  | { k: 'expr'; e: Expr; print: boolean; line: number }
  | { k: 'assign'; lhs: LV[]; rhs: Expr; print: boolean; line: number; op?: string }
  | { k: 'if'; arms: { cond: Expr; body: Stmt[] }[]; els: Stmt[] | null; line: number }
  | { k: 'for'; v: LV; e: Expr; body: Stmt[]; line: number }
  | { k: 'while'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'dowhile'; cond: Expr; body: Stmt[]; line: number }
  | { k: 'switch'; e: Expr; cases: { vals: Expr; body: Stmt[] }[]; def: Stmt[] | null; line: number }
  | { k: 'try'; body: Stmt[]; cv: string | null; cbody: Stmt[]; line: number }
  | { k: 'break' | 'continue' | 'return'; line: number }
  | { k: 'cmd'; name: string; args: string[]; print: boolean; line: number }
  | { k: 'func'; def: FuncDef };
export type FuncDef = { name: string; params: string[]; outs: string[]; body: Stmt[]; line: number };
export class ParseError extends Error { line: number; col: number; constructor(msg: string, line: number, col: number) { super(msg); this.line = line; this.col = col; } }

type Tok = { k: 'num' | 'str' | 'dq' | 'id' | 'kw' | 'op' | 'nl' | 'eof' | 'cmd'; v: string; n?: number; im?: boolean; line: number; col: number; pos: number; end: number; sp: boolean; words?: string[]; sep?: string };
const KW = new Set(['if', 'elseif', 'else', 'end', 'endif', 'for', 'endfor', 'while', 'endwhile', 'do', 'until', 'switch', 'case', 'otherwise', 'endswitch', 'function', 'endfunction', 'break', 'continue', 'return', 'try', 'catch', 'end_try_catch', 'unwind_protect', 'unwind_protect_cleanup', 'end_unwind_protect']);
const CMDS = new Set(['hold', 'format', 'clear', 'clc', 'close', 'clf', 'grid', 'figure', 'axis', 'more', 'pkg', 'clearvars', 'warning', 'disp_off']);

export function stripBlockComments(src: string): string {
  const lines = src.split('\n'); let depth = 0;
  return lines.map((l) => { const t = l.trim(); if (t === '%{' || t === '#{') { depth++; return ''; } if ((t === '%}' || t === '#}') && depth > 0) { depth--; return ''; } return depth ? '' : l; }).join('\n');
}

export function lex(src: string): Tok[] {
  src = stripBlockComments(src.replace(/\r\n?/g, '\n'));
  const toks: Tok[] = [];
  let i = 0, line = 1, ls = 0;
  const stack: string[] = [];
  const err = (m: string): never => { throw new ParseError(m, line, i - ls + 1); };
  const prev = () => toks[toks.length - 1];
  const endsOperand = (t: Tok | undefined) => !!t && (t.k === 'num' || t.k === 'str' || t.k === 'dq' || t.k === 'id' || (t.k === 'kw' && t.v === 'end') || (t.k === 'op' && (t.v === ')' || t.v === ']' || t.v === '}' || t.v === "'" || t.v === ".'")));
  const atStmtStart = () => { const p = prev(); return !p || p.k === 'nl'; };
  const push = (k: Tok['k'], v: string, start: number, extra: Partial<Tok> = {}) => { toks.push({ k, v, line, col: start - ls + 1, pos: start, end: i, sp: false, ...extra }); };
  while (i < src.length) {
    const ch = src[i];
    const inMat = stack.length && (stack[stack.length - 1] === '[' || stack[stack.length - 1] === '{');
    // whitespace
    let sp = false;
    if (ch === ' ' || ch === '\t') { while (i < src.length && (src[i] === ' ' || src[i] === '\t')) i++; sp = true; if (i >= src.length) break; }
    const c = src[i];
    const start = i;
    // comments
    if (c === '%' || c === '#') { while (i < src.length && src[i] !== '\n') i++; continue; }
    // continuation
    if (c === '.' && src.startsWith('...', i)) { while (i < src.length && src[i] !== '\n') i++; i++; line++; ls = i; continue; }
    if (c === '\n') {
      if (inMat) { const p = prev(); if (!(p && p.k === 'op' && (p.v === ';' || p.v === '[' || p.v === '{'))) push('op', ';', start); i++; line++; ls = i; continue; }
      i++; push('nl', '\n', start, { sep: '\n' }); line++; ls = i; continue;
    }
    // decide whether this token starts a new operand inside [] (to insert a comma)
    const p = prev();
    const needComma = (): boolean => {
      if (!inMat || !(sp || false) || !endsOperand(p)) return false;
      if (/[0-9A-Za-z_@(\[{'"]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) return true;
      if ((c === '~' || c === '!') && src[i + 1] !== '=') return true;
      if ((c === '+' || c === '-') && !/[\s=]/.test(src[i + 1] ?? ' ') && !(src[i + 1] === c)) return true;
      return false;
    };
    if (needComma()) push('op', ',', start);
    const mark = (k: Tok['k'], v: string, extra: Partial<Tok> = {}) => { push(k, v, start, { sp, ...extra }); };
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(src[i + 1] ?? ''))) {
      let j = i;
      while (/[0-9]/.test(src[j] ?? '')) j++;
      if (src[j] === '.' && !/[*/\\^']/.test(src[j + 1] ?? '') && !(src[j + 1] === '.' && src[j + 2] === '.')) { j++; while (/[0-9]/.test(src[j] ?? '')) j++; }
      if (/[eEdD]/.test(src[j] ?? '') && /[0-9+-]/.test(src[j + 1] ?? '') && (/[0-9]/.test(src[j + 1]) || /[0-9]/.test(src[j + 2] ?? ''))) { j += 2; while (/[0-9]/.test(src[j] ?? '')) j++; }
      const text = src.slice(i, j).replace(/[dD]/, 'e');
      let im = false;
      if (/[ij]/.test(src[j] ?? '') && !/[A-Za-z0-9_]/.test(src[j + 1] ?? '')) { im = true; j++; }
      i = j; mark('num', text, { n: parseFloat(text), im }); continue;
    }
    if (/[A-Za-z_]/.test(c)) {
      let j = i; while (/[A-Za-z0-9_]/.test(src[j] ?? '')) j++;
      const w = src.slice(i, j); i = j;
      const afterDot = p && p.k === 'op' && p.v === '.' && !sp;
      if (!afterDot && KW.has(w) && !(stack.length && w !== 'end')) { mark('kw', w); continue; }
      if (!afterDot && stack.length === 0 && CMDS.has(w) && atStmtStart()) {
        // command syntax: word followed by plain words, not an assignment or call
        let k = i; while (src[k] === ' ' || src[k] === '\t') k++;
        const nx = src[k] ?? '\n';
        const isCall = nx === '(' || nx === '=' || (nx === '.' && src[k + 1] !== undefined && false);
        if (!isCall) {
          let e = k; while (e < src.length && src[e] !== '\n' && src[e] !== ';' && src[e] !== '%' && src[e] !== '#') e++;
          const words = src.slice(k, e).split(/[\s,]+/).filter(Boolean);
          let print = true; i = e; if (src[i] === ';') { print = false; i++; } 
          mark('cmd', w, { words, sep: print ? '' : ';' }); continue;
        }
      }
      mark('id', w); continue;
    }
    if (c === '"' || (c === "'" && !(endsOperand(p) && !(inMat && sp)))) {
      const q = c; let j = i + 1, s = '';
      for (;;) {
        if (j >= src.length || src[j] === '\n') err('Unterminated character string constant.');
        if (src[j] === q) { if (src[j + 1] === q) { s += q; j += 2; continue; } break; }
        if (q === '"' && src[j] === '\\' && j + 1 < src.length) { const e = src[j + 1]; const map: Record<string, string> = { n: '\n', t: '\t', '\\': '\\', '"': '"', "'": "'", r: '\r', a: '\x07', '0': '\0' }; if (e in map) { s += map[e]; j += 2; continue; } }
        s += src[j]; j++;
      }
      i = j + 1; mark(q === '"' ? 'dq' : 'str', s); continue;
    }
    // operators
    const three = src.slice(i, i + 3), two = src.slice(i, i + 2);
    let op = '';
    if (['.^\'', '!=='].includes(three)) op = '';
    if (['==', '~=', '!=', '<=', '>=', '&&', '||', '.*', './', '.\\', '.^', ".'"].includes(two)) op = two;
    else if (stack.length === 0 && ['+=', '-=', '*=', '/=', '^='].includes(two) && src[i + 2] !== '=') op = two;
    else op = c;
    if (!/[-+*/\\^<>=&|~!:,;()\[\]{}@.']/.test(op[0])) err(`Parse error: invalid character '${c}'.`);
    i += op.length;
    if (op === '(' || op === '[' || op === '{') stack.push(op);
    else if (op === ')' || op === ']' || op === '}') { const o = stack.pop(); if (!o || '([{'.indexOf(o) !== ')]}'.indexOf(op)) err(`Parse error: unbalanced '${op}'.`); }
    if (op === '!=') op = '~=';
    if (op === '!') op = '~';
    if ((op === ';' || op === ',') && stack.length === 0) { mark('nl', op, { sep: op }); continue; }
    mark('op', op);
  }
  if (stack.length) err(`Parse error: unclosed '${stack[stack.length - 1]}'.`);
  push('nl', '\n', i, { sep: '\n' });
  push('eof', '', i);
  return toks;
}

const BLOCK_END = new Set(['end', 'endif', 'endfor', 'endwhile', 'endswitch', 'endfunction', 'end_try_catch', 'end_unwind_protect']);

export function parse(srcText: string): Stmt[] {
  const src = srcText.replace(/\r\n?/g, '\n');
  const toks = lex(src);
  let p = 0, indexDepth = 0;
  const peek = () => toks[p];
  const next = () => toks[p++];
  const fail = (m: string, t = peek()): never => { throw new ParseError(m, t.line, t.col); };
  const isOp = (v: string) => peek().k === 'op' && peek().v === v;
  const isKw = (v: string) => peek().k === 'kw' && peek().v === v;
  const eatOp = (v: string) => { if (!isOp(v)) fail(`Parse error: expected '${v}'${peek().k === 'eof' ? ' before the end of the script' : ` near '${peek().v === '\n' ? 'end of line' : peek().v}'`}.`); p++; };
  const skipNl = () => { while (peek().k === 'nl') p++; };

  function parseBlock(stops: string[]): Stmt[] {
    const out: Stmt[] = [];
    for (;;) {
      skipNl();
      const t = peek();
      if (t.k === 'eof') { if (stops.length) fail(`Parse error: missing 'end' (a block opened earlier is not closed).`, t); return out; }
      if (t.k === 'kw' && stops.includes(t.v)) return out;
      out.push(parseStmt());
    }
  }
  function endOfStmt(): boolean {
    const t = peek();
    if (t.k === 'nl') { p++; return t.sep !== ';'; }
    if (t.k === 'eof') return true;
    if (t.k === 'kw') return true; // e.g. "if x, y, end" handled by caller
    fail(`Parse error: unexpected '${t.v}'.`, t);
    return true;
  }
  function closeBlock(open: string) {
    const t = peek();
    if (t.k === 'kw' && BLOCK_END.has(t.v)) { p++; return; }
    fail(`Parse error: '${open}' needs a matching 'end'.`, t);
  }
  function parseStmt(): Stmt {
    const t = peek(), line = t.line;
    if (t.k === 'cmd') { p++; return { k: 'cmd', name: t.v, args: t.words ?? [], print: t.sep !== ';', line }; }
    if (t.k === 'kw') {
      switch (t.v) {
        case 'if': {
          p++; const arms: { cond: Expr; body: Stmt[] }[] = []; let els: Stmt[] | null = null;
          const cond = parseExpr(); arms.push({ cond, body: parseBlock(['elseif', 'else', 'end', 'endif']) });
          for (;;) {
            if (isKw('elseif')) { p++; const c = parseExpr(); arms.push({ cond: c, body: parseBlock(['elseif', 'else', 'end', 'endif']) }); }
            else if (isKw('else')) { p++; els = parseBlock(['end', 'endif']); }
            else break;
          }
          closeBlock('if'); return { k: 'if', arms, els, line };
        }
        case 'for': {
          p++; const paren = isOp('('); if (paren) p++;
          const nameTok = next(); if (nameTok.k !== 'id') fail('Parse error: a for loop needs a variable name.', nameTok);
          const v: LV = { name: nameTok.v, chain: [] };
          eatOp('='); const e = parseExpr(); if (paren) eatOp(')');
          const body = parseBlock(['end', 'endfor']); closeBlock('for'); return { k: 'for', v, e, body, line };
        }
        case 'while': { p++; const cond = parseExpr(); const body = parseBlock(['end', 'endwhile']); closeBlock('while'); return { k: 'while', cond, body, line }; }
        case 'do': { p++; const body = parseBlock(['until']); p++; const cond = parseExpr(); return { k: 'dowhile', cond, body, line }; }
        case 'switch': {
          p++; const e = parseExpr(); skipNl(); const cases: { vals: Expr; body: Stmt[] }[] = []; let def: Stmt[] | null = null;
          for (;;) {
            skipNl();
            if (isKw('case')) { p++; let vals: Expr; if (isOp('{')) { p++; const items: Expr[] = []; inMatrixLiteral = true; while (!isOp('}')) { if (isOp(',') || isOp(';')) { p++; continue; } items.push(parseExpr()); } p++; inMatrixLiteral = false; vals = { k: 'mat', rows: [items], cell: true }; } else vals = parseExpr(); cases.push({ vals, body: parseBlock(['case', 'otherwise', 'end', 'endswitch']) }); }
            else if (isKw('otherwise')) { p++; def = parseBlock(['case', 'otherwise', 'end', 'endswitch']); }
            else break;
          }
          closeBlock('switch'); return { k: 'switch', e, cases, def, line };
        }
        case 'try': {
          p++; if (peek().k === 'nl' && peek().sep === ',') p++;
          const body = parseBlock(['catch', 'end', 'end_try_catch']); let cv: string | null = null, cbody: Stmt[] = [];
          if (isKw('catch')) { p++; if (peek().k === 'id' && peek().line === t.line + 0 && toks[p + 1].k === 'nl' && toks[p].line === toks[p - 1].line) { cv = next().v; } else if (peek().k === 'id' && toks[p - 1].line === peek().line) { cv = next().v; } cbody = parseBlock(['end', 'end_try_catch']); }
          closeBlock('try'); return { k: 'try', body, cv, cbody, line };
        }
        case 'function': return { k: 'func', def: parseFunction() };
        case 'break': case 'continue': case 'return': p++; endOfStmt(); return { k: t.v as 'break', line };
        default: fail(`Parse error: unexpected '${t.v}'.`, t);
      }
    }
    // expression or assignment
    const e = parseExpr();
    const t2 = peek();
    if (t2.k === 'op' && (t2.v === '=' || ['+=', '-=', '*=', '/=', '^='].includes(t2.v))) {
      p++;
      const lhs = toLV(e, t2);
      const rhs = parseExpr();
      const print = endOfStmtPrint();
      return { k: 'assign', lhs, rhs, print, line, op: t2.v === '=' ? undefined : t2.v[0] };
    }
    const print = endOfStmtPrint();
    return { k: 'expr', e, print, line };
  }
  function endOfStmtPrint(): boolean {
    const t = peek();
    if (t.k === 'nl') { p++; return t.sep !== ';'; }
    if (t.k === 'eof') return true;
    if (t.k === 'kw') return true;
    return fail(`Parse error: unexpected '${t.v === '\n' ? 'end of line' : t.v}'.`, t);
  }
  function toLV(e: Expr, t: Tok): LV[] {
    if (e.k === 'tilde') return [null];
    if (e.k === 'mat') {
      if (e.rows.length !== 1) fail('Parse error: invalid assignment target.', t);
      return e.rows[0].map((x) => toLV1(x, t));
    }
    return [toLV1(e, t)];
  }
  function toLV1(e: Expr, t: Tok): LV {
    if (e.k === 'tilde') return null;
    const chain: NonNullable<LV>['chain'] = [];
    let cur: Expr = e;
    for (;;) {
      if (cur.k === 'id') { chain.reverse(); return { name: cur.name, chain }; }
      if (cur.k === 'idx') { chain.push({ t: 'idx', args: cur.args }); cur = cur.base; }
      else if (cur.k === 'field') { chain.push({ t: 'field', name: cur.name }); cur = cur.base; }
      else return fail('Parse error: the left side of = must be a variable or an indexed variable.', t);
    }
  }
  function parseFunction(): FuncDef {
    const t = next(); // 'function'
    let outs: string[] = [], name = '';
    // forms: function name, function name(args), function r = name(args), function [r1,r2] = name(args)
    if (isOp('[')) {
      p++; while (!isOp(']')) { const o = next(); if (o.k === 'id') outs.push(o.v); else if (!(o.k === 'op' && o.v === ',')) fail('Parse error in function output list.', o); }
      p++; eatOp('='); name = nextId();
    } else {
      const first = nextId();
      if (isOp('=')) { p++; outs = [first]; name = nextId(); } else name = first;
    }
    const params: string[] = [];
    if (isOp('(')) { p++; while (!isOp(')')) { const a = next(); if (a.k === 'id') params.push(a.v); else if (a.k === 'op' && a.v === '~') params.push('~'); else if (!(a.k === 'op' && a.v === ',')) fail('Parse error in function argument list.', a); } p++; }
    const body = parseBlock(['end', 'endfunction', 'function']);
    if (isKw('end') || isKw('endfunction')) p++;
    return { name, params, outs, body, line: t.line };
  }
  function nextId(): string { const t = next(); if (t.k !== 'id') fail('Parse error: expected a name.', t); return t.v; }

  // ----- expressions -----
  function parseExpr(): Expr { return parseOrOr(); }
  function parseOrOr(): Expr { let a = parseAndAnd(); while (isOp('||')) { p++; a = { k: 'oror', a, b: parseAndAnd() }; } return a; }
  function parseAndAnd(): Expr { let a = parseOr(); while (isOp('&&')) { p++; a = { k: 'andand', a, b: parseOr() }; } return a; }
  function parseOr(): Expr { let a = parseAnd(); while (isOp('|')) { const t = next(); a = { k: 'bin', op: '|', a, b: parseAnd(), line: t.line }; } return a; }
  function parseAnd(): Expr { let a = parseCmp(); while (isOp('&')) { const t = next(); a = { k: 'bin', op: '&', a, b: parseCmp(), line: t.line }; } return a; }
  function parseCmp(): Expr { let a = parseRange(); while (['==', '~=', '<', '<=', '>', '>='].some((o) => isOp(o))) { const t = next(); a = { k: 'bin', op: t.v, a, b: parseRange(), line: t.line }; } return a; }
  function parseRange(): Expr {
    // inside an index a lone ':' is the magic colon
    if (indexDepth > 0 && isOp(':') && (toks[p + 1].k === 'op' && (toks[p + 1].v === ',' || toks[p + 1].v === ')'))) { p++; return { k: 'colon' }; }
    const a = parseAdd();
    if (!isOp(':') || (indexDepth === 0 && false)) return a;
    // a:b or a:s:b; a ':' directly before ',' or ')' is not a range continuation
    p++;
    const b = parseAdd();
    if (isOp(':')) { p++; const c = parseAdd(); return { k: 'range', a, step: b, b: c }; }
    return { k: 'range', a, step: null, b };
  }
  function parseAdd(): Expr { let a = parseMul(); while (isOp('+') || isOp('-')) { const t = next(); a = { k: 'bin', op: t.v, a, b: parseMul(), line: t.line }; } return a; }
  function parseMul(): Expr { let a = parseUnary(); while (['*', '/', '\\', '.*', './', '.\\'].some((o) => isOp(o))) { const t = next(); a = { k: 'bin', op: t.v, a, b: parseUnary(), line: t.line }; } return a; }
  function parseUnary(): Expr {
    if (isOp('-') || isOp('+') || isOp('~')) { const t = next(); return { k: 'un', op: t.v, a: parseUnary() }; }
    return parsePower();
  }
  function parsePower(): Expr {
    let a = parsePostfix();
    while (isOp('^') || isOp('.^')) {
      const t = next();
      // the exponent may carry a unary sign and binds tighter than anything but another ^ chain on the left
      let b: Expr;
      if (isOp('-') || isOp('+') || isOp('~')) { const u = next(); b = { k: 'un', op: u.v, a: parsePowerOperand() }; } else b = parsePowerOperand();
      a = { k: 'bin', op: t.v, a, b, line: t.line };
    }
    return a;
  }
  function parsePowerOperand(): Expr { if (isOp('-') || isOp('+') || isOp('~')) { const u = next(); return { k: 'un', op: u.v, a: parsePowerOperand() }; } return parsePostfix(); }
  function parseArgs(close: string): Expr[] {
    const args: Expr[] = []; indexDepth++;
    if (isOp(close)) { p++; indexDepth--; return args; }
    for (;;) {
      if (isOp(':') && toks[p + 1].k === 'op' && (toks[p + 1].v === ',' || toks[p + 1].v === close)) { p++; args.push({ k: 'colon' }); }
      else args.push(parseExpr());
      if (isOp(',')) { p++; continue; }
      eatOp(close); break;
    }
    indexDepth--; return args;
  }
  function parsePostfix(): Expr {
    let a = parsePrimary();
    for (;;) {
      const t = peek();
      if (t.k !== 'op') break;
      if (t.v === '(' && !(t.sp && inMatrixLiteral)) { p++; a = { k: 'idx', base: a, args: parseArgs(')'), line: t.line }; }
      else if (t.v === "'" || t.v === ".'") { p++; a = { k: 'post', op: t.v, a }; }
      else if (t.v === '.' && toks[p + 1].k === 'id' && !t.sp) { p += 2; a = { k: 'field', base: a, name: toks[p - 1].v }; }
      else if (t.v === '.' && toks[p + 1].k === 'op' && toks[p + 1].v === '(') fail('Dynamic field names are not supported.', t);
      else if (t.v === '{') fail('Cell arrays {...} are not supported in this console (use matrices, or a struct).', t);
      else break;
    }
    return a;
  }
  let inMatrixLiteral = false;
  function parsePrimary(): Expr {
    const t = next();
    switch (t.k) {
      case 'num': return { k: 'num', re: t.im ? 0 : t.n!, im: t.im ? t.n! : 0 };
      case 'str': case 'dq': return { k: 'str', v: t.v };
      case 'id': return { k: 'id', name: t.v };
      case 'kw': if (t.v === 'end' && indexDepth > 0) return { k: 'end' }; return fail(`Parse error: unexpected '${t.v}'.`, t);
      case 'op':
        if (t.v === '(') { const sd = indexDepth, sm = inMatrixLiteral; indexDepth = 0; inMatrixLiteral = false; const e = parseExpr(); indexDepth = sd; inMatrixLiteral = sm; eatOp(')'); return e.k === 'idx' || e.k === 'id' ? { k: 'post', op: '()', a: e } : e; }
        if (t.v === '[') return parseMatrix();
        if (t.v === ':' && indexDepth > 0) return { k: 'colon' };
        if (t.v === '@') {
          if (isOp('(')) {
            p++; const params: string[] = [];
            while (!isOp(')')) { const a = next(); if (a.k === 'id') params.push(a.v); else if (a.k === 'op' && a.v === '~') params.push('~'); else if (!(a.k === 'op' && a.v === ',')) fail('Parse error in anonymous function parameters.', a); }
            p++;
            const sd = indexDepth, sm = inMatrixLiteral; indexDepth = 0; inMatrixLiteral = false;
            const bodyStart = p;
            const body = parseExpr();
            indexDepth = sd; inMatrixLiteral = sm;
            const text = '@(' + params.join(', ') + ') ' + src.slice(toks[bodyStart].pos, toks[p - 1].end).trim();
            return { k: 'anon', params, body, text };
          }
          const n = next(); if (n.k !== 'id') fail('Parse error: expected a function name after @.', n);
          return { k: 'fh', name: n.v };
        }
        return fail(`Parse error: unexpected '${t.v}'.`, t);
      case 'nl': return fail(`Parse error: unexpected end of line (the expression is incomplete).`, t);
      case 'eof': return fail('Parse error: the expression is incomplete.', t);
      default: return fail(`Parse error: unexpected '${t.v}'.`, t);
    }
  }
  function parseMatrix(): Expr {
    const rows: Expr[][] = [[]];
    const sd = indexDepth, sm = inMatrixLiteral; indexDepth = sd; inMatrixLiteral = true;
    for (;;) {
      if (isOp(']')) { p++; break; }
      if (isOp(';')) { p++; if (rows[rows.length - 1].length || true) rows.push([]); continue; }
      if (isOp(',')) { p++; continue; }
      if (isOp('~') && toks[p + 1].k === 'op' && (toks[p + 1].v === ',' || toks[p + 1].v === ']')) { p++; rows[rows.length - 1].push({ k: 'tilde' }); continue; }
      if (peek().k === 'eof' || peek().k === 'nl') fail('Parse error: unclosed [ ... ].');
      rows[rows.length - 1].push(parseExpr());
    }
    inMatrixLiteral = sm;
    return { k: 'mat', rows: rows.filter((r) => r.length) };
  }

  return parseBlock([]);
}
