// #T1566 Guest list
import fs from 'node:fs';
export const path = '/documents/guest-list/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/guest-list/`); await page.waitForTimeout(300);
  await page.evaluate(() => localStorage.clear());
  const t = async (c) => ((await page.textContent(`.gl .${c}`)) || '').trim();
  check((await t('gl-big')).includes('Add your first guest') && !(await page.textContent('.gl')).includes('NaN'), 'guest-list: empty list gives a friendly start');
  await page.click('.gl .gl-sample'); await page.waitForTimeout(150);
  // Asha 1+1 yes, Ravi 1 yes -> 3 coming; Mei maybe 1+1 = 2; Ada no 1; Tom pending 1; invited 3+2+1+1 = 7... 2+1 = 3 coming, 2 maybe, 1 no, 1 pending = 7
  check((await t('gl-big')) === '3 coming', 'guest-list: example headcount 3 coming');
  const c = await t('gl-counts');
  check(c.includes('Maybe 2') && c.includes('Not replied 1') && c.includes('Not coming 1') && c.includes('Invited 7 in 4 households') && c.includes('Up to 5'), 'guest-list: counts by reply and households (' + c + ')');
  check((await t('gl-meals')).includes('Vegetarian curry 2') && (await t('gl-meals')).includes('Chicken 1'), 'guest-list: headcount by meal includes plus-ones');
  check((await t('gl-diets')) === 'Dietary needs: vegetarian 2', 'guest-list: dietary needs count coming guests only (maybe nut allergy not counted)');
  // Change Tom to coming with 2 plus-ones -> +3
  const sel = page.locator('.gl .gl-card').nth(4); await sel.locator('select').selectOption('yes'); await sel.locator('input').nth(2).fill('2');
  check((await t('gl-big')) === '6 coming', 'guest-list: reply and plus-ones update the headcount to 6');
  await sel.locator('input').nth(2).fill('-4');
  check((await t('gl-big')) === '4 coming' && !(await page.textContent('.gl')).includes('NaN'), 'guest-list: negative plus-ones treated as 0');
  // Nothing is stored until the box is ticked
  check(await page.evaluate(() => localStorage.getItem('fibub-guest-list-v1')) === null, 'guest-list: nothing stored by default');
  await page.check('.gl .gl-keepbox');
  check(await page.evaluate(() => (localStorage.getItem('fibub-guest-list-v1') || '').includes('Asha Patel')), 'guest-list: stored after the box is ticked');
  // CSV import with quoted comma and header names
  fs.writeFileSync('/tmp/gl-test.csv', 'Name,Family,Reply,Extras,Menu\n"Lee, Jo",Lee,Accepted,2,Fish\n');
  await page.setInputFiles('.gl .gl-pick', '/tmp/gl-test.csv'); await page.waitForTimeout(200);
  check((await t('gl-big')) === '7 coming' && (await page.locator('.gl .gl-card').count()) === 6 && (await page.locator('.gl .gl-card').nth(5).locator('input').first().inputValue()) === 'Lee, Jo', 'guest-list: CSV import with a quoted comma (3 more coming)');
  const dl = page.waitForEvent('download'); await page.click('.gl .gl-csv'); const d = await dl;
  const csv = fs.readFileSync(await d.path(), 'utf8');
  check(csv.includes('Household,Name,RSVP,Plus-ones,Meal,Dietary needs,Notes') && csv.includes('"Lee, Jo",Coming,2,Fish'), 'guest-list: CSV export has headers and quoted names');
  page.once('dialog', (x) => x.accept());
  await page.click('.gl .gl-clear'); await page.waitForTimeout(100);
  check((await t('gl-big')).includes('Add your first guest') && await page.evaluate(() => localStorage.getItem('fibub-guest-list-v1')) === null && !(await page.isChecked('.gl .gl-keepbox')), 'guest-list: Clear empties the list and the saved copy');
};
