// #T1449 data-cleaner
import { eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/data-cleaner.ts';

const T = [['name', 'city', 'joined', 'score'], ['  Asha  Rao ', 'delhi', '31/01/2026', '10'], ['Ben', 'TORONTO', '02/03/2026', 'NA'], ['', '', '', ''], ['  Asha  Rao ', 'delhi', '31/01/2026', '10'], ['Cy', '', '5 Mar 2026', '20']];
let r = L.applyStep(T, { type: 'trim', collapse: true });
eq(r.table[1][0], 'Asha Rao', 'trim and collapse spaces');
eq(r.notes[0], 'Trim spaces: 2 cells changed.', 'trim count');
r = L.applyStep(r.table, { type: 'blank' });
eq([r.table.length, r.notes[0]], [5, 'Remove blank rows: 1 row removed.'], 'blank row removed');
r = L.applyStep(r.table, { type: 'dedupe' });
eq(r.table.length, 4, 'duplicate row removed');
r = L.applyStep(r.table, { type: 'dedupe', cols: ['city'] });
eq(r.table.map((x) => x[1]), ['city', 'delhi', 'TORONTO', ''], 'dedupe by city keeps first');
r = L.applyStep(L.run(T, [{ type: 'trim' }, { type: 'blank' }, { type: 'dedupe' }]).table, { type: 'case', cols: ['city'], mode: 'title' });
eq(r.table.map((x) => x[1]), ['city', 'Delhi', 'Toronto', ''], 'title case');
eq(L.toIso('31/01/2026', 'dmy'), '2026-01-31', 'dmy');
eq(L.toIso('01/31/2026', 'mdy'), '2026-01-31', 'mdy');
eq(L.toIso('31/02/2026', 'dmy'), null, 'impossible date');
eq(L.toIso('5 Mar 2026', 'dmy'), '2026-03-05', 'day month-name year');
eq(L.toIso('March 5, 2026', 'dmy'), '2026-03-05', 'month-name day, year');
eq(L.toIso('7/8/26', 'mdy'), '2026-07-08', 'two-digit year');
eq(L.detectOrder(['31/01/2026', '02/03/2026']), 'dmy', 'detect day first');
eq(L.detectOrder(['01/31/2026', '02/03/2026']), 'mdy', 'detect month first');
eq(L.detectOrder(['02/03/2026']), 'unknown', 'ambiguous');
r = L.applyStep(T, { type: 'dates', cols: ['joined'], mode: 'auto' });
eq(r.table.map((x) => x[2]), ['joined', '2026-01-31', '2026-03-02', '', '2026-01-31', '2026-03-05'], 'auto dates, day first from 31/01');
// missing values
const M = [['a', 'b'], ['1', 'x'], ['NA', ''], ['5', 'x'], ['', 'y']];
eq(L.applyStep(M, { type: 'missing', cols: ['a'], mode: 'mean' }).table.map((x) => x[0]), ['a', '1', '3', '5', '3'], 'fill with the mean (1 and 5 average 3)');
eq(L.applyStep(M, { type: 'missing', cols: ['b'], mode: 'common' }).table.map((x) => x[1]), ['b', 'x', 'x', 'x', 'y'], 'fill with most common');
eq(L.applyStep(M, { type: 'missing', cols: ['a'], mode: 'previous' }).table.map((x) => x[0]), ['a', '1', '1', '5', '5'], 'fill with the value above');
eq(L.applyStep(M, { type: 'missing', mode: 'drop' }).table.length, 3, 'drop rows with any gap');
eq(L.applyStep(M, { type: 'missing', mode: 'flag' }).table[2], ['NA', '', 'a; b'], 'flag rows');
// split, transpose, columns
eq(L.applyStep([['n'], ['a b'], ['c']], { type: 'split', cols: ['n'], sep: ' ' }).table, [['n_1', 'n_2'], ['a', 'b'], ['c', '']], 'split on space');
eq(L.applyStep([['a', 'b'], ['1', '2']], { type: 'transpose' }).table, [['a', '1'], ['b', '2']], 'transpose');
eq(L.applyStep([['a', 'b'], ['1', '2']], { type: 'move', cols: ['a'], mode: 'right' }).table, [['b', 'a'], ['2', '1']], 'move right');
eq(L.applyStep([['a', 'b'], ['1', '2']], { type: 'delete', cols: ['a'] }).table, [['b'], ['2']], 'delete column');
eq(L.applyStep([['a', 'b'], ['1', '2']], { type: 'rename', cols: ['b'], value: 'z' }).table[0], ['a', 'z'], 'rename');
eq(L.toText([['a', 'b;c'], ['1', 'say "hi"']], ';'), 'a;"b;c"\n1;"say ""hi"""\n', 'semicolon output with quotes');
eq(L.withHeader([['x', 'x', ''], ['1', '2', '3']], true)[0], ['x', 'x (2)', 'Column 3'], 'unique header names');
