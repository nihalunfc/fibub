// #T2038 Character tables
export const path = '/science/character-tables/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/character-tables/`);
  const t = (c) => page.textContent('.cht ' + c);
  await page.waitForFunction(() => document.querySelector('.cht .ct-big')?.textContent.includes('order 6'), null, { timeout: 60000 });
  check((await t('.ct-vbig')).includes('2A₁ + 2E'), 'character-tables: ammonia is 2A1 + 2E (' + (await t('.ct-vbig')) + ')');
  await page.selectOption('.cht .ct-mol', 'ch4'); await page.waitForTimeout(500);
  check((await t('.ct-vbig')).includes('A₁ + E + 2T₂'), 'character-tables: methane is A1 + E + 2T2 (' + (await t('.ct-vbig')) + ')');
  await page.fill('.cht .ct-red', '3, 0, -1, -1, 1'); await page.waitForTimeout(200);
  check((await t('.ct-redout')).includes('T₂'), 'character-tables: reduce gives T2 (' + (await t('.ct-redout')) + ')');
  await page.fill('.cht .ct-typed', 'D9x'); await page.waitForTimeout(300);
  check((await t('.ct-err')).includes('not a point group'), 'character-tables: a wrong name gives a friendly message');
  await page.fill('.cht .ct-typed', 'D4d'); await page.waitForTimeout(500);
  check((await t('.ct-big')).includes('order 16'), 'character-tables: typed D4d works');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cht .ct-csv')]); const f = OUT + 'ct.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('D4d,'), 'character-tables: CSV downloads');
};
