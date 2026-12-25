// #T1322 Schrödinger 2D
export const path = '/science/schrodinger-2d/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/schrodinger-2d/`, { timeout: 180000 }); await page.waitForSelector('.s2c .s2-facts div', { timeout: 90000 }); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.s2c ' + c), val = async (k) => { const f = await t('.s2-facts'); const m = new RegExp(k + '([\\d.\\-e]+)').exec(f); return m ? Number(m[1]) : NaN; };
  await page.waitForFunction(() => /Time0\.[1-9]|Time[1-9]/.test(document.querySelector('.s2c .s2-facts')?.textContent || ''), null, { timeout: 60000 });
  { const nm = await val('Norm'); check(nm > 0.01 && nm <= 1.0001 && (await val('Time')) > 0, 'schrodinger2d: double-slit example runs and the norm never exceeds 1 (' + nm + ')'); }
  await page.selectOption('.s2c .s2-pre', '1'); await page.waitForTimeout(3500);
  { const f = await t('.s2-facts'); check(/Energy0\.2500/.test(f) || /Energy0\.25/.test(f), 'schrodinger2d: free packet energy is 1/(4 sigma^2) = 0.25 (' + f.slice(0, 80) + ')'); }
  await page.selectOption('.s2c .s2-pre', '9'); await page.waitForTimeout(800);
  await page.click('.s2c .s2-eig'); await page.waitForFunction(() => document.querySelectorAll('.s2c .s2-gal canvas').length >= 6, null, { timeout: 90000 });
  { const cap = await page.textContent('.s2c .s2-gal figure:first-child figcaption'); check(/E = 0\.2/.test(cap), 'schrodinger2d: box ground level near pi^2 / W^2 = 0.27 (' + cap + ')'); }
  await page.selectOption('.s2c .s2-pot', 'typed'); await page.fill('.s2c .s2-ex', 'sin('); await page.waitForTimeout(3000);
  check((await t('.s2-err')).length > 0, 'schrodinger2d: bad formula shows a friendly message (' + (await t('.s2-err')).slice(0, 60) + ')');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.s2c .s2-csv')]); const f = OUT + 's2.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('t,norm'), 'schrodinger2d: time series CSV download'); }
};
