// #T1910 Monte Carlo integration
export const path = '/science/monte-carlo-integration/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/monte-carlo-integration/`); await page.waitForTimeout(3500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.mc-ex', id); await page.waitForTimeout(2500); };
  const cells = async (name) => (await page.locator('.mc-tab tbody tr').evaluateAll((trs, n) => { const t = trs.find((r) => r.firstElementChild.textContent.startsWith(n)); return t ? Array.from(t.children).map((c) => c.textContent.trim().replace(/\s+/g, ' ')) : []; }, name));
  const row = async (name) => (await cells(name)).join(' | ');
  const gain = async (name) => parseFloat(((await cells(name))[4] || '').replace('×', ''));
  // default: sin on [0, pi], reference 2, eight rows
  check((await txt('.mc-ref')).startsWith('Reference value 2 '), `monte-carlo-integration: reference value is 2 (${(await txt('.mc-ref')).slice(0, 70)})`);
  check((await page.locator('.mc-tab tbody tr').count()) === 8, 'monte-carlo-integration: eight method rows in 1-D');
  { const c = await cells('Plain Monte Carlo'); check(Math.abs(parseFloat(c[1]) - 2) < 0.1, `monte-carlo-integration: plain estimate near 2 (${await row('Plain Monte Carlo')})`); }
  check(/^Stratified \| [\d.]/.test(await row('Stratified')) && !(await txt('.mc-tab')).includes('NaN'), 'monte-carlo-integration: stratified row filled, no NaN');
  // quasi-random beats plain: Sobol gain above 10x on smooth 1-D
  { check((await gain('Sobol')) > 10, `monte-carlo-integration: Sobol gain over plain above 10x (${await row('Sobol')})`); }
  // 2-D quarter circle: reference near pi/4, 6 rows (no importance numbers), stated true value
  await pick('quarter'); check((await txt('.mc-ref')).includes('0.7853981634'), `monte-carlo-integration: quarter circle true value pi/4 (${(await txt('.mc-ref')).slice(0, 60)})`);
  check((await row('Importance')).includes('1-D only'), 'monte-carlo-integration: importance explains it is 1-D only');
  // 3-D ball
  await pick('ball3'); check((await txt('.mc-ref')).includes('4.188790205'), 'monte-carlo-integration: 3-D ball volume 4.18879');
  // broken: bad density worse than plain (gain < 1)
  await pick('bad'); { check((await gain('Importance')) < 1, `monte-carlo-integration: bad density has gain below 1 (${await row('Importance')})`); }
  await pick('good'); { const c = await cells('Importance'); check(Math.abs(parseFloat(c[1]) - 1.986524) < 1e-4, `monte-carlo-integration: perfect density gives 1.9865 (${c.join(' | ')})`); }
  // broken: 1/sqrt(x): true value 2; coverage check below 95%; hit-or-miss ceiling noted
  await pick('rootx'); check((await txt('.mc-ref')).startsWith('Reference value 2 '), 'monte-carlo-integration: 1/sqrt(x) true value 2');
  check((await txt('.mc-method')).includes('needs f bounded'), 'monte-carlo-integration: hit-or-miss notes the ceiling');
  await page.click('.mc-cov'); await page.waitForTimeout(5000); { const t = await txt('.mc-covr'); const m = t.match(/held the true value ([\d.]+)%/); check(m && +m[1] > 50 && +m[1] <= 100, `monte-carlo-integration: error bar check reports a coverage (${t.slice(0, 120)})`); }
  await pick('x09'); await page.click('.mc-cov'); await page.waitForTimeout(5000); { const m = (await txt('.mc-covr')).match(/held the true value ([\d.]+)%/); check(m && +m[1] < 90 && (await txt('.mc-covr')).includes('lying'), `monte-carlo-integration: x^-0.9 bar fails (${await txt('.mc-covr')})`); }
  // broken: 1/x has no finite value
  await pick('invx'); check((await txt('.mc-ref')).includes('no finite value') && !(await txt('.mc')).includes('NaN') && !(await txt('.mc')).includes('Infinity'), 'monte-carlo-integration: 1/x says no finite value, never NaN');
  // typed formula errors and a custom function
  await pick('sin'); await page.fill('.mc-src', 'x*q'); await page.dispatchEvent('.mc-src', 'change'); await page.waitForTimeout(500);
  check((await page.locator('.mc-err').isVisible()) && (await txt('.mc-err')).includes('"q"'), 'monte-carlo-integration: unknown name gives a message');
  await page.fill('.mc-src', 'x^2'); await page.fill('.mc-exact', ''); await page.dispatchEvent('.mc-src', 'change'); await page.waitForTimeout(500);
  { const lo = page.locator('.mc-hi2').first(); await lo.fill('3'); await lo.dispatchEvent('change'); await page.waitForTimeout(1500); check((await txt('.mc-ref')).startsWith('Reference value 9 '), `monte-carlo-integration: custom x^2 on [0, 3] gives 9 (${(await txt('.mc-ref')).slice(0, 50)})`); }
  // error chart is drawn and slopes reported
  await page.waitForTimeout(2000); check(/plain [-−]0\./.test(await txt('.mc-slopes')), `monte-carlo-integration: slopes reported (${(await txt('.mc-slopes')).slice(0, 80)})`);
  // ball table: 20 rows, d = 20 exact 0.025807, cube has 0 hits
  await page.waitForTimeout(3000); check((await page.locator('.mc-bt tbody tr').count()) === 20, `monte-carlo-integration: ball table has 20 rows (${await page.locator('.mc-bt tbody tr').count()})`);
  { const r = ((await page.locator('.mc-bt tbody tr').last().textContent()) || '').replace(/\s+/g, ' '); check(r.includes('0.025807') || r.includes('0.02580'), `monte-carlo-integration: d = 20 exact volume (${r})`); }
  check((await txt('.mc-bread')).includes('0 hits'), `monte-carlo-integration: the cube finds no hits in 20-D (${(await txt('.mc-bread')).slice(0, 160)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.mc-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'monte-carlo-integration: CSV downloads');
  const px = await page.evaluate(() => { const c = document.querySelector('.mc-p3'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0] || d[i + 1] !== d[1]) k++; return k; });
  check(px > 100, `monte-carlo-integration: Sobol points drawn (${px} px)`);
};
