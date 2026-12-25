import { eq } from './_h.mjs';
import * as L from '../../src/lib/gaps/tally-counter.ts';

let l = [L.newCounter(1), L.newCounter(2)];
l = L.add(l, 0, 1); l = L.add(l, 0, 1); l = L.add(l, 1, 1);
eq(l.map((c) => c.count), [2, 1], 'adds');
l = L.setStep(l, 1, 5); l = L.add(l, 1, 1);
eq(l[1].count, 6, 'step 5');
l = L.add(l, 1, -1); eq(l[1].count, 1, 'minus uses the step');
eq(L.total(l), 3, 'total');
l = L.setStep(l, 0, 0.1); l = L.add(l, 0, 1); eq(l[0].count, 2.1, 'decimal step without drift');
eq(L.setStep(l, 0, -3)[0].step, 1, 'bad step falls back to 1');
eq(L.resetOne(l, 0)[0].count, 0, 'reset one');
eq(L.total(L.resetAll(l)), 0, 'reset all');
eq([L.keyToIndex('1', 3), L.keyToIndex('3', 3), L.keyToIndex('4', 3), L.keyToIndex('0', 3), L.keyToIndex('a', 3)], [0, 2, -1, -1, -1], 'keys');
const csv = L.toCsv([{ name: 'Cars, red', count: 4, step: 1 }, { name: '=SUM(A1)', count: 2, step: 1 }, { name: 'Say "hi"', count: 1, step: 1 }]);
eq(csv, 'Name,Count\n"Cars, red",4\n\'=SUM(A1),2\n"Say ""hi""",1\nTotal,7', 'csv quoting and formula guard');
