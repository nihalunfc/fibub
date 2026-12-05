// Pure builder for the Excel and Google Sheets formula helper. No DOM.
export type Field = { k: string; label: string; hint: string; def: string; kind?: 'text' | 'select' | 'op'; options?: [string, string][] };
export type Arg = { name: string; shown: string; meaning: string };
export type Built = { formula: string; older?: string; sheets: string; args: Arg[]; plain: string; problems: string[] };
export type FnDef = { id: string; label: string; blurb: string; fields: Field[]; build: (v: Record<string, string>) => Omit<Built, 'sheets' | 'problems'> };

const REF = /^\$?[A-Za-z]{1,3}\$?\d+$/;
const OPS = ['>=', '<=', '<>', '>', '<', '='];
const q = (s: string) => '"' + s.replace(/"/g, '""') + '"';
const rng = (s: string) => s.trim().replace(/\s+/g, '').toUpperCase();

// Turn what a person typed into a formula value: number, cell, "text" or ">"&cell.
export function val(s: string): string {
  s = s.trim();
  if (s === '') return '""';
  if (/^-?\d+(\.\d+)?$/.test(s) || REF.test(s) || /^(TRUE|FALSE)$/i.test(s)) return REF.test(s) ? s.toUpperCase() : s;
  if (s.startsWith('"') && s.endsWith('"') && s.length >= 2) return s;
  return q(s);
}
// Criteria for SUMIFS and COUNTIFS: also understands >100 and >=B1.
export function crit(s: string): string {
  s = s.trim();
  const op = OPS.find((o) => s.startsWith(o));
  if (op) {
    const rest = s.slice(op.length).trim();
    if (REF.test(rest)) return `${q(op)}&${rest.toUpperCase()}`;
    return q(op + rest);
  }
  return val(s);
}
const cmpOps: [string, string][] = [['=', 'is equal to'], ['<>', 'is not equal to'], ['>', 'is greater than'], ['>=', 'is at least'], ['<', 'is less than'], ['<=', 'is at most']];
const test = (cell: string, op: string, v: string) => `${cell.trim().toUpperCase() || 'A2'}${op}${val(v)}`;
const opWord = (op: string) => cmpOps.find((o) => o[0] === op)?.[1] ?? op;

const text = (k: string, label: string, hint: string, def: string): Field => ({ k, label, hint, def });
const sel = (k: string, label: string, hint: string, def: string, options: [string, string][]): Field => ({ k, label, hint, def, kind: 'select', options });
const opField = (k: string, label: string, def = '>'): Field => ({ k, label, hint: 'How to compare.', def, kind: 'op', options: cmpOps });

function pairs(v: Record<string, string>, n: number, ranges: string, crits: string, a: Arg[]): string[] {
  const out: string[] = [];
  for (let i = 1; i <= n; i++) {
    const r = v[`r${i}`]?.trim(), c = v[`c${i}`]?.trim();
    if (!r && !c) continue;
    out.push(rng(r || ''), crit(c || ''));
    a.push({ name: `${ranges} ${i}`, shown: rng(r || ''), meaning: 'The cells to look at.' }, { name: `${crits} ${i}`, shown: crit(c || ''), meaning: 'What a cell in that range must match for its row to count.' });
  }
  return out;
}

export const FNS: FnDef[] = [
  { id: 'vlookup', label: 'VLOOKUP', blurb: 'Find a value in the first column of a table and return something from the same row.',
    fields: [text('look', 'Look up this value', 'A cell such as A2, or a number or word.', 'A2'), text('table', 'In this table', 'The whole table; its first column is searched.', '$F$2:$H$100'),
      text('col', 'Return column number', '1 is the first column of the table, 2 the second.', '3'), sel('exact', 'Match type', 'Exact is right for names and codes.', 'FALSE', [['FALSE', 'Exact match'], ['TRUE', 'Closest smaller value (sorted table)']])],
    build: (v) => { const t = rng(v.table); const f = `=VLOOKUP(${val(v.look)},${t},${Math.trunc(Number(v.col)) || 1},${v.exact})`; return { formula: f, plain: `Finds ${v.look.trim() || 'the value'} in the first column of ${t} and returns the value from column ${Math.trunc(Number(v.col)) || 1} of that row.`, args: [
      { name: 'lookup_value', shown: val(v.look), meaning: 'What to search for.' }, { name: 'table_array', shown: t, meaning: 'The table. The search happens only in its first column.' },
      { name: 'col_index_num', shown: String(Math.trunc(Number(v.col)) || 1), meaning: 'Which column of the table to return, counting from 1.' }, { name: 'range_lookup', shown: v.exact, meaning: v.exact === 'FALSE' ? 'FALSE means exact match only.' : 'TRUE means the closest value that is not larger; the first column must be sorted small to large.' }] }; } },
  { id: 'xlookup', label: 'XLOOKUP', blurb: 'Find a value in one column or row and return the matching item from another. Replaces VLOOKUP.',
    fields: [text('look', 'Look up this value', 'A cell such as A2, or a number or word.', 'A2'), text('arr', 'Search in', 'The one column or row to search.', '$F$2:$F$100'), text('ret', 'Return from', 'The column or row to give back; same size as the search range.', '$H$2:$H$100'),
      text('nf', 'If not found, show (optional)', 'Leave blank to get #N/A.', 'Not found'), sel('mode', 'Match', 'Exact is right for names and codes.', '0', [['0', 'Exact match'], ['-1', 'Exact, or the next smaller'], ['1', 'Exact, or the next larger']])],
    build: (v) => { const a = rng(v.arr), r = rng(v.ret), l = val(v.look), nf = v.nf.trim() ? val(v.nf) : ''; const m = v.mode;
      const f = `=XLOOKUP(${l},${a},${r}${nf || m !== '0' ? ',' + nf : ''}${m !== '0' ? ',' + m : ''})`;
      const older = m === '0' ? `=${nf ? 'IFERROR(' : ''}INDEX(${r},MATCH(${l},${a},0))${nf ? ',' + nf + ')' : ''}` : undefined;
      return { formula: f, older, plain: `Finds ${v.look.trim() || 'the value'} in ${a} and returns the item in the same position of ${r}.`, args: [
        { name: 'lookup_value', shown: l, meaning: 'What to search for.' }, { name: 'lookup_array', shown: a, meaning: 'Where to search.' }, { name: 'return_array', shown: r, meaning: 'Where to take the answer from.' },
        ...(nf ? [{ name: 'if_not_found', shown: nf, meaning: 'Shown instead of #N/A when nothing matches.' }] : []), { name: 'match_mode', shown: m, meaning: m === '0' ? '0 means exact match.' : m === '-1' ? '-1 means exact, or the next smaller item.' : '1 means exact, or the next larger item.' }] }; } },
  { id: 'indexmatch', label: 'INDEX and MATCH', blurb: 'Look up a value in any column, even one to the left of the answer. Works in every Excel version and in Sheets.',
    fields: [text('ret', 'Return from', 'The column holding the answer.', '$H$2:$H$100'), text('look', 'Look up this value', 'A cell such as A2, or a number or word.', 'A2'), text('arr', 'Search in', 'The column to search; same size as the return column.', '$F$2:$F$100'),
      sel('exact', 'Match type', 'Exact is right for names and codes.', '0', [['0', 'Exact match'], ['1', 'Closest smaller (sorted small to large)'], ['-1', 'Closest larger (sorted large to small)']])],
    build: (v) => { const r = rng(v.ret), a = rng(v.arr), l = val(v.look); return { formula: `=INDEX(${r},MATCH(${l},${a},${v.exact}))`, plain: `MATCH finds the position of ${v.look.trim() || 'the value'} in ${a}; INDEX returns the item at that position in ${r}.`, args: [
      { name: 'INDEX array', shown: r, meaning: 'The column to take the answer from.' }, { name: 'MATCH lookup_value', shown: l, meaning: 'What to search for.' }, { name: 'MATCH lookup_array', shown: a, meaning: 'Where to search.' }, { name: 'MATCH match_type', shown: v.exact, meaning: v.exact === '0' ? '0 means exact match.' : v.exact === '1' ? '1 finds the largest value not above the lookup; the list must be sorted small to large.' : '-1 finds the smallest value not below the lookup; the list must be sorted large to small.' }] }; } },
  { id: 'sumifs', label: 'SUMIFS', blurb: 'Add up numbers in rows that meet one or more conditions.',
    fields: [text('sum', 'Add up these numbers', 'The column to add.', '$D$2:$D$500'), text('r1', 'Condition 1: look in', 'A column to test.', '$B$2:$B$500'), text('c1', 'Condition 1: must be', 'A word, a number, a cell, or >100 style.', 'North'), text('r2', 'Condition 2: look in (optional)', 'Leave blank for none.', '$C$2:$C$500'), text('c2', 'Condition 2: must be', 'For example >=100 or a cell like F1.', '>=100'), text('r3', 'Condition 3: look in (optional)', 'Leave blank for none.', ''), text('c3', 'Condition 3: must be', '', '')],
    build: (v) => { const a: Arg[] = [{ name: 'sum_range', shown: rng(v.sum), meaning: 'The numbers to add up.' }]; const p = pairs(v, 3, 'criteria_range', 'criterion', a); return { formula: `=SUMIFS(${[rng(v.sum), ...p].join(',')})`, plain: `Adds up ${rng(v.sum)} for rows where every condition is true.`, args: a }; } },
  { id: 'countifs', label: 'COUNTIFS', blurb: 'Count rows that meet one or more conditions.',
    fields: [text('r1', 'Condition 1: look in', 'A column to test.', '$B$2:$B$500'), text('c1', 'Condition 1: must be', 'A word, a number, a cell, or >100 style.', 'North'), text('r2', 'Condition 2: look in (optional)', 'Leave blank for none.', '$C$2:$C$500'), text('c2', 'Condition 2: must be', 'For example >=100.', '>=100'), text('r3', 'Condition 3: look in (optional)', 'Leave blank for none.', ''), text('c3', 'Condition 3: must be', '', '')],
    build: (v) => { const a: Arg[] = []; const p = pairs(v, 3, 'criteria_range', 'criterion', a); return { formula: `=COUNTIFS(${p.join(',')})`, plain: 'Counts the rows where every condition is true.', args: a }; } },
  { id: 'if', label: 'IF', blurb: 'Show one thing when a test is true and another when it is not.',
    fields: [text('cell', 'Test this cell', 'A cell such as B2.', 'B2'), opField('op', 'Test', '>='), text('cmp', 'Compared with', 'A number, word or cell.', '50'), text('yes', 'If true, show', 'A word, number or cell.', 'Pass'), text('no', 'If false, show', 'A word, number or cell.', 'Fail')],
    build: (v) => { const t = test(v.cell, v.op, v.cmp); return { formula: `=IF(${t},${val(v.yes)},${val(v.no)})`, plain: `If ${v.cell.trim().toUpperCase() || 'the cell'} ${opWord(v.op)} ${v.cmp.trim() || 'the value'}, shows ${v.yes.trim() || 'nothing'}; otherwise ${v.no.trim() || 'nothing'}.`, args: [
      { name: 'logical_test', shown: t, meaning: 'A test that is either true or false.' }, { name: 'value_if_true', shown: val(v.yes), meaning: 'Shown when the test is true.' }, { name: 'value_if_false', shown: val(v.no), meaning: 'Shown when the test is false.' }] }; } },
  { id: 'ifs', label: 'IFS (several tests)', blurb: 'Check several tests in order and show the result of the first that is true, with a fallback.',
    fields: [text('cell', 'Test this cell', 'A cell such as B2.', 'B2'), opField('op1', 'Test 1', '>='), text('cmp1', 'Compared with', '', '80'), text('res1', 'Then show', '', 'A'), opField('op2', 'Test 2', '>='), text('cmp2', 'Compared with', '', '60'), text('res2', 'Then show', '', 'B'), opField('op3', 'Test 3 (optional)', '>='), text('cmp3', 'Compared with', 'Leave blank to skip test 3.', ''), text('res3', 'Then show', '', ''), text('else', 'If none are true, show', '', 'C')],
    build: (v) => { const parts: [string, string][] = []; for (const i of [1, 2, 3]) if (v[`cmp${i}`].trim()) parts.push([test(v.cell, v[`op${i}`], v[`cmp${i}`]), val(v[`res${i}`])]); const el = val(v.else);
      let nested = el; for (let i = parts.length - 1; i >= 0; i--) nested = `IF(${parts[i][0]},${parts[i][1]},${nested})`;
      return { formula: `=IFS(${parts.map((p) => p.join(',')).join(',')}${parts.length ? ',' : ''}TRUE,${el})`, older: parts.length ? '=' + nested : undefined, plain: 'Goes down the tests in order and shows the result of the first one that is true; TRUE at the end is the catch-all.', args: [...parts.flatMap((p, i) => [{ name: `test ${i + 1}`, shown: p[0], meaning: 'Checked in this order.' }, { name: `result ${i + 1}`, shown: p[1], meaning: 'Shown if this test is the first true one.' }]), { name: 'TRUE, fallback', shown: `TRUE,${el}`, meaning: 'TRUE is always true, so this is shown if no test above was.' }] }; } },
];

export const defaults = (fn: FnDef) => Object.fromEntries(fn.fields.map((f) => [f.k, f.def]));

export function build(id: string, v: Record<string, string>, sep = ','): Built {
  const fn = FNS.find((f) => f.id === id)!;
  const problems: string[] = [];
  for (const f of fn.fields) {
    if (f.kind === 'select' || f.kind === 'op') continue;
    const empty = !(v[f.k] ?? '').trim();
    if (empty && /^(look|table|col|arr|ret|sum|cell|cmp|cmp1|cmp2|yes|no|res1|res2|else)$/.test(f.k) && !/optional/.test(f.label)) problems.push(`Fill in "${f.label}".`);
  }
  if (id === 'vlookup' && v.col && !(Number(v.col) >= 1)) problems.push('Return column number must be 1 or more.');
  if ((id === 'sumifs' || id === 'countifs') && !(v.r1 ?? '').trim()) problems.push('Give at least one condition.');
  const b = fn.build(v);
  const sepFix = (s?: string) => (s && sep === ';' ? s.replace(/("(?:[^"]|"")*")|,/g, (m, str) => (str ? str : ';')) : s);
  return { ...b, formula: sepFix(b.formula)!, older: sepFix(b.older), sheets: sepFix(b.formula)!, problems };
}
