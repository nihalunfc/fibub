// #T2017 ira-calculator ira-calculator
export const path = '/money/ira-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/ira-calculator/`); await page.waitForTimeout(500);
  const all = async () => (await page.textContent('.mc-out')).trim();
  const set = async (k, v) => { await page.fill(`.mc [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  let a = await all();
  check(a.includes('$628,512.58') && a.includes('$615,196.67') && a.includes('$13,315.92'), 'ira-calculator: Roth 628,512.58 vs traditional 615,196.67, Roth ahead by 13,315.92');
  await set('magi', '160000');
  check((await all()).includes('$4,000.00'), 'ira-calculator: single at 160,000 MAGI the Roth limit is cut to 4,000');
  await set('magi', '170000');
  check((await all()).includes('cannot put money into a Roth'), 'ira-calculator: above 168,000 no Roth room');
  await set('magi', '90000'); await set('age', '55'); await set('put', '9000');
  check((await all()).includes('$8,600.00'), 'ira-calculator: age 55 limit is 8,600 and 9,000 is capped');
  await set('age', '35'); await set('put', '7500'); await set('later', '12');
  check((await all()).includes('traditional comes out ahead'), 'ira-calculator: lower tax later favours traditional');
  await set('put', '');
  check((await all()).includes('Type how much') && !(await all()).includes('NaN'), 'ira-calculator: blank amount gives a message');
};
