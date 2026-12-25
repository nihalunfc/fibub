// #T2031 Dynamo models
export const path = '/science/dynamo-models/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/dynamo-models/`);
  const t = (c) => page.textContent('.dyn ' + c);
  await page.waitForFunction(() => document.querySelector('.dyn .dy-stat')?.textContent === 'Ready' && document.querySelector('.dyn .dy-facts')?.textContent.includes('Saturated'), null, { timeout: 180000 });
  check((await t('.dy-big')).startsWith('Growing') && (await t('.dy-big')).includes('3.24'), 'dynamo: D = -600 thin shell grows with sigma 3.24');
  check((await t('.dy-facts')).includes('268.') && (await t('.dy-facts')).includes('equatorward'), 'dynamo: critical dynamo number 268 and equatorward migration');
  check(await page.$eval('.dyn .dy-f1', (c) => c.width > 100 && c.height > 50), 'dynamo: butterfly diagram is drawn');
  await page.selectOption('.dyn .dy-pre', 'a2');
  await page.waitForFunction(() => document.querySelector('.dyn .dy-stat')?.textContent === 'Ready' && document.querySelector('.dyn .dy-facts')?.textContent.includes('6.28'), null, { timeout: 180000 });
  check((await t('.dy-facts')).includes('6.28'), 'dynamo: alpha-squared slab threshold about 2 pi');
  await page.fill('.dyn .dy-D', '0'); await page.click('.dyn .dy-go');
  check((await t('.dy-err')).includes('other than 0'), 'dynamo: D = 0 gives a friendly message');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.dyn .dy-csv2')]);
  check(d.suggestedFilename().endsWith('.csv'), 'dynamo: profile CSV downloads');
};
