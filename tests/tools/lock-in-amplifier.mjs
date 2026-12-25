// #T1667 Lock-in amplifier
export const path = '/science/lock-in-amplifier/';
export default async ({ page, check, OUT, BASE, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/lock-in-amplifier/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.lic ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  check((await t('.li-big')) === 'R = 0.001010, θ = 28.53°', 'lock-in: default simulation recovers R = 1.010 mV, θ = 28.5° (true 1 mV, 30°)');
  check((await t('.li-tab')).includes('0.001000') && (await t('.li-facts')).includes('1.250 Hz') && (await t('.li-facts')).includes('0.6638 s'), 'lock-in: ENBW 1.25 Hz and 0.664 s settling for 12 dB/oct at 0.1 s');
  await page.selectOption('.lic .li-ord', '4'); await wait();
  check((await t('.li-facts')).includes('0.7813 Hz') && (await t('.li-facts')).includes('1.005 s'), 'lock-in: 24 dB/oct changes ENBW to 5/(64 tau) and settling to 1.005 s');
  await page.fill('.lic .li-tau', '0.01'); await wait();
  check((await page.locator('.lic .li-trade tbody tr').count()) === 5, 'lock-in: trade-off table follows the time constant');
  await page.fill('.lic .li-tau', '-1'); await wait();
  check((await t('.li-err')).includes('greater than 0'), 'lock-in: a negative time constant gives a friendly message');
  await page.fill('.lic .li-tau', '0.1'); await wait();
  // own data: a clean 50 Hz sine of amplitude 2 and phase 0.5 rad sampled at 2 kHz
  { const rows = ['time_s,signal,reference']; for (let i = 0; i < 4000; i++) { const tt = i / 2000; rows.push(`${tt},${2 * Math.sin(2 * Math.PI * 50 * tt + 0.5)},${Math.sin(2 * Math.PI * 50 * tt)}`); }
    await page.selectOption('.lic .li-src', 'mine'); await page.evaluate((v) => { const e = document.querySelector('.lic .li-in'); e.value = v; e.dispatchEvent(new Event('input')); }, rows.join('\n')); await wait(300);
    await page.click('.lic .li-find'); await wait(300);
    check((await page.inputValue('.lic .li-f')).startsWith('50'), 'lock-in: "Find f" locates the 50 Hz line');
    await page.fill('.lic .li-tau', '0.05'); await wait(900);
    check(/^R = (2\.0|1\.99)/.test(await t('.li-big')) && (await t('.li-big')).includes('θ = 28.6'), 'lock-in: own data gives R = 2 and phase 28.6° (0.5 rad)');
    await page.selectOption('.lic .li-mode', 'fit'); await wait(900);
    check((await t('.li-facts')).includes('reference channel fitted'), 'lock-in: fitted reference channel mode');
    await page.selectOption('.lic .li-mode', 'pll'); await wait(900);
    check((await t('.li-big')).startsWith('R = 2.0') || (await t('.li-big')).startsWith('R = 1.9'), 'lock-in: PLL mode follows the reference'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.lic .li-csv')]); const f = OUT + 'li.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 't_s,X,Y,R,theta_deg' && r.length === 4001, 'lock-in: CSV of X, Y, R, theta'); }
  await page.fill('.lic .li-in', ''); await wait(); check((await t('.li-err')).includes('Paste your recording'), 'lock-in: empty data box gives a friendly message');
};
