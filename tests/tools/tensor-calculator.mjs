// #T1299 Tensor calculator
export const path = '/science/tensor-calculator/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/tensor-calculator/`);
  const t = (c) => page.textContent('.tcc ' + c), done = async () => { await page.waitForFunction(() => { const s = document.querySelector('.tcc .tc-status'); return s && s.textContent === ''; }, null, { timeout: 60000 }); await page.waitForTimeout(400); };
  await page.waitForSelector('.tcc .tc-K .tc-eq', { timeout: 60000 }); await done();
  check((await t('.tc-K')).includes('48') && (await t('.tc-K')).includes('6'), 'tensor: default Schwarzschild shows the Kretschmann scalar 48M²/r⁶');
  check((await t('.tc-check')).startsWith('Checked numerically'), 'tensor: result checked numerically');
  check((await t('.tc-notes')).includes('Ricci tensor is zero') && (await page.locator('.tcc .tc-gam .tc-eq').count()) === 9, 'tensor: vacuum note and 9 non-zero Christoffel symbols');
  await page.selectOption('.tcc .tc-preset', 'sphere'); await done();
  check((await page.locator('.tcc .tc-sc .tc-eq').textContent()).includes('2') && (await t('.tc-sc')).includes('a'), 'tensor: 2-sphere Ricci scalar 2/a²');
  await page.selectOption('.tcc .tc-preset', 'flrw'); await done();
  check((await t('.tc-sc')).includes('a'), 'tensor: FLRW with a(t) works') ;
  await page.selectOption('.tcc .tc-preset', 'polar'); await done();
  check((await t('.tc-riem')).includes('flat') && (await t('.tc-notes')).includes('flat'), 'tensor: polar plane is flat');
  await page.selectOption('.tcc .tc-preset', 'desitter'); await done();
  check((await t('.tc-notes')).includes('Einstein space'), 'tensor: de Sitter is an Einstein space');
  await page.selectOption('.tcc .tc-preset', 'regular'); await done();
  check(await page.isHidden('.tcc .tc-err') && (await t('.tc-sc')).includes('7') && (await t('.tc-check')).startsWith('Checked numerically'), 'tensor: fractional powers M^(2/3) give the Ricci scalar of the regular black hole');
  await page.fill('.tcc .tc-coords', 'x, y'); await page.fill('.tcc .tc-metric', '1, x^(1/17)'); await done();
  check((await t('.tc-err')).includes('denominator up to 12'), 'tensor: an unsupported fractional power gives a plain message');
  await page.fill('.tcc .tc-coords', 'x, y'); await page.fill('.tcc .tc-metric', '1, 1/0'); await done();
  check(await page.isVisible('.tcc .tc-err') && (await t('.tc-err')).includes('Division by zero'), 'tensor: friendly message for 1/0');
  await page.fill('.tcc .tc-metric', '1, foo(r)'); await page.fill('.tcc .tc-coords', 'x, y'); await done();
  check((await t('.tc-err')).length > 5, 'tensor: friendly message for an unknown function');
  await page.fill('.tcc .tc-coords', 'x, y'); await page.selectOption('.tcc .tc-full', 'f'); await page.fill('.tcc .tc-metric', '1, x\n x, 1+x^2'); await done();
  check(await page.isHidden('.tcc .tc-err') && (await t('.tc-check')).startsWith('Checked numerically'), 'tensor: full symmetric matrix input');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tcc .tc-csv')]); const f = OUT + 'tc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].includes('expression') && r.length > 3, 'tensor: CSV of components'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.tcc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'tensor-calculator.pdf', 'tensor: PDF report'); }
};
