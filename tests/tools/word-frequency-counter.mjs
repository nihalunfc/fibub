// #T1979 Word frequency counter
import { count, sortRows, toCsv, tokenize, DEFAULTS } from '../../src/lib/everyday/word-frequency-counter.ts';
export const path = '/documents/word-frequency-counter/';
const S = 'The cat sat on the mat. The dog sat on the log. A cat and a dog sat together, and the mat was warm.';
export default async ({ page, check, BASE }) => {
  const c = count(S);
  check(c.total === 24 && c.uniqueWords === 12, 'word-frequency-counter: sample has 24 words, 12 different');
  const top = sortRows(c.rows, 'count');
  check(top[0].phrase === 'the' && top[0].count === 5 && top[0].pct === 20.83, 'word-frequency-counter: "the" 5 of 24 = 20.83%');
  check(!count(S, { ...DEFAULTS, stop: true }).rows.some((r) => r.phrase === 'the') && sortRows(count(S, { ...DEFAULTS, stop: true }).rows, 'count')[0].phrase === 'sat', 'word-frequency-counter: common words off leaves "sat" on top');
  check(count(S, { ...DEFAULTS, n: 2, minCount: 2 }).rows.some((r) => r.phrase === 'sat on' && r.count === 2) && !count(S, { ...DEFAULTS, n: 2 }).rows.some((r) => r.phrase === 'mat the'), 'word-frequency-counter: "sat on" twice, no phrase across a full stop');
  check(count('Apple apple APPLE').rows[0].count === 3 && count('Apple apple', { ...DEFAULTS, matchCase: true }).rows.length === 2, 'word-frequency-counter: case switch');
  check(count('a 12 bb 12', { ...DEFAULTS, numbers: false }).rows.every((r) => r.phrase !== '12') && count('a bb ccc', { ...DEFAULTS, minLen: 3 }).rows.length === 1, 'word-frequency-counter: numbers and minimum length filters');
  check(count('').total === 0 && count('   ...  ').rows.length === 0 && tokenize("Don’t café 3D").join('|') === "don't|café|3d", 'word-frequency-counter: empty text safe; apostrophes and accents');
  check(toCsv([{ phrase: '=SUM(1)', count: 2, pct: 1 }]).split('\n')[1] === "1,'=SUM(1),2,1", 'word-frequency-counter: CSV defuses formulas');
  await page.goto(`${BASE}/documents/word-frequency-counter/`); await page.waitForTimeout(400);
  check((await page.textContent('.wfc .wfc-sum')).includes('24 words') && (await page.textContent('.wfc .wfc-tbl tbody tr')).includes('20.83%'), 'word-frequency-counter: page shows 24 words and 20.83%');
  await page.fill('.wfc .wfc-in', '');
  check((await page.textContent('.wfc .wfc-sum')).includes('0 words') && !(await page.textContent('.wfc')).includes('NaN'), 'word-frequency-counter: empty text, no NaN');
};
