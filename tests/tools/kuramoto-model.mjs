// #T1321 Kuramoto model
export const path = '/science/kuramoto-model/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/kuramoto-model/`, { timeout: 180000 }); await page.waitForSelector('.kmc .km-facts div', { timeout: 90000 }); await page.waitForTimeout(3500);
  const t = (c) => page.textContent('.kmc ' + c), rNow = async () => Number(/r now([\d.]+)/.exec(await t('.km-facts'))?.[1]);
  { const r = await rNow(); check(r > 0.4 && r < 0.8 && (await t('.km-facts')).includes('2'), 'kuramoto: default K = 3 shows a synchronised state, r near 0.58 (r = ' + r + ')'); }
  await page.selectOption('.kmc .km-pre', '1'); await page.waitForTimeout(4500);
  { const r = await rNow(); check(r < 0.2, 'kuramoto: below Kc the state is incoherent (r = ' + r + ')'); }
  await page.selectOption('.kmc .km-pre', '10'); await page.waitForTimeout(5000);
  { const r = await rNow(); check(r > 0.95, 'kuramoto: identical oscillators lock (r = ' + r + ')'); }
  await page.selectOption('.kmc .km-top', 'matrix'); await page.fill('.kmc .km-mat', 'abc'); await page.waitForTimeout(1500);
  check((await t('.km-err')).includes('numbers'), 'kuramoto: bad network text gives a friendly message');
  await page.selectOption('.kmc .km-pre', '0'); await page.waitForTimeout(1500);
  await page.fill('.kmc .km-n', '200'); await page.fill('.kmc .km-s0', '0.5'); await page.fill('.kmc .km-s1', '4'); await page.fill('.kmc .km-sn', '4'); await page.fill('.kmc .km-sr', '10'); await page.fill('.kmc .km-sa', '5'); await page.waitForTimeout(800);
  await page.click('.kmc .km-sweep'); await page.waitForSelector('.kmc .km-sout:not([hidden])', { timeout: 120000 });
  check((await t('.km-sstat')).includes('Kc = 1.9'), 'kuramoto: sweep finishes and quotes Kc near 2 (' + (await t('.km-sstat')) + ')');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.kmc .km-scsv')]); const f = OUT + 'km.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('K,r_up'), 'kuramoto: sweep CSV download'); }
};
