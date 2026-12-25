// #T1362 Stellar structure
export const path = '/science/stellar-structure/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/stellar-structure/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.ss ' + c), wait = (ms = 500) => page.waitForTimeout(ms);
  check((await t('.ss-big')).includes('ξ₁ = 6.896849') && (await t('.ss-big')).includes('54.182'), 'stellar: Sun as n = 3 polytrope shows xi1 and the density ratio');
  check((await t('.ss-facts')).includes('76.385 g/cm³') && await page.isVisible('.ss .ss-f1') && await page.isVisible('.ss .ss-f2'), 'stellar: central density and both plots');
  await page.selectOption('.ss .ss-pre', 'n1'); await wait();
  check((await t('.ss-big')).includes('ξ₁ = 3.141593'), 'stellar: n = 1 gives pi');
  await page.fill('.ss .ss-n', '5'); await wait();
  check((await t('.ss-err')).includes('infinite'), 'stellar: n = 5 gives a friendly message');
  await page.fill('.ss .ss-n', '3');
  await page.click('.ss .ss-tabs button[data-t=wd]'); await wait(800);
  check((await t('.ss-big')).includes('M = 0.5877') && (await t('.ss-facts')).includes('1.456'), 'stellar: white dwarf mass and Chandrasekhar mass');
  await page.fill('.ss .ss-wrho', '1e20'); await wait();
  check((await t('.ss-err')).includes('neutrons'), 'stellar: absurd white dwarf density gives a message');
  await page.fill('.ss .ss-wrho', '3e6');
  await page.click('.ss .ss-tabs button[data-t=ns]'); await wait(3500);
  check((await t('.ss-big')).includes('M = 1.39') && (await t('.ss-facts')).includes('1.6373'), 'stellar: TOV mass and maximum mass');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ss .ss-csv')]); const f = OUT + 'ss.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('r_km,rho_g_cm3'), 'stellar: CSV download'); }
  await page.selectOption('.ss .ss-eos', 'rows'); await page.fill('.ss .ss-rows', 'abc'); await wait(1000);
  check((await t('.ss-err')).includes('Line 1'), 'stellar: bad table gives a message');
  await page.click('.ss .ss-tabs button[data-t=ms]'); await wait();
  check((await t('.ss-big')).includes('L ∝ M^5.462'), 'stellar: homology exponents');
};
