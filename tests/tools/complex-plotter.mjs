// #T1276 Complex plotter
export const path = '/science/complex-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/complex-plotter/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default (z^2-1)/(z^2+1): 2 zeros and 2 poles
  await page.waitForTimeout(800);
  const rows = await page.$$eval('.cp-st tbody tr', (r) => r.map((x) => x.textContent));
  check(rows.length === 4 && rows.filter((r) => r.startsWith('Zero')).length === 2 && rows.filter((r) => r.startsWith('Pole')).length === 2, `complex-plotter: (z^2-1)/(z^2+1) has 2 zeros and 2 poles (${rows.length} rows)`);
  // tap at z = 2 (view half-width 3, centred 0)
  const box = await page.locator('.cp-cz').boundingBox();
  await page.locator('.cp-cz').click({ position: { x: box.width * (0.5 + 2 / 6), y: box.height / 2 } }); await page.waitForTimeout(200);
  const read = await txt('.cp-read');
  const m = /f\(z\) = ([\d.]+)/.exec(read);
  check(m && Math.abs(Number(m[1]) - 0.6) < 0.02 && /arg = [-−]?0\./.test(read), `complex-plotter: reading near z = 2 gives f about 0.6, angle 0 (${read.slice(0, 80)})`);
  // z^2 has a double zero
  await page.fill('.cp-in', 'z^2'); await page.waitForTimeout(900);
  const r2 = await page.$$eval('.cp-st tbody tr', (r) => r.map((x) => x.textContent));
  check(r2.length === 1 && /Zero2/.test(r2[0]) && !/NaN/.test(r2[0]), `complex-plotter: z^2 has one zero of order 2 (${r2.join('|')})`);
  // bad formula
  await page.fill('.cp-in', 'foo(z'); await page.waitForTimeout(300);
  check((await page.locator('.cp-err').isVisible()) && !(await page.textContent('.cp')).includes('NaN'), 'complex-plotter: bad formula gives a friendly message, no NaN');
  // slider parameter from an example
  await page.selectOption('.cp-ex', 'geo2'); await page.waitForTimeout(500);
  check((await page.locator('.cp-par').count()) === 1 && (await page.inputValue('.cp-pv')) === '12', 'complex-plotter: partial-sum example shows a slider n = 12');
  // broken example note
  await page.selectOption('.cp-ex', 'sqrt'); await page.waitForTimeout(500);
  check((await txt('.cp-note')).includes('branch cut'), 'complex-plotter: sqrt example explains the branch cut');
  // conformal view
  await page.click('[data-m="conf"]'); await page.waitForTimeout(500);
  check(await page.locator('.cp-fw').isVisible(), 'complex-plotter: conformal view shows the w-plane');
  // png
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cp-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'complex-plotter: PNG downloads');
  // ?eq= prefill
  await page.goto(`${BASE}/science/complex-plotter/?eq=z%5E3-1`); await page.waitForTimeout(1200);
  check((await page.inputValue('.cp-in')) === 'z^3-1', 'complex-plotter: ?eq= fills the formula box');
  check(((await page.textContent('.cp')) || '').includes('3') && !((await page.textContent('.cp')) || '').includes('NaN'), 'complex-plotter: ?eq= formula is analysed');
};
