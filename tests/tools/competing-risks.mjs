// #T1767 Competing risks
export const path = '/science/competing-risks/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/competing-risks/`); await page.waitForSelector('.cr .cr-out:not([hidden]) .cr-at tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.cr ' + c);
  check((await t('.cr-at')).includes('72.5 %') && (await t('.cr-at')).includes('50.7 %'), 'competing-risks: Standard group relapse incidence 50.7 % by 12 and 72.5 % by 24 (as cmprsk)');
  check((await t('.cr-counts')).includes('Relapse') && (await t('.cr-counts')).includes('Standard'), 'competing-risks: counts table lists groups and event types');
  check((await t('.cr-gray')).includes('15.2') && (await t('.cr-graysay')).includes('Relapse'), "competing-risks: Gray's test chi-square 15.2 for relapse, significant");
  check((await t('.cr-cox')).includes('1.93') && (await t('.cr-cox')).includes('age'), 'competing-risks: cause-specific Cox hazard ratio 1.93 and the age covariate');
  check((await t('.cr-naive')).includes('%') && (await t('.cr-naivesay')).includes('too high'), 'competing-risks: naive 1 - KM comparison shown');
  check(await page.$eval('.cr .cr-fig', (c) => c.width > 0), 'competing-risks: cumulative incidence plot drawn');
  await page.selectOption('.cr .cr-plot', 'stack'); await page.waitForTimeout(400); check(await page.$eval('.cr .cr-fig', (c) => c.width > 0), 'competing-risks: stacked plot drawn');
  await page.selectOption('.cr .cr-g', ''); await page.waitForTimeout(700);
  check((await t('.cr-big')).length > 3 && await page.$eval('.cr .cr-grayw', (e) => e.hidden), 'competing-risks: no group column gives one curve and hides Gray’s test');
  await page.fill('.cr .cr-data', 'time,status\n1,0\n2,0\n3,0\n4,0\n5,0\n'); await page.waitForTimeout(900);
  check((await t('.cr-err')).includes('No row has an event'), 'competing-risks: all-censored data gives a friendly message');
  check(!/NaN/.test(await page.textContent('.cr')), 'competing-risks: no NaN on screen');
  await page.selectOption('.cr .cr-ex', ''); await page.selectOption('.cr .cr-ex', 'ex'); await page.waitForSelector('.cr .cr-out:not([hidden]) .cr-at tbody tr');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cr .cr-csv')]); const f = OUT + 'cr.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Relapse'), 'competing-risks: CSV download'); }
};
