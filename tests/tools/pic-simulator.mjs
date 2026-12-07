// #T1363 PIC simulator
export const path = '/science/pic-simulator/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/pic-simulator/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.pic ' + c), wait = (ms = 500) => page.waitForTimeout(ms);
  await page.waitForFunction(() => document.querySelector('.pic .pic-run')?.textContent === 'Run', null, { timeout: 60000 });
  const big = await t('.pic-big'); const m = big.match(/measured (−?[\d.]+), theory (−?[\d.]+)/);
  check(!!m && Math.abs(+m[1].replace('−', '-') + 0.1534) < 0.012 && Math.abs(+m[2].replace('−', '-') + 0.1534) < 0.0005, 'pic: Landau damping preset measures about -0.153 against theory -0.1534 (' + big + ')');
  check((await t('.pic-roots')).includes('1.4157') && await page.isVisible('.pic .pic-f1') && await page.isVisible('.pic .pic-f3') && await page.isVisible('.pic .pic-view'), 'pic: theory frequency 1.4157, phase space and plots visible');
  check((await t('.pic-facts')).includes('k λD = 0.5'), 'pic: facts show k lambda_D = 0.5');
  await page.selectOption('.pic .pic-pre', 'twostream'); await page.waitForFunction(() => document.querySelector('.pic .pic-run')?.textContent === 'Run', null, { timeout: 60000 });
  const b2 = await t('.pic-big'); const m2 = b2.match(/measured ([\d.]+), theory ([\d.]+)/);
  check(!!m2 && Math.abs(+m2[1] - 0.3534) < 0.03 && Math.abs(+m2[2] - 0.3534) < 0.001, 'pic: two-stream preset grows at about 0.35 (' + b2 + ')');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pic .pic-csv')]); const f = OUT + 'pic.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('t,field_energy'), 'pic: CSV download'); }
  await page.fill('.pic .pic-Ng', '60'); await page.dispatchEvent('.pic .pic-Ng', 'change'); await wait(900);
  check((await t('.pic-err')).includes('power of 2'), 'pic: grid not a power of 2 gives a message');
  await page.fill('.pic .pic-Ng', '64'); await page.dispatchEvent('.pic .pic-Ng', 'change'); await wait(900);
  check((await t('.pic-err')) === '', 'pic: message clears again');
};
