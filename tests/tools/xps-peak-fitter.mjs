// #T1770 XPS peak fitter
export const path = '/science/xps-peak-fitter/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/xps-peak-fitter/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.xp ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  { const tab = await t('.xp-tab'); check((await page.locator('.xp .xp-tab tbody tr').count()) === 3 && tab.includes('284.80') && tab.includes('286.40') && tab.includes('288.80'), 'xps: the C 1s example is fitted with 3 peaks at 284.80, 286.40 and 288.80 eV'); }
  check((await t('.xp-verdict')).startsWith('Fitted: reduced chi-square 1.02'), 'xps: reduced chi-square 1.02');
  { const q = await t('.xp-qt'); check(q.includes('51.49') && q.includes('20.62') && q.includes('27.89'), 'xps: atomic percent C 51.49, O 20.62, Si 27.89 from the example RSFs'); }
  await page.click('.xp .xp-tabs button:nth-child(3)'); await wait();
  { const tab = await t('.xp-tab'); check((await page.locator('.xp .xp-tab tbody tr').count()) === 4 && tab.includes('99.40') && tab.includes('100.01'), 'xps: Si 2p doublet, partner 0.61 eV higher'); }
  await page.fill('.xp .xp-list .xp-peak:nth-child(2) .lk[data-k=split]', '0.7'); await wait();
  check((await t('.xp-tab')).includes('100.1') && (await t('.xp-verdict')).startsWith('These are your start values'), 'xps: changing the splitting moves the partner and clears the fit');
  await page.click('.xp .xp-tabs button:nth-child(1)'); await wait();
  await page.fill('.xp .xp-ar', '285'); await page.click('.xp .xp-align'); await wait();
  check((await page.inputValue('.xp .xp-shift')).startsWith('0.20') && (await t('.xp-tab')).includes('285'), 'xps: aligning peak 1 to 285.0 eV shifts by +0.2 eV');
  await page.selectOption('.xp .xp-bg', 'tougaard'); await wait(); await page.click('.xp .xp-fit'); await wait(1500);
  check((await t('.xp-verdict')).startsWith('Fitted'), 'xps: fit with a Tougaard background');
  await page.selectOption('.xp .xp-list .xp-peak:nth-child(1) .sh', 'DS'); await wait(); await page.click('.xp .xp-fit'); await wait(3000);
  check((await t('.xp-verdict')).startsWith('Fitted') && !(await t('.xp-err3')).length, 'xps: an asymmetric DS peak fits');
  await page.fill('.xp .xp-in', 'hello'); await wait(900); check((await t('.xp-err')).includes('could not find rows of numbers'), 'xps: text without numbers gives a friendly message');
  await page.click('.xp .xp-ex'); await wait(5000);
  await page.fill('.xp .xp-lo', '291.9'); await page.fill('.xp .xp-hi', '292'); await wait(); check((await t('.xp-err2')).includes('Fewer than 5 points'), 'xps: a too narrow range is explained');
  await page.click('.xp .xp-ex'); await wait(5000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.xp .xp-csv')]); const f = OUT + 'xps.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 10 && r[0].includes('position_eV'), 'xps: components CSV has 9 peaks and a header'); }
};
