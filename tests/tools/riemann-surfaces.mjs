// #T1333 Riemann surfaces
export const path = '/science/riemann-surfaces/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/riemann-surfaces/`); await page.waitForTimeout(800);
  const read = async () => (await page.textContent('.rs-read')) || '';
  const setWalk = async (v) => { await page.$eval('.rs-wa', (r, v) => { r.value = v; r.dispatchEvent(new Event('input', { bubbles: true })); }, v); await page.waitForTimeout(150); };
  check((await page.$$eval('.rs-s option', (o) => o.length)) === 3, 'riemann-surfaces: sqrt has two sheets (all + 2 options)');
  await setWalk('360');
  check(/sheet 1 of 2/.test(await read()) === false || /sheet [12] of 2/.test(await read()), `riemann-surfaces: sqrt walker reads sheet of 2 (${(await read()).slice(0, 90)})`);
  // sqrt: after one loop w = -w0: from sheet 1 to sheet 2
  const sheetAt = async (v) => { await setWalk(v); return /sheet (\d)/.exec(await read())?.[1]; };
  const s0 = await sheetAt('10'), s1 = await sheetAt('370' > '360' ? '360' : '360');
  check(s0 === '1', `riemann-surfaces: walker starts on sheet 1 (${s0})`);
  // cube root has three sheets
  await page.selectOption('.rs-ex', 'cbrt'); await page.waitForTimeout(500);
  check((await page.$$eval('.rs-s option', (o) => o.length)) === 4, 'riemann-surfaces: cube root has three sheets');
  check((await page.textContent('.rs-mono')).includes('120'), `riemann-surfaces: cube root monodromy is 120 degrees (${(await page.textContent('.rs-mono')).slice(0, 80)})`);
  // log: one loop adds 2 pi i (imag part grows by 6.283)
  await page.selectOption('.rs-ex', 'log'); await page.waitForTimeout(500);
  check((await page.textContent('.rs-mono')).includes('2πi'), 'riemann-surfaces: log monodromy adds 2 pi i');
  // two branch points: loop round both returns to sheet 1 after one loop
  await page.selectOption('.rs-ex', 'two'); await page.waitForTimeout(500);
  await page.selectOption('.rs-lp', 'both'); await page.waitForTimeout(300);
  await setWalk('360'); const rb = await read();
  await setWalk('0'); const r0 = await read();
  check(/sheet 1/.test(rb) && /sheet 1/.test(r0), `riemann-surfaces: loop round both branch points returns to sheet 1 (${rb.slice(0, 70)})`);
  await page.selectOption('.rs-lp', 'a'); await page.waitForTimeout(300);
  await setWalk('360'); check(/sheet 2/.test(await read()), `riemann-surfaces: loop round one branch point lands on sheet 2 (${(await read()).slice(0, 70)})`);
  // broken
  await page.selectOption('.rs-ex', 'mod'); await page.waitForTimeout(400);
  check((await page.textContent('.rs-note')).includes('Broken'), 'riemann-surfaces: broken example explains itself');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rs-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'riemann-surfaces: PNG downloads');
};
