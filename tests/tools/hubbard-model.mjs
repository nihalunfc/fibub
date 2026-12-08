// #T1652 Hubbard model
export const path = '/science/hubbard-model/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/hubbard-model/`, { timeout: 180000 });
  const t = async (c) => (await page.textContent('.hbm ' + c)).replace(/\u2212/g, '-');
  await page.waitForFunction(() => document.querySelector('.hbm .hb-out:not([hidden]) .hb-big')?.textContent.includes('E0 ='), null, { timeout: 90000 });
  check((await t('.hb-big')).includes('-0.8284271'), 'hubbard-model: default dimer at U = 4 has E0 = -0.8284271 (exact)');
  await page.selectOption('.hbm .hb-pre', '1');
  await page.waitForFunction(() => document.querySelector('.hbm .hb-big')?.textContent.includes('2.102748'), null, { timeout: 60000 });
  check((await t('.hb-facts')).includes('Charge gap') && (await t('.hb-facts')).includes('Mean field'), 'hubbard-model: 4-site ring E0 = -2.102748 (numpy), with gaps and mean field shown');
  await page.selectOption('.hbm .hb-pre', '2');
  await page.waitForFunction(() => document.querySelector('.hbm .hb-big')?.textContent.includes('8-site ring'), null, { timeout: 90000 });
  check((await t('.hb-facts')).includes('Lieb-Wu, infinite chain') && (await t('.hb-facts')).includes('4,900'), 'hubbard-model: 8-site ring uses 4,900 states and shows the Lieb-Wu value');
  await page.fill('.hbm .hb-lx', '20'); await page.waitForTimeout(1500);
  check((await t('.hb-err')).includes('limited to 12'), 'hubbard-model: 20 sites gives a friendly limit message');
  await page.selectOption('.hbm .hb-pre', '0'); await page.waitForFunction(() => document.querySelector('.hbm .hb-big')?.textContent.includes('0.8284271'), null, { timeout: 60000 });
  await page.fill('.hbm .sw-n', '5'); await page.fill('.hbm .sw-b', '8'); await page.click('.hbm .sw-run'); await page.waitForSelector('.hbm .sw-out:not([hidden])', { timeout: 60000 });
  check(await page.isVisible('.hbm .sw-f1'), 'hubbard-model: U sweep draws its figures');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hbm .sw-csv')]); const f = OUT + 'hb.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('U,E_per_site'), 'hubbard-model: sweep CSV download'); }
  await page.fill('.hbm .hb-nu', '9'); await page.waitForTimeout(1500);
  check((await t('.hb-err')).includes('whole numbers from 0 to 2'), 'hubbard-model: too many electrons gives a friendly message');
};
