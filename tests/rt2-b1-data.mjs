// Checks for reshape-data, join-tables and missing-data maths (src/lib/sci). Run: node tests/rt2-b1-data.mjs
import fs from 'node:fs';
import { wideToLong, longToWide, transpose } from '../src/lib/sci/reshape-data.ts';
import { joinTables } from '../src/lib/sci/join-tables.ts';
import { littleMcar, impute, makeMissing, report, chiSqP } from '../src/lib/sci/missing-data.ts';
let bad = 0; const ok = (c, m) => { if (!c) { bad++; console.log('FAIL', m); } else console.log('ok  ', m); };
const eq = (a, b) => JSON.stringify(a) === JSON.stringify(b);

// Reshape: pandas melt / tidyr pivot_longer on a 3x3 table
const wide = [['id', 'x', 'y', 'z'], ['a', '1', '4', '7'], ['b', '2', '5', '8'], ['c', '3', '6', '9']];
const L = wideToLong(wide, { idCols: [0], valueCols: [1, 2, 3], namesTo: ['name'], valuesTo: 'value' });
ok(L.length === 10 && eq(L.slice(1, 4), [['a', 'x', '1'], ['a', 'y', '4'], ['a', 'z', '7']]), 'wide to long: tidyr order, 9 rows');
const Lc = wideToLong(wide, { idCols: [0], valueCols: [1, 2, 3], namesTo: ['name'], valuesTo: 'value', order: 'column' });
ok(eq(Lc.slice(1, 7), [['a', 'x', '1'], ['b', 'x', '2'], ['c', 'x', '3'], ['a', 'y', '4'], ['b', 'y', '5'], ['c', 'y', '6']]), 'wide to long: melt order matches pandas');
const sp = wideToLong([['id', 'wt_2020', 'wt_2021'], ['a', '5', '']], { idCols: [0], valueCols: [1, 2], namesTo: ['var', 'year'], valuesTo: 'v', sep: '_', dropBlank: true });
ok(eq(sp, [['id', 'var', 'year', 'v'], ['a', 'wt', '2020', '5']]), 'wide to long: split names, drop blanks');
const long = [['id', 'k', 'v'], ['a', 'x', '1'], ['a', 'y', '2'], ['b', 'x', '3'], ['b', 'y', '4'], ['b', 'y', '6']];
const W = longToWide(long, { idCols: [0], namesFrom: [1], valuesFrom: 2, agg: 'mean', fill: '' });
ok(eq(W.table, [['id', 'x', 'y'], ['a', '1', '2'], ['b', '3', '5']]) && W.duplicates === 1, 'long to wide: mean of duplicate = 5 (pandas pivot_table)');
const W2 = longToWide(long.slice(0, 4), { idCols: [0], namesFrom: [1], valuesFrom: 2, agg: 'sum', fill: 'NA' });
const W3 = longToWide([['id', 'k', 'v'], ['a', 'x', '1'], ['b', 'y', '2']], { idCols: [0], namesFrom: [1], valuesFrom: 2, agg: 'first', fill: 'NA' });
ok(eq(W3.table, [['id', 'x', 'y'], ['a', '1', 'NA'], ['b', 'NA', '2']]) && W2.table.length === 3, 'long to wide: missing cells filled');
ok(eq(transpose([['a', 'b', 'c'], ['1', '2', '3']]), [['a', '1'], ['b', '2'], ['c', '3']]), 'transpose 2x3');
ok(eq(wideToLong([['id']], { idCols: [0], valueCols: [], namesTo: ['n'], valuesTo: 'v' }), [['id', 'n', 'v']]), 'wide to long: empty table gives only header');

// Join
const A = [['id', 'name'], ['1', 'Ann'], ['2', 'Bo'], ['3', 'Cy'], ['3', 'Cy2'], ['', 'Blank']];
const B = [['id', 'score'], ['1', '10'], ['3', '30'], ['3', '31'], ['4', '40']];
const J = (type, extra = {}) => joinTables(A, B, { type, leftKeys: [0], rightKeys: [0], trim: true, ignoreCase: true, numeric: true, ...extra });
const rows = (t) => t.table.length - 1;
ok(rows(J('inner')) === 5 && rows(J('left')) === 7 && rows(J('right')) === 6 && rows(J('full')) === 8, 'join row counts inner 5, left 7, right 6, full 8 (dplyr)');
ok(rows(J('anti')) === 2 && rows(J('semi')) === 3 && J('anti').table[0].length === 2, 'anti 2 rows (Bo, Blank), semi 3 rows, left columns only');
const r = J('full').report;
ok(r.unmatchedLeft[0].key === '2' && r.unmatchedRight[0].key === '4' && r.manyToMany.length === 1 && r.manyToMany[0].includes('2 x 2 = 4') && r.blankLeft === 1, 'report: unmatched 2 and 4, many-to-many for key 3, one blank key');
ok(eq(J('full').table.at(-1), ['4', '', '40']), 'full join fills key from the right table');
const k = joinTables([['k', 'v'], [' 007 ', 'a'], ['X', 'b']], [['k', 'v'], ['7', 'p'], ['x', 'q']], { type: 'left', leftKeys: [0], rightKeys: [0], trim: true, ignoreCase: true, numeric: true });
ok(eq(k.table, [['k', 'v.x', 'v.y'], [' 007 ', 'a', 'p'], ['X', 'b', 'q']]), 'trim, ignore case, numeric keys; clashing names get .x and .y');
const k2 = joinTables([['k', 'v'], ['X', 'b']], [['k', 'w'], ['x', 'q']], { type: 'inner', leftKeys: [0], rightKeys: [0], trim: false, ignoreCase: false, numeric: false });
ok(rows(k2) === 0, 'case matters when ignore case is off');

// Missing data: Little's MCAR against the numpy re-implementation (/tmp/mcar.json is made by the python script in the report)
const ref = JSON.parse(fs.readFileSync(new URL('./fixtures/rt2-b1-mcar.json', import.meta.url), 'utf8'));
const X = ref.X.map((r) => r.map((v) => (v === null ? NaN : v)));
const m = littleMcar(X);
ok(!m.error && Math.abs(m.chi2 - ref.chi) < 1e-4 && m.df === ref.df && Math.abs(m.p - ref.p) < 1e-5, `Little MCAR chi2 ${m.chi2?.toFixed(4)} df ${m.df} p ${m.p?.toFixed(4)} = numpy ${ref.chi.toFixed(4)}, ${ref.df}, ${ref.p.toFixed(4)}`);
ok(Math.abs(chiSqP(3.841458820694124, 1) - 0.05) < 1e-9 && Math.abs(chiSqP(18.307038053275146, 10) - 0.05) < 1e-9, 'chi-square p-values at the 5% critical values');
ok(!!littleMcar([[1, 2], [2, 3], [3, 4]]).error, 'MCAR with no missing values gives a message');

const isM = makeMissing(['NA', '-999', '.']);
const head = ['g', 'x', 'y'];
const body = [['a', '1', '5'], ['a', 'NA', '6'], ['b', '3', '-999'], ['b', '5', '8'], ['a', '.', '7']];
const rp = report(head, body, isM);
ok(rp.missingCells === 3 && rp.complete === 2 && rp.cols[1].missing === 2 && rp.cols[1].numeric, 'report: 3 missing cells, 2 complete rows');
const get = (method, extra = {}) => impute(head, body, isM, { method, cols: [1], ...extra });
ok(get('mean').table[2][1] === '3' && get('mean').table[2][3] === '1' && get('mean').table[1][3] === '0', 'mean imputation: mean of 1,3,5 = 3, flag column = 1');
ok(get('median').table[2][1] === '3', 'median imputation');
ok(get('locf').table[2][1] === '1' && get('nocb').table[2][1] === '3', 'carry forward and backward');
ok(eq(impute(head, [['a', '1', '1'], ['a', 'NA', '1'], ['a', 'NA', '1'], ['a', '4', '1']], isM, { method: 'linear', cols: [1] }).table.map((r) => r[1]), ['x', '1', '2', '3', '4']), 'linear interpolation 1,_,_,4 -> 2,3');
ok(get('group', { group: 0 }).table[2][1] === '1' && get('group', { group: 0 }).table[5][1] === '1', 'group mean: group a mean of 1 = 1');
const kn = impute(['u', 'v'], [['1', '10'], ['2', '20'], ['3', 'NA'], ['9', '90'], ['10', '100']], isM, { method: 'knn', cols: [1], k: 2 });
ok(kn.table[3][1] === '15', 'k-nearest neighbours k=2 for u=3: neighbours 2 and 1 -> (20+10)/2 = 15');
ok(impute(['a'], [['NA'], ['NA']], isM, { method: 'mean', cols: [0] }).left === 2, 'column with no values is left alone');
console.log(bad ? `${bad} FAILED` : 'ALL PASS'); process.exit(bad ? 1 : 0);
