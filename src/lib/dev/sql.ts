// SQL tokenizer, formatter and minifier written for fibub. No dependencies, no eval.
export type Tok = { t: 'ws' | 'lc' | 'bc' | 'str' | 'qid' | 'num' | 'word' | 'op' | 'punct' | 'var'; v: string };

const OPS = ['<=>', '->>', '<>', '<=', '>=', '!=', '||', '::', '->', '<<', '>>', ':=', '=='];

export function tokenize(sql: string): Tok[] {
  const out: Tok[] = []; let i = 0; const n = sql.length;
  const push = (t: Tok['t'], v: string) => out.push({ t, v });
  while (i < n) {
    const c = sql[i], d = sql[i + 1] || '';
    if (/\s/.test(c)) { let j = i; while (j < n && /\s/.test(sql[j])) j++; push('ws', sql.slice(i, j)); i = j; continue; }
    if (c === '-' && d === '-') { let j = i; while (j < n && sql[j] !== '\n') j++; push('lc', sql.slice(i, j)); i = j; continue; }
    if (c === '/' && d === '*') { let j = sql.indexOf('*/', i + 2); j = j < 0 ? n : j + 2; push('bc', sql.slice(i, j)); i = j; continue; }
    if (c === "'" || c === '"' || c === '`') {
      let j = i + 1;
      while (j < n) { if (sql[j] === c) { if (sql[j + 1] === c) { j += 2; continue; } break; } if (sql[j] === '\\' && c === "'") j++; j++; }
      j = Math.min(n, j + 1); push(c === "'" ? 'str' : 'qid', sql.slice(i, j)); i = j; continue;
    }
    if (c === '[') { const j = sql.indexOf(']', i); if (j > 0 && !/[\[\]\n]/.test(sql.slice(i + 1, j))) { push('qid', sql.slice(i, j + 1)); i = j + 1; continue; } }
    if (c === '$' && d === '$') { const j = sql.indexOf('$$', i + 2); const e = j < 0 ? n : j + 2; push('str', sql.slice(i, e)); i = e; continue; }
    if (/[0-9]/.test(c) || (c === '.' && /[0-9]/.test(d))) { const m = /^(0x[0-9a-fA-F]+|\d*\.?\d+(e[+-]?\d+)?|\d+\.)/i.exec(sql.slice(i))!; push('num', m[0]); i += m[0].length; continue; }
    if (/[A-Za-z_\u0080-￿]/.test(c)) { let j = i; while (j < n && /[A-Za-z0-9_$\u0080-￿]/.test(sql[j])) j++; push('word', sql.slice(i, j)); i = j; continue; }
    if ((c === '@' || c === ':' || c === '$' || c === '#') && /[A-Za-z0-9_@]/.test(d) && !(c === ':' && d === ':')) { let j = i + 1; while (j < n && /[A-Za-z0-9_@]/.test(sql[j])) j++; push('var', sql.slice(i, j)); i = j; continue; }
    if (c === '?') { push('var', c); i++; continue; }
    const op = OPS.find((o) => sql.startsWith(o, i));
    if (op) { push('op', op); i += op.length; continue; }
    if ('(),;.'.includes(c)) { push('punct', c); i++; continue; }
    push('op', c); i++;
  }
  return out;
}

const KW = new Set(('select from where and or not in is null like ilike between exists case when then else end as on using join inner left right full outer cross natural group by order having limit offset fetch first next rows row only union all intersect except distinct insert into values update set delete create alter drop table view index unique primary key foreign references default constraint check if with recursive over partition asc desc nulls returning truncate begin commit rollback transaction explain analyze top temp temporary database schema add column rename to cascade restrict replace merge matched grant revoke true false interval cast collate escape any some window filter lateral values engine auto_increment autoincrement identity').split(' '));
const FUNCS = new Set('count sum avg min max coalesce nullif ifnull isnull cast convert concat substring substr trim ltrim rtrim upper lower length len round floor ceil ceiling abs now date year month day extract date_trunc row_number rank dense_rank lag lead first_value last_value ntile string_agg group_concat array_agg json_extract json_agg to_char to_date greatest least left right replace instr position char varchar decimal numeric int integer float double timestamp datetime in exists values'.split(' ')); // names that may be followed by "(" without a space (in/exists/values are spaced by rule below)

const TYPES = new Set('int integer bigint smallint tinyint varchar char text boolean bool date timestamp datetime decimal numeric float double real serial bigserial blob uuid json jsonb bit money'.split(' '));
export type SqlOpts = { keywords: 'upper' | 'lower' | 'keep'; comma: 'after' | 'before'; indent: number | 'tab'; blankBetween?: boolean };

const isKw = (v: string) => KW.has(v.toLowerCase());
// Multi-word clause starters. Value = the text shown.
const CLAUSES: [string[], string][] = [
  [['select'], 'SELECT'], [['from'], 'FROM'], [['where'], 'WHERE'], [['group', 'by'], 'GROUP BY'], [['order', 'by'], 'ORDER BY'], [['having'], 'HAVING'],
  [['limit'], 'LIMIT'], [['offset'], 'OFFSET'], [['fetch'], 'FETCH'], [['union', 'all'], 'UNION ALL'], [['union'], 'UNION'], [['intersect'], 'INTERSECT'], [['except'], 'EXCEPT'],
  [['insert', 'into'], 'INSERT INTO'], [['insert'], 'INSERT'], [['values'], 'VALUES'], [['update'], 'UPDATE'], [['set'], 'SET'], [['delete', 'from'], 'DELETE FROM'], [['returning'], 'RETURNING'],
  [['with', 'recursive'], 'WITH RECURSIVE'], [['with'], 'WITH'], [['create', 'table'], 'CREATE TABLE'], [['create', 'or', 'replace', 'view'], 'CREATE OR REPLACE VIEW'], [['create', 'view'], 'CREATE VIEW'], [['alter', 'table'], 'ALTER TABLE'], [['drop', 'table'], 'DROP TABLE'], [['create', 'unique', 'index'], 'CREATE UNIQUE INDEX'], [['create', 'index'], 'CREATE INDEX'],
  [['natural', 'join'], 'NATURAL JOIN'], [['cross', 'join'], 'CROSS JOIN'], [['inner', 'join'], 'INNER JOIN'],
  [['left', 'outer', 'join'], 'LEFT OUTER JOIN'], [['right', 'outer', 'join'], 'RIGHT OUTER JOIN'], [['full', 'outer', 'join'], 'FULL OUTER JOIN'],
  [['left', 'join'], 'LEFT JOIN'], [['right', 'join'], 'RIGHT JOIN'], [['full', 'join'], 'FULL JOIN'], [['join'], 'JOIN'],
  [['when', 'matched'], 'WHEN MATCHED'], [['when', 'not', 'matched'], 'WHEN NOT MATCHED'], [['merge', 'into'], 'MERGE INTO'], [['using'], 'USING'],
];
const LIST_CLAUSES = new Set(['SELECT', 'GROUP BY', 'ORDER BY', 'SET', 'RETURNING']);
const BODY_ON_NEW_LINE = new Set(['SELECT', 'GROUP BY', 'ORDER BY', 'SET', 'RETURNING', 'WHERE', 'HAVING']);

export function formatSql(sql: string, o: SqlOpts): string {
  const all = tokenize(sql);
  const toks = all.filter((t) => t.t !== 'ws');
  const ind = o.indent === 'tab' ? '\t' : ' '.repeat(o.indent);
  const kw = (v: string) => (o.keywords === 'upper' ? v.toUpperCase() : o.keywords === 'lower' ? v.toLowerCase() : v);
  let lines: string[] = []; let cur = ''; let level = 0;
  const flush = () => { if (cur.trim()) lines.push(cur.replace(/\s+$/, '')); cur = ''; };
  const startLine = (lv: number) => { flush(); cur = ind.repeat(Math.max(0, lv)); };
  const lineIsEmpty = () => cur.trim() === '';
  type Frame = { kind: 'sub' | 'inline' | 'list'; base: number; clause: string; between: boolean; prevLevel: number };
  const stack: Frame[] = [];
  let clause = ''; let clauseLevel = 0; let between = false; let caseDepth = 0;
  let prev: Tok | null = null; let stmtFirst = '';
  const inlineDepth = () => stack.filter((f) => f.kind === 'inline').length;
  const space = () => { if (cur.length && !/[\s(]$/.test(cur) && !/\.$/.test(cur)) cur += ' '; };
  const add = (s: string, spaced = true) => { if (spaced) space(); cur += s; };
  const blank = () => { flush(); if (lines.length && lines[lines.length - 1] !== '') lines.push(''); };

  for (let k = 0; k < toks.length; k++) {
    const tk = toks[k], v = tk.v;
    const base = stack.length ? stack[stack.length - 1].base : 0;
    const top = stack[stack.length - 1];
    const inInline = top && top.kind === 'inline';
    if (tk.t === 'lc') { cur += (lineIsEmpty() ? '' : ' ') + v; flush(); cur = ind.repeat(level); prev = tk; continue; }
    if (tk.t === 'bc') { add(v); prev = tk; continue; }
    if (tk.t === 'word') {
      const lw = v.toLowerCase();
      if (!inInline) {
        // multi-word clause?
        let hit: [string[], string] | null = null;
        for (const c of CLAUSES) { if (c[0].every((w, j) => toks[k + j] && toks[k + j].t === 'word' && toks[k + j].v.toLowerCase() === w)) { hit = c; break; } }
        const isStarter = hit && !(hit[1] === 'SET' && stack.length && top.kind !== 'sub' && false) && !(clause === 'ALTER TABLE' && hit[1] === 'SET');
        const afterCreateTable = false;
        if (hit && isStarter && !(hit[1] === 'VALUES' && prev && prev.t === 'punct' && prev.v === '(')) {
          // keep "ON ... SET" and "IN (select" fine; LEFT/RIGHT as functions are followed by "("
          const nextTk = toks[k + hit[0].length];
          const fnLike = (lw === 'left' || lw === 'right') && nextTk && nextTk.v === '(';
          if (!fnLike) {
            const text = kw(hit[1]); k += hit[0].length - 1;
            const up = hit[1];
            if (up === 'UNION' || up === 'UNION ALL' || up === 'INTERSECT' || up === 'EXCEPT') { level = base; startLine(level); cur += text; flush(); cur = ''; level = base; startLine(level); clause = ''; prev = tk; between = false; continue; }
            if (up.includes('JOIN') || up === 'USING') { level = base; startLine(level); cur += text; clause = 'JOIN'; clauseLevel = base; prev = tk; continue; }
            if (up === 'WHEN MATCHED' || up === 'WHEN NOT MATCHED') { level = base; startLine(level); cur += text; clause = up; prev = tk; continue; }
            if (up === 'VALUES' || up === 'SET' || up === 'RETURNING') { /* body below */ }
            level = base; startLine(level); cur += text; clause = up; clauseLevel = base;
            if (BODY_ON_NEW_LINE.has(up)) { level = base + 1; startLine(level); }
            if (up === 'VALUES') { level = base + 1; startLine(level); }
            if (up === 'INSERT INTO' || up === 'CREATE TABLE' || up === 'ALTER TABLE' || up === 'UPDATE' || up === 'DELETE FROM' || up === 'FROM') { level = base + (up === 'FROM' ? 0 : 0); }
            if (stack.length === 0 && !stmtFirst) stmtFirst = up;
            prev = tk; between = false; continue;
          }
        }
        if (lw === 'on' && clause === 'JOIN') { startLine(base + 1); cur += kw(v); level = base + 1; prev = tk; continue; }
        if ((lw === 'and' || lw === 'or') && !between && caseDepth === 0 && (clause === 'WHERE' || clause === 'HAVING' || clause === 'JOIN' || clause === 'WHEN MATCHED' || clause === 'WHEN NOT MATCHED')) { startLine(base + 1); cur += kw(v); prev = tk; continue; }
        if (lw === 'between') between = true; else if (lw === 'and' && between) between = false;
      }
      if (lw === 'case') caseDepth++;
      if (lw === 'end' && caseDepth) caseDepth--;
      // function name directly followed by "(" gets no space
      const nxt = toks[k + 1];
      const isFn = nxt && nxt.v === '(' && !isKw(v) || (nxt && nxt.v === '(' && FUNCS.has(lw) && !['in', 'exists', 'values', 'as', 'on', 'using', 'and', 'or', 'not', 'from', 'where', 'select', 'join', 'when', 'then', 'else', 'over', 'filter', 'table', 'left', 'right', 'into'].includes(lw)) || (nxt && nxt.v === '(' && ['left', 'right'].includes(lw) && clause !== 'JOIN');
      const text = isKw(v) || (isFn && FUNCS.has(lw)) || ((clause === 'CREATE TABLE' || clause === 'ALTER TABLE') && TYPES.has(lw)) ? kw(v) : v;
      if (prev && prev.v === '.') { cur += text; } else add(text);
      (tk as any).noSpaceAfter = !!isFn; prev = tk; continue;
    }
    if (tk.t === 'punct') {
      if (v === '(') {
        const nx = toks[k + 1];
        const sub = nx && nx.t === 'word' && ['select', 'with', 'values'].includes(nx.v.toLowerCase()) && !(nx.v.toLowerCase() === 'values');
        const noSp = prev && (prev as any).noSpaceAfter && !(['INSERT INTO', 'MERGE INTO'].includes(clause) && stack.length === 0 && prev.t === 'word' && !FUNCS.has(prev.v.toLowerCase()));
        const isCreateList = stack.length === 0 && (clause === 'CREATE TABLE') ;
        if (sub) { if (!noSp) space(); cur += '('; stack.push({ kind: 'sub', base: level + 1, clause, between, prevLevel: level }); level = level + 1; startLine(level); clause = ''; }
        else if (isCreateList) { space(); cur += '('; stack.push({ kind: 'list', base: level + 1, clause, between, prevLevel: level }); level = level + 1; startLine(level); }
        else { if (!noSp && prev && !(prev.t === 'punct' && prev.v === '(')) space(); cur += '('; stack.push({ kind: 'inline', base, clause, between, prevLevel: level }); }
        prev = tk; continue;
      }
      if (v === ')') {
        const f = stack.pop();
        if (f && (f.kind === 'sub' || f.kind === 'list')) { level = f.prevLevel; startLine(level); cur += ')'; clause = f.clause === 'CREATE TABLE' ? '' : f.clause; clauseLevel = level; }
        else { cur = cur.replace(/\s+$/, '') + ')'; if (f) { clause = f.clause; between = f.between; } }
        prev = tk; continue;
      }
      if (v === ',') {
        cur = cur.replace(/\s+$/, '');
        if (inInline || caseDepth) { cur += ', '; }
        else if (top && top.kind === 'list' || LIST_CLAUSES.has(clause) || clause === 'VALUES') {
          const lv = top && top.kind === 'list' ? top.base : level;
          if (o.comma === 'after') { cur += ','; startLine(lv); } else { startLine(lv); cur += ', '; }
        } else { cur += ', '; }
        prev = tk; if (cur.endsWith(', ') === false) (tk as any).x = 1; continue;
      }
      if (v === ';') { cur = cur.replace(/\s+$/, '') + ';'; flush(); stack.length = 0; clause = ''; level = 0; caseDepth = 0; between = false; stmtFirst = ''; prev = tk; if (k < toks.length - 1) { if (o.blankBetween !== false) lines.push(''); } continue; }
      if (v === '.') { cur = cur.replace(/\s+$/, '') + '.'; prev = tk; continue; }
    }
    // numbers, strings, quoted ids, variables, operators
    if (tk.t === 'op') {
      const unary = (v === '-' || v === '+') && (!prev || prev.t === 'op' || (prev.t === 'punct' && prev.v !== ')' && prev.v !== '.') || (prev.t === 'word' && isKw(prev.v) && !['end', 'null', 'true', 'false'].includes(prev.v.toLowerCase())));
      if (v === '::') { cur = cur.replace(/\s+$/, '') + '::'; prev = tk; continue; }
      if (unary) { space(); cur += v; (tk as any).unary = true; prev = tk; continue; }
      if (v === '*' && prev && (prev.v === '(' || prev.v === ',' || prev.v === '.' || (prev.t === 'word' && prev.v.toLowerCase() === 'select') || prev.v.toLowerCase() === 'distinct') ) { if (prev.v === '.') cur += '*'; else add('*'); prev = tk; continue; }
      add(v); prev = tk; continue;
    }
    // literal-ish
    if (prev && (prev.v === '::' || prev.v === '.') ) cur += v;
    else if (prev && (prev as any).unary) cur += v;
    else add(v);
    prev = tk;
  }
  flush();
  while (lines.length && lines[lines.length - 1] === '') lines.pop();
  return lines.join('\n');
}

export function minifySql(sql: string): string {
  const toks = tokenize(sql).filter((t) => t.t !== 'ws' && t.t !== 'lc' && t.t !== 'bc');
  let out = ''; let prev: Tok | null = null;
  const wordy = (t: Tok) => t.t === 'word' || t.t === 'num' || t.t === 'str' || t.t === 'qid' || t.t === 'var';
  for (const t of toks) {
    if (prev && ((wordy(prev) && wordy(t)) || (prev.t === 'op' && t.t === 'op' && /[-+<>=!|*\/]/.test(prev.v + t.v) && (prev.v + t.v).length <= 2 && !OPS.includes(prev.v + t.v) && (prev.v === '-' && t.v === '-' || prev.v === '/' && t.v === '*'))) ) out += ' ';
    else if (prev && wordy(prev) && t.t === 'op' && t.v === '-' ) out += '';
    out += t.v; prev = t;
  }
  return out;
}
