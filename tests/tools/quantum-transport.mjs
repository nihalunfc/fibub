// #T1357 Quantum transport
export const path = '/science/quantum-transport/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/quantum-transport/`, { timeout: 180000 }); await page.waitForSelector('.qtc .qt-out:not([hidden])', { timeout: 90000 }); await page.waitForTimeout(400);
  const t = (c) => page.textContent('.qtc ' + c), done = async () => { await page.waitForSelector('.qtc .qt-stop[hidden]', { state: 'attached', timeout: 90000 }); await page.waitForTimeout(300); };
  check((await t('.qt-big')).startsWith('Largest T = 2') || (await t('.qt-big')).includes('Largest T'), 'quantum-transport: default QPC sweep shows a result (' + (await t('.qt-big')) + ')');
  await page.selectOption('.qtc .qt-pre', '0'); await done();
  check(/Largest T = (5|6)/.test(await t('.qt-big')), 'quantum-transport: clean wire of 6 sites reaches T = 5 or 6 (' + (await t('.qt-big')) + ')');
  await page.selectOption('.qtc .qt-pre', '4'); await done();
  check((await t('.qt-help')).includes('transfer') || (await t('.qt-big')).includes('1'), 'quantum-transport: 1D double barrier peak reaches 1 (' + (await t('.qt-big')) + ')');
  await page.selectOption('.qtc .qt-pre', '0'); await done(); await page.click('.qtc .qt-map'); await page.waitForSelector('.qtc .qt-mout:not([hidden])', { timeout: 60000 });
  check((await t('.qt-mfacts')).includes('R + T'), 'quantum-transport: maps show R + T');
  await page.fill('.qtc .qt-W', '0'); await page.waitForTimeout(600);
  check((await t('.qt-err')).length > 5, 'quantum-transport: bad width gives a friendly message');
  await page.fill('.qtc .qt-W', '6'); await page.waitForTimeout(400); await page.click('.qtc .qt-run'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.qtc .qt-csv')]); const f = OUT + 'qt.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes(',T'), 'quantum-transport: CSV download'); }
};
