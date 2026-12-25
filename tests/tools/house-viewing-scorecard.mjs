// #T2372 house-viewing-scorecard
export const path = '/money/house-viewing-scorecard/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.hvs .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.hvs ${s}`)).trim(), all = () => page.textContent('.hvs .ft-report');
  check((await t('.ft-big')).startsWith('Example: 12 Oak Road leads with 74%'), 'viewing: leader named ' + (await t('.ft-big')));
  for (const [k] of [['location'], ['condition'], ['layout'], ['light'], ['kitchen'], ['storage'], ['outside'], ['cost']]) await page.selectOption(`.hvs [data-k="w-${k}"]`, k === 'location' ? '3' : '0');
  check((await t('.ft-big')) === 'Example: Flat 9, Mill Court leads with 100%', 'viewing: only location counts, 5 of 5');
  await page.selectOption('.hvs [data-k="w-location"]', '0'); check((await t('.ft-big')).startsWith('Score at least one'), 'viewing: nothing matters gives a message');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-viewing-scorecard-v1'));
  check((await kept()) === null, 'viewing: nothing kept until the box is ticked');
  await page.check('.hvs .ft-keep'); check((await kept()) !== null, 'viewing: kept when ticked');
  await page.click('.hvs .ft-clear'); check((await kept()) === null, 'viewing: Clear removes it');
  check(!(await page.textContent('.hvs .ft-out')).includes('NaN'), 'house-viewing-scorecard: no NaN');
};
