// #T2010 Tight binding
export const path = '/science/tight-binding/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/tight-binding/`, { timeout: 180000 }); await page.waitForTimeout(2000);
  const t = (c) => page.textContent('.tbc ' + c), wait = () => page.waitForTimeout(900);
  check((await t('.tb-big')).startsWith('Metal or semimetal') && (await t('.tb-sum')).includes('3 neighbours per site') && (await t('.tb-facts')).includes('Bandwidth6'), 'tight-binding: graphene is a semimetal, 3 neighbours, bandwidth 6');
  check((await t('.tb-kfacts')).includes('cone speed ≈ 0.866'), 'tight-binding: Dirac cone speed 3ta/2 = 0.866 at K');
  await page.selectOption('.tbc .tb-ex', '2'); await wait();
  check((await t('.tb-big')).startsWith('Insulator with a gap of about 1') , 'tight-binding: SSH chain gap 1');
  await page.click('.tbc .tb-top'); await wait();
  check((await t('.tb-tbig')).includes('3.14') , 'tight-binding: SSH Zak phase pi');
  await page.click('.tbc .tb-open'); await wait();
  check((await t('.tb-ostate')).includes('energy') && await page.isVisible('.tbc .tb-c3'), 'tight-binding: open chain end state');
  await page.selectOption('.tbc .tb-ex', '8'); await wait();
  await page.click('.tbc .tb-top'); await page.waitForTimeout(2500);
  check((await t('.tb-tbig')).startsWith('Chern number C = 1'), 'tight-binding: Haldane Chern number 1');
  await page.click('.tbc .tb-open'); await page.waitForTimeout(6000);
  check(await page.isVisible('.tbc .tb-c3') && (await t('.tb-ostate')).includes('an edge state'), 'tight-binding: Haldane ribbon edge state');
  await page.selectOption('.tbc .tb-ex', '11'); await page.waitForTimeout(3000);
  check((await t('.tb-sum')).includes('12 neighbours'), 'tight-binding: fcc has 12 neighbours');
  await page.fill('.tbc .tb-rul', '7 -t'); await wait();
  check((await t('.tb-err')).includes('found no pair'), 'tight-binding: rule with no neighbours message');
  await page.fill('.tbc .tb-lat', '1 0 0\n2 0 0'); await wait();
  check((await t('.tb-err')).includes('different directions'), 'tight-binding: parallel lattice vectors message');
  await page.selectOption('.tbc .tb-ex', '0'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tbc .tb-csv1')]); const f = OUT + 'tb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'path_x,band1,band2' && r.length > 100, 'tight-binding: CSV of bands'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tbc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'tight-binding.pdf', 'tight-binding: PDF report'); }
};
