// #3293 data check notebook: the step engine (filter, new column, group) and the reproducible log.
// The three notebooks below audit Prakoso et al. (2026), E3S Web of Conf. 696: 01010 (CC BY 4.0), for
// src/blog/discoveries/bibliometric-summary-growth-rate-base-year.md.
import { readTable, run, applyStep, sha256, toMarkdown, stepsJson, readSteps, describe } from '../../src/lib/sci/data-check-notebook.ts';

export default async (check, h) => {
  // ---- the engine ----
  {
    const t = readTable('city,sales\nA,3\nB,NA\nC,5');
    const o = applyStep(t, { type: 'filter', column: 'sales', op: 'notempty', value: '' });
    check('notebook: a missing cell is dropped by notempty, and NA counts as missing', o.table.rows.length === 2 && o.text === 'Kept 2 of 3 rows.');
    const g = applyStep(t, { type: 'group', by: 'city', aggs: [{ fn: 'count', column: '' }] });
    check('notebook: group by a column with one row each gives one group per value', g.table.rows.length === 3 && g.table.head.join() === 'city,count');
    let msg = '';
    try { applyStep(t, { type: 'newcol', name: 'x', formula: 'sales + missing_column' }); } catch (e) { msg = e.message; }
    check('notebook: a formula naming a column that is not there stops with a message', msg.includes('missing_column') && msg.includes('not a column'));
    check('notebook: a step describes itself in words', describe({ type: 'filter', column: 'sales', op: '>=', value: '4' }) === 'Keep rows where sales is at least 4');
  }

  // ---- Notebook 1: the paper's screening funnel. The "before" column is the previous row's count (a scaffold). ----
  {
    const FUNNEL = 'stage,before,records\nRetrieved from Scopus,531,531\nPublished 2004 to 2024,531,473\nArticles in English,473,210\nKept after screening titles and abstracts,210,145';
    const steps = [
      { type: 'newcol', name: 'removed', formula: 'before - records' },
      { type: 'newcol', name: 'dropped_pct', formula: 'round(1000*(before - records)/before)/10' },
      { type: 'filter', column: 'records', op: '>=', value: '145' },
    ];
    const r = run(readTable(FUNNEL), steps);
    check('notebook: the 2026 review’s funnel is monotone, 4 of 4 rows survive', r.outs.every((o) => !o.error) && r.final.rows.length === 4);
    const removed = r.final.rows.map((x) => x[3]).join(',');
    check('notebook: records removed at each stage are 0, 58, 263 and 65', removed === '0,58,263,65');
    check('notebook: the share dropped at each stage is 0, 10.9, 55.6 and 31 per cent', r.final.rows.map((x) => x[4]).join(',') === '0,10.9,55.6,31');
  }

  // ---- Notebook 2: which series gives the published 15.31 % annual growth to 26 documents in 2024? ----
  {
    const grid = ['first_year,first_count'].concat(
      Array.from({ length: 20 }, (_, i) => 2004 + i).flatMap((y) => [1, 2, 3, 4, 5, 6].map((c) => `${y},${c}`)),
    ).join('\n');
    const steps = [
      { type: 'newcol', name: 'years', formula: '2024 - first_year' },
      { type: 'newcol', name: 'growth_pct', formula: 'round(10000*((26/first_count)^(1/(2024 - first_year)) - 1))/100' },
      { type: 'filter', column: 'growth_pct', op: '=', value: '15.31' },
    ];
    const t = readTable(grid);
    check('notebook: the growth grid reads as 120 rows and 2 columns', t.rows.length === 120 && t.head.join() === 'first_year,first_count');
    const r = run(t, steps);
    check('notebook: exactly one of the 120 series gives the published 15.31 per cent', r.final.rows.length === 1);
    check('notebook: and it is two documents in 2006, eighteen years before 2024', r.final.rows[0].join('|') === '2006|2|18|15.31');
    // Closed forms, so the check documents the arithmetic rather than a printed decimal.
    h.rel('notebook: (26/2)^(1/18) - 1 is the 15.31 % rate', (26 / 2) ** (1 / 18) - 1, 0.1531, 1e-3);
    h.rel('notebook: one document in 2004 would have grown at 17.69 % a year', 26 ** (1 / 20) - 1, 0.1769, 1e-3);
    h.rel('notebook: two documents in 2004 would have grown at 13.68 % a year', 13 ** (1 / 20) - 1, 0.1368, 1e-3);
  }

  // ---- Notebook 3: the total citations behind 17.86 per document across 145 documents ----
  {
    const cand = ['total_citations'].concat(Array.from({ length: 41 }, (_, i) => String(2570 + i))).join('\n');
    const steps = [
      { type: 'newcol', name: 'per_document', formula: 'round(100*total_citations/145)/100' },
      { type: 'filter', column: 'per_document', op: '=', value: '17.86' },
    ];
    const r = run(readTable(cand), steps);
    check('notebook: only 2589 and 2590 citations give 17.86 per document over 145', r.final.rows.map((x) => x[0]).join(',') === '2589,2590');
    h.near('notebook: 2589/145 rounds to 17.86', Math.round((100 * 2589) / 145) / 100, 17.86, 1e-12);
    h.near('notebook: 2590/145 rounds to 17.86', Math.round((100 * 2590) / 145) / 100, 17.86, 1e-12);
  }

  // ---- the reproducible log ----
  {
    const text = 'a,b\n1,2\n3,4';
    const hash = await sha256(text), again = await sha256(text);
    check('notebook: the input fingerprint is 64 hex characters and the same text gives the same one', /^[0-9a-f]{64}$/.test(hash) && hash === again);
    check('notebook: a different table gives a different fingerprint', (await sha256(text + '\n5,6')) !== hash);
    const steps = [{ type: 'newcol', name: 'c', formula: 'a + b' }];
    const r = run(readTable(text), steps);
    const md = toMarkdown('Test run', readTable(text), hash, steps, r.outs, '2026-12-08');
    check('notebook: the log carries the fingerprint, the date and each step in words', md.includes(hash) && md.includes('2026-12-08') && md.includes('New column c = a + b'));
    const back = readSteps(stepsJson('Test run', steps));
    check('notebook: saved steps load back unchanged', back.title === 'Test run' && JSON.stringify(back.steps) === JSON.stringify(steps));
  }
};
