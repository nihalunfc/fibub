// #T1564 Keyword density
import { tokenize, segments, countPhrases, checkTarget, toCsv, STOP_WORDS } from '../../src/lib/documents/keyword-density.ts';
export const path = '/documents/keyword-density/';
const S = 'Free online tools save time. A free online tool should be simple, and good free online tools work in your browser. Simple tools that run in your browser keep your text private.';
export default async ({ page, check, BASE }) => {
  const g = segments(S);
  check(tokenize(S).length === 32, 'keyword-density: 32 words in the sample');
  const one = countPhrases(g, 1, true, 2);
  check(one[0].phrase === 'free' && one[0].count === 3 && one[0].pct === 9.38, 'keyword-density: "free" 3 of 32 words = 9.38%');
  check(!one.some((r) => STOP_WORDS.has(r.phrase)), 'keyword-density: stop words left out');
  check(countPhrases(g, 1, false, 2).some((r) => r.phrase === 'in' && r.count === 2), 'keyword-density: stop-word switch off shows "in"');
  check(countPhrases(g, 2, true, 2).map((r) => r.phrase + r.count).join() === 'free online3,online tools2', 'keyword-density: two-word phrases');
  check(!countPhrases(g, 2, false, 1).some((r) => r.phrase === 'time a'), 'keyword-density: phrases never cross a full stop');
  check(checkTarget(g, 'Free Online Tools').count === 2 && checkTarget(g, 'xyz').level === 'none' && checkTarget(g, '  ').level === 'empty', 'keyword-density: target phrase counts, none and empty');
  const big = segments(Array(199).fill('word').join(' ') + ' alpha');
  check(checkTarget(big, 'alpha').pct === 0.5 && checkTarget(big, 'alpha').level === 'ok', 'keyword-density: 1 in 200 words = 0.5%');
  check(tokenize('').length === 0 && countPhrases([], 1).length === 0 && checkTarget([], 'a').pct === 0, 'keyword-density: empty text is safe');
  check(tokenize("Don’t stop-word 3D café").join('|') === "don't|stop-word|3d|café", 'keyword-density: apostrophes, hyphens, digits, accents');
  check(toCsv([{ n: 1, rows: [{ phrase: '=x', count: 2, pct: 1 }] }]).split('\n')[1] === "1,'=x,2,1", 'keyword-density: CSV defuses formulas');
  await page.goto(`${BASE}/documents/keyword-density/`); await page.waitForTimeout(400);
  check((await page.textContent('.kd .kd-sum')).includes('32 words') && (await page.textContent('.kd .kd-tbl tbody tr')).includes('9.38%'), 'keyword-density: sample shows 32 words and 9.38%');
  await page.fill('.kd .kd-in', ''); check((await page.textContent('.kd .kd-sum')).includes('0 words') && !(await page.textContent('.kd')).includes('NaN'), 'keyword-density: empty text gives a message, no NaN');
  await page.fill('.kd .kd-in', S); await page.fill('.kd .kd-target', 'free online');
  check((await page.textContent('.kd .kd-tgt')).includes('3 times') && (await page.textContent('.kd .kd-tgt')).includes('Over 3%'), 'keyword-density: target "free online" 3 times, over 3%');
  await page.selectOption('.kd .kd-n', '3'); await page.selectOption('.kd .kd-min', '2');
  check((await page.textContent('.kd .kd-tbl tbody tr')).includes('free online tools'), 'keyword-density: three-word phrase table');
};
