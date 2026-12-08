// #T2212 Superfluid helium
export const path = '/science/superfluid-helium/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.sfh ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/superfluid-helium/`);
  await page.waitForFunction(() => (document.querySelector('.sfh .sh-facts')?.textContent ?? '').includes('Normal fraction'), null, { timeout: 60000 });
  { const t = await txt('.sh-facts'); check(t.includes('0.02394') && t.includes('19.72') && t.includes('58.59'), `helium: 1.2 K normal fraction, second sound, Landau velocity (${t.slice(0, 200)})`); }
  { const t = await txt('.sh-ffacts'); check(t.includes('69.84'), `helium: fountain pressure 69.84 Pa (${t.slice(0, 80)})`); }
  { const t = await txt('.sh-vfacts'); check(t.includes('9.96929') && t.includes('8.304'), `helium: kappa and ring speed (${t.slice(0, 200)})`); }
  check(await page.isVisible(R + '.sh-f1') && await page.isVisible(R + '.sh-f4'), 'helium: plots drawn');
  await page.fill(R + '.sh-t', '1.6'); await page.waitForTimeout(600);
  { const t = await txt('.sh-facts'); check(t.includes('0.1259') && t.includes('22.59'), `helium: 1.6 K updates (${t.slice(0, 160)})`); }
  check(await page.isVisible(R + '.sh-warn') === false, 'helium: no warning at 1.6 K');
  await page.fill(R + '.sh-t', '2.5'); await page.waitForTimeout(600);
  check((await txt('.sh-warn')).includes('lambda'), 'helium: warning above the lambda point');
  await page.fill(R + '.sh-t', 'abc'); await page.waitForTimeout(600);
  check((await txt('.sh-err')).includes('Temperature') && !(await page.textContent('body')).includes('NaN'), 'helium: friendly message for bad temperature');
  await page.fill(R + '.sh-t', '1.2'); await page.waitForTimeout(600);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.sh-csv1')]); const f = OUT + 'he.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0].startsWith('T_K,rho_n_over_rho') && rows.length === 201, `helium: table CSV (${rows.length} rows)`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'superfluid-helium.png', 'helium: report image download'); }
};
