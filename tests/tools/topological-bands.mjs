// #T1356 Topological bands
export const path = '/science/topological-bands/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/topological-bands/`, { timeout: 180000 }); await page.waitForSelector('.tb .tb-out:not([hidden])', { timeout: 60000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.tb ' + c);
  check((await t('.tb-inv')).includes('Chern number') && (await t('.tb-inv')).includes('1'), 'topological-bands: default Haldane example shows Chern number 1');
  check((await t('.tb-facts')).includes('Direct gap'), 'topological-bands: gap shown');
  await page.selectOption('.tb .tb-pre', '0'); await page.waitForTimeout(600);
  check((await t('.tb-inv')).includes('Zak') && /3\.14|pi/.test(await t('.tb-inv')), 'topological-bands: SSH chain Zak phase is pi');
  await page.selectOption('.tb .tb-pre', '6'); await page.waitForTimeout(900);
  check(/Z2invariant1/.test((await t(".tb-inv")).replace(/\s/g, "")) , 'topological-bands: Kane-Mele Z2 = 1');
  await page.selectOption('.tb .tb-pre', '4'); await page.waitForTimeout(500);
  await page.fill('.tb .tb-parin input[data-name=M]', '1'); await page.waitForTimeout(800);
  check((await t('.tb-inv')).replace(/\s/g, '').includes('Chernnumber0'), 'topological-bands: Haldane M = 1 is trivial (C = 0)');
  await page.fill('.tb .tb-orb', 'A 0 0 e'); await page.waitForTimeout(700);
  check((await t('.tb-err')).length > 5, 'topological-bands: bad input gives a friendly message');
  await page.selectOption('.tb .tb-pre', '4'); await page.waitForTimeout(500);
  await page.click('.tb .tb-erun'); await page.waitForSelector('.tb .tb-f4:not([hidden])', { timeout: 60000 });
  check((await t('.tb-ehelp')).includes('ribbon'), 'topological-bands: ribbon edge states computed');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tb .tb-csv')]); const f = OUT + 'tb.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('x,'), 'topological-bands: CSV download'); }
};
