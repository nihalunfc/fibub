// #T2114 Kondo impurity
export const path = '/science/kondo-impurity/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/kondo-impurity/`, { timeout: 240000 });
  const t = (c) => page.textContent('.kdi ' + c);
  await page.waitForFunction(() => document.querySelector('.kdi .kd-facts')?.textContent.includes('0.4267'), null, { timeout: 120000 });
  check((await t('.kd-facts')).includes('0.004406') && (await t('.kd-facts')).includes('0.2546'), 'kondo-impurity: default shows moment 0.4267, rho J 0.2546 and Haldane T_K 0.00441');
  await page.waitForFunction(() => document.querySelector('.kdi .ed-out:not([hidden]) .ed-facts')?.textContent.replace(/\u2212/g, '-').includes('-11.8349'), null, { timeout: 120000 });
  check((await t('.ed-facts')).includes('singlet'), 'kondo-impurity: exact six-site chain gives E0 = -11.83493 and a singlet');
  await page.selectOption('.kdi .kd-pre', '1'); await page.waitForFunction(() => document.querySelector('.kdi .kd-big')?.textContent.includes('No local moment'), null, { timeout: 30000 });
  check(true, 'kondo-impurity: weak U gives no local moment');
  await page.selectOption('.kdi .kd-pre', '0'); await page.fill('.kdi .kd-G', '-1'); await page.waitForFunction(() => document.querySelector('.kdi .kd-err')?.textContent.includes('Gamma'), null, { timeout: 30000 });
  check(true, 'kondo-impurity: negative Gamma gives a friendly message');
  await page.selectOption('.kdi .kd-pre', '0'); await page.waitForTimeout(600);
  check((await t('.rs-big')).includes('Resistivity minimum'), 'kondo-impurity: resistivity minimum is found');
  check((await t('.sb-facts')).length > 10, 'kondo-impurity: slave-boson facts are shown');
  await page.fill('.kdi .ed-n', '12'); await page.click('.kdi .ed-run'); await page.waitForFunction(() => document.querySelector('.kdi .ed-err')?.textContent.includes('limited'), null, { timeout: 30000 });
  check(true, 'kondo-impurity: 12 bath sites gives a friendly limit message');
  await page.fill('.kdi .ed-n', '5'); await page.click('.kdi .ed-run'); await page.waitForFunction(() => !document.querySelector('.kdi .ed-err')?.textContent, null, { timeout: 60000 }); await page.waitForTimeout(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.kdi .ed-csv')]); const f = OUT + 'kd.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('site,'), 'kondo-impurity: CSV download'); }
};
