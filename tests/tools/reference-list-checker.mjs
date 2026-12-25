// #T1252 Reference list checker
import { checkList } from '../../src/lib/reference-list-checker.ts';
export const path = '/documents/reference-list-checker/';
export default async ({ page, check, BASE }) => {
  const etal = (r) => checkList([r], 'mla').results[0].issues.some((i) => i.msg.includes('et al.'));
  check(!etal('Okafor, C., & Lee, H. (2021). Urban trees. *City Climate*, 8(2), 101–118.') && etal('Okafor, C., Lee, H., & Ito, Y. (2021). Urban trees.') && etal('Smith, John, Mary Jones, and Ann Lee. "Big Study." 2020.') && !etal('Smith, John, and Mary Jones. "Big Study." 2020.'), 'refs: MLA et al. counts authors, not name parts (two APA-style authors are not "three or more")');
  await page.goto(`${BASE}/documents/reference-list-checker/`); await page.waitForTimeout(500);
  const card = (i) => page.locator('.rl-card').nth(i).textContent();
  const sum = async () => (await page.textContent('.rl-sum'));
  check((await sum()).includes('3 references checked'), 'refs: sample gives 3 references');
  const c0 = await card(0);
  check(c0.includes('Use initials, not full first names') && c0.includes('https://doi.org/') && c0.includes('en dash'), 'refs: APA full names, doi: form and hyphen range flagged');
  check((await card(1)).includes('Out of alphabetical order'), 'refs: Brown after Smith flagged out of order');
  check((await card(2)).includes('round brackets'), 'refs: year without brackets flagged');
  await page.fill('.rl-in', 'Brown, K. A. (2019). Sleep and memory: A review. *Sleep Journal*, 4(1), 1–10. https://doi.org/10.1000/xyz');
  check((await page.textContent('.rl-card')).includes('Nothing found') && !(await sum()).includes('remember that book'), 'refs: a clean APA reference passes, italics markers seen');
  await page.fill('.rl-in', 'Smith, J. (2020). Plain title. Publisher.');
  check((await page.textContent('.rl-card')).includes('Nothing found') && (await sum()).includes('remember that book'), 'refs: no asterisks gives the italics reminder');
  await page.selectOption('.rl-style', 'mla');
  await page.fill('.rl-in', 'Smith, John, Mary Jones, Ann Lee, and Bo Chen. "Big Study". Journal, vol. 3, no. 1, 2020, 4-9.');
  const t = await page.textContent('.rl-card');
  check(t.includes('et al.') && t.includes('inside the closing quotation') && t.includes('pp.'), 'refs: MLA et al., quote punctuation and pp. flagged');
  await page.fill('.rl-in', '');
  check((await sum()).includes('Paste at least one') && !(await page.textContent('.rl')).includes('NaN'), 'refs: empty gives a friendly message');
};
