// #T1617 Pantry tracker
export const path = '/everyday/pantry-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pantry-tracker/`); await page.waitForTimeout(400);
  const states = async () => page.$$eval('.pt .pt-rows tr', (r) => r.map((x) => x.dataset.state).join(','));
  // Sorted by date: chicken (3 days ago), milk (2 days left), pasta (200 days)
  check((await states()) === 'expired,soon,ok', 'pantry-tracker: examples sorted expired, soon, ok');
  check((await page.textContent('.pt .pt-say')).includes('3 items: 1 past the date, 1 to use within 7 days'), 'pantry-tracker: summary counts');
  check((await page.textContent('.pt .pt-rows tr:nth-child(2)')).includes('2 days left'), 'pantry-tracker: milk has 2 days left');
  await page.selectOption('.pt .pt-where', 'freezer');
  check((await page.locator('.pt .pt-rows tr').count()) === 1, 'pantry-tracker: freezer filter shows one item');
  await page.selectOption('.pt .pt-where', 'all');
  // Edge: item without a date, and blank-name items are ignored
  await page.click('.pt .pt-add');
  check((await states()) === 'expired,soon,ok', 'pantry-tracker: nameless row is ignored');
  await page.fill('.pt .pt-item:last-child [data-f="name"]', 'Rice');
  check((await states()) === 'expired,soon,ok,none' && (await page.textContent('.pt .pt-rows tr:last-child')).includes('no date'), 'pantry-tracker: dateless item listed last as no date');
  // Downloads
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pt .pt-csv')]);
  const fs = await import('node:fs'); const csv = fs.readFileSync(await dl.path(), 'utf8');
  check(csv.startsWith('Item,Where,Quantity') && csv.includes('Milk,fridge,1 litre,Use by,') && csv.split('\r\n').length === 6, 'pantry-tracker: CSV has header and 4 rows');
  const [ics] = await Promise.all([page.waitForEvent('download'), page.click('.pt .pt-ics')]);
  const t = fs.readFileSync(await ics.path(), 'utf8');
  check((t.match(/BEGIN:VEVENT/g) || []).length === 2 && t.includes('TRIGGER:-P1D'), 'pantry-tracker: .ics has Milk and Pasta (not expired or dateless), alarm 1 day');
  check(!(await page.isChecked('.pt .pt-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-pantry-v1'))) === null, 'pantry-tracker: nothing stored by default');
  await page.check('.pt .pt-remember');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-pantry-v1')).length)) === 4, 'pantry-tracker: ticking keeps 4 items');
  await page.click('.pt .pt-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-pantry-v1'))) === null, 'pantry-tracker: Clear removes saved list');
};
