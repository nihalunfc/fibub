// #T1366 Gröbner bases
export const path = '/science/groebner-bases/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/groebner-bases/`);
  const t = (c) => page.textContent('.gbb ' + c);
  const done = async () => { await page.waitForFunction(() => { const s = document.querySelector('.gbb .gb-status'); return s && s.textContent === ''; }, null, { timeout: 60000 }); await page.waitForTimeout(300); };
  await page.waitForSelector('.gbb .gb-line', { timeout: 60000 }); await done();
  check((await t('.gb-sections')).includes('z³ - 1 = 0') && (await t('.gb-facts')).includes('6'), 'groebner: default cyclic-3 basis z³ − 1 and 6 solutions');
  check((await t('.gb-sections')).includes('Solutions (all complex roots, 6)'), 'groebner: six complex solutions listed');
  await page.selectOption('.gbb .gb-preset', 'cusp'); await done();
  check((await t('.gb-sections')).includes('x³ - y² = 0'), 'groebner: cusp implicit equation');
  await page.selectOption('.gbb .gb-preset', 'member'); await done();
  check((await t('.gb-sections')).includes('remainder = 0') && (await t('.gb-facts')).includes('Yes'), 'groebner: x⁴ is in the ideal');
  await page.selectOption('.gbb .gb-preset', 'fp'); await done();
  check((await t('.gb-sections')).includes('8 points'), 'groebner: 8 points of the circle over F₇');
  await page.selectOption('.gbb .gb-preset', 'cyclic4'); await done();
  check((await t('.gb-facts')).includes('Dimension1') && (await t('.gb-sections')).includes('Hilbert polynomial'), 'groebner: cyclic-4 has dimension 1');
  await page.fill('.gbb .gb-eqs', 'x^2 + y/z'); await done();
  check(await page.isVisible('.gbb .gb-err') && (await t('.gb-err')).includes('only divide by a number'), 'groebner: friendly message for division by a variable');
  await page.fill('.gbb .gb-eqs', 'x^2 + y^2 - 1'); await page.selectOption('.gbb .gb-field', 'p'); await page.fill('.gbb .gb-p', '12'); await done();
  check((await t('.gb-err')).includes('not a prime'), 'groebner: friendly message for a non-prime modulus');
  await page.selectOption('.gbb .gb-preset', 'circle'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gbb .gb-csv')]); const f = OUT + 'gb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'index,polynomial' && r.length === 3, 'groebner: CSV of the basis'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gbb .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'groebner-bases.pdf', 'groebner: PDF report'); }
};
