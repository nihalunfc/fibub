// #T2118 Surface growth
export const path = '/science/surface-growth/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/surface-growth/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.sg ' + c), wait = (n) => page.waitForTimeout(n);
  await page.waitForFunction(() => document.querySelector('.sg .sg-prog')?.textContent === 'Done.', null, { timeout: 60000 });
  { const f = await t('.sg-facts'); const b = Number(/Growth exponent beta([\d.]+)/.exec(f)?.[1]); check(b > 0.2 && b < 0.45 && f.includes('theory 0.333') && f.includes('KPZ'), `surface: RSOS example gives a KPZ growth exponent near 1/3 (${b})`); }
  check((await page.isVisible('.sg .sg-c1')) && (await t('.sg-help')).includes('runs per size'), 'surface: width plot and notes shown');
  await page.selectOption('.sg .sg-ex', 'rd'); await page.waitForFunction(() => document.querySelector('.sg .sg-prog')?.textContent === 'Done.', null, { timeout: 60000 }); await wait(300);
  { const f = await t('.sg-facts'); const b = Number(/Growth exponent beta([\d.]+)/.exec(f)?.[1]); check(Math.abs(b - 0.5) < 0.05 && f.includes('none'), `surface: random deposition beta = 1/2 and no saturation exponent (${b})`); }
  await page.fill('.sg .sg-sizes', '16, x'); await page.click('.sg .sg-run'); await wait(300);
  check((await t('.sg-err')).includes('whole numbers'), 'surface: bad sizes message');
  await page.fill('.sg .sg-sizes', '16, 32'); await page.fill('.sg .sg-runs', '3'); await page.selectOption('.sg .sg-model', 'rdr'); await page.click('.sg .sg-run');
  await page.waitForFunction(() => document.querySelector('.sg .sg-prog')?.textContent === 'Done.', null, { timeout: 60000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sg .sg-csv')]); const f = OUT + 'sg.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'L,t,w' && r.length > 20, 'surface: width CSV'); }
  await page.selectOption('.sg .sg-ex', 'tw'); await page.waitForFunction(() => document.querySelector('.sg .sg-facts')?.textContent.includes('Skewness'), null, { timeout: 90000 }); await wait(300);
  { const f = await t('.sg-facts'); const s = Number(/Skewness[−-]?([\d.]+)/.exec(f)?.[1]); check(f.includes('Tracy-Widom GOE 0.293') && s > 0.1 && s < 0.5, `surface: Tracy-Widom skewness near 0.29 (${s})`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sg .sg-png')]); check((await d.suggestedFilename()) === 'surface-growth.png', 'surface: PNG download'); }
  await page.fill('.sg .sg-T', '5000'); await page.click('.sg .sg-run'); await wait(300);
  check((await t('.sg-err')).includes('Time must be'), 'surface: time out of range message');
};
