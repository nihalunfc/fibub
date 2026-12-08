// #T1666 Allan deviation
export const path = '/science/allan-deviation/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/allan-deviation/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.adc ' + c), wait = (ms = 700) => page.waitForTimeout(ms);
  check((await t('.ad-big')).startsWith('OADEV(τ = 1 s) = ') && (await page.locator('.adc .ad-tab tbody tr').count()) >= 10 && await page.isVisible('.adc .ad-fig1'), 'allan: default simulated oscillator shows OADEV, a table and a plot');
  check((await t('.ad-tab')).includes('white FM') && (await t('.ad-tab')).includes('flicker FM') && (await t('.ad-note')).includes('equivalent number of degrees of freedom'), 'allan: noise types are identified and explained');
  await page.selectOption('.adc .ad-src', 'wfm'); await wait(1500);
  { const m = (await t('.ad-big')).match(/OADEV\(τ = 1 s\) = ([\d.]+) × 10⁻([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/); const e = m ? +[...m[2]].map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'.indexOf(c)).join('') : 0; check(!!m && Math.abs(+m[1] * 10 ** (11 - e) - 1) < 0.12, 'allan: white FM with h0 = 2e-22 gives about 1e-11 at 1 s (sqrt(h0/2tau))'); }
  await page.selectOption('.adc .ad-src', 'mine'); await wait();
  check((await t('.ad-err')).includes('Paste a column'), 'allan: empty own-data box gives a friendly message');
  await page.fill('.adc .ad-in', 'x\n1\n2\nabc\n4\n'); await wait();
  check((await t('.ad-err')).includes('Row 3') || (await t('.ad-err')).includes('at least 8'), 'allan: a bad or too-short column gives a clear message');
  { const rows = ['time,x']; let x = 0, s = 12345; for (let i = 0; i < 600; i++) { s = (s * 1103515245 + 12345) % 2147483648; x += 1e-9 + (s / 2147483648 - 0.5) * 2e-10; rows.push(`${i},${x}`); }
    await page.fill('.adc .ad-in', rows.join('\n')); await wait(1200);
    check((await t('.ad-parse')).startsWith('600 rows, 2 columns') && (await t('.ad-big')).startsWith('OADEV(τ = 1 s)') && !(await t('.ad-err')).length || !(await page.isVisible('.adc .ad-err')), 'allan: pasted phase data with a time column is analysed'); }
  await page.check('.adc .ad-k[value=tdev]'); await page.check('.adc .ad-k[value=mdev]'); await wait(900);
  check(await page.isVisible('.adc .ad-fig2') && (await t('.ad-tab')).includes('TDEV') && (await t('.ad-tab')).includes('MDEV'), 'allan: ticking MDEV and TDEV adds columns and the TDEV plot');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.adc .ad-csv')]); const f = OUT + 'ad.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('tau_s,terms,') && r.length >= 5, 'allan: CSV download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.adc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'allan-deviation.pdf', 'allan: PDF report'); }
};
