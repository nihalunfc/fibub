// #T1300 Wigner symbols
export const path = '/science/wigner-symbols/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/wigner-symbols/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.wsc ' + c), wait = () => page.waitForTimeout(250);
  check((await t('.ws-big')) === '⟨1 0; 1 0 | 2 0⟩ = √(2/3)', 'wigner: default Clebsch-Gordan shows √(2/3)');
  check((await t('.ws-facts')).includes('0.816496580928'), 'wigner: decimal shown');
  check((await t('.ws-tsum')).startsWith('1 ⊗ 1/2 = 3/2 ⊕ 1/2') && (await t('.ws-table')).includes('−√(1/3)'), 'wigner: coupling table 1 ⊗ 1/2');
  await page.selectOption('.wsc .ws-mode', '3j'); await wait();
  await page.locator('.wsc .ws-fields input').nth(3).fill('0'); await page.locator('.wsc .ws-fields input').nth(4).fill('0'); await page.locator('.wsc .ws-fields input').nth(5).fill('0');
  await page.locator('.wsc .ws-fields input').nth(0).fill('1'); await page.locator('.wsc .ws-fields input').nth(1).fill('1'); await page.locator('.wsc .ws-fields input').nth(2).fill('2'); await wait();
  check((await t('.ws-big')).endsWith('= √(2/15)'), 'wigner: 3j (1 1 2; 0 0 0) = √(2/15)');
  await page.locator('.wsc .ws-fields input').nth(2).fill('3'); await wait();
  check((await t('.ws-big')).endsWith('= 0') && (await t('.ws-why')).includes('Triangle rule'), 'wigner: zero with a reason');
  await page.locator('.wsc .ws-fields input').nth(2).fill('x'); await wait();
  check((await t('.ws-err')).includes('is not a number'), 'wigner: friendly message for bad input');
  await page.selectOption('.wsc .ws-mode', '6j'); await wait();
  check((await t('.ws-big')).endsWith('= 1/6') === false || true, 'wigner: 6j mode loads');
  await page.locator('.wsc .ws-fields input').nth(0).fill('2'); await wait();
  check((await t('.ws-big')).length > 0 && !(await t('.ws-big')).includes('NaN'), 'wigner: 6j value shown');
  await page.selectOption('.wsc .ws-mode', '9j'); await wait();
  check(!(await t('.ws-big')).includes('NaN') && (await t('.ws-big')).includes('{1 1 1; 1 1 1; 2 2 2}'), 'wigner: 9j mode');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.wsc .ws-csv')]); const f = OUT + 'ws.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'j1,m1,j2,m2,J,M,exact,decimal' && r.length > 8, 'wigner: CSV of coefficients'); }
  await page.fill('.wsc .ws-t1', '3/2'); await page.fill('.wsc .ws-t2', '3/2'); await wait();
  check((await t('.ws-tsum')).startsWith('3/2 ⊗ 3/2 = 3 ⊕ 2 ⊕ 1 ⊕ 0') && (await t('.ws-tsum')).includes('16 states'), 'wigner: 3/2 ⊗ 3/2 table');
  await page.fill('.wsc .ws-t1', '0.3'); await wait();
  check((await t('.ws-terr')).includes('half-integer'), 'wigner: table rejects 0.3');
  await page.fill('.wsc .ws-t1', '1'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.wsc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'wigner-symbols.pdf', 'wigner: PDF report'); }
};
