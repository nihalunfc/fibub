// #T1891 Retention index
export const path = '/science/retention-index/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/retention-index/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.ri ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  { const tab = await t('.ri-tab'); check(tab.includes('1029.8') && tab.includes('1101.3') && tab.includes('940.8'), 'retention-index: the example gives van den Dool and Kratz indices 1029.8, 1101.3 and 940.8'); }
  check((await t('.ri-tab')).includes('limonene (+') || (await t('.ri-tab')).includes('limonene (-'), 'retention-index: the limonene peak matches the library');
  await page.selectOption('.ri .ri-mode', 'kovats'); await wait();
  { const tab = await t('.ri-tab'); check(tab.includes('1032.7') && tab.includes('1101.5'), 'retention-index: switching to Kovats gives 1032.7 and 1101.5'); }
  await page.fill('.ri .ri-bi', '1100'); await wait();
  check((await t('.ri-back')).includes('10.5'), 'retention-index: index 1100 is expected near 10.5 to 10.6 min');
  { const c = await t('.ri-convout'); check(c.includes('I(B) =') && c.includes('R²'), 'retention-index: the column conversion line is fitted'); }
  await page.fill('.ri .ri-ladder', 'hello'); await wait(); check((await t('.ri-err')).includes('could not find rows of numbers'), 'retention-index: text without numbers gives a friendly message');
  await page.fill('.ri .ri-ladder', 'C8, 5\nC9, 4'); await wait(); check((await t('.ri-err')).includes('must rise'), 'retention-index: falling alkane times are explained');
  await page.click('.ri .ri-ex'); await wait(1000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ri .ri-csv')]); const f = OUT + 'ri.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 6 && r[0].includes('index'), 'retention-index: CSV has 5 peaks and a header'); }
};
