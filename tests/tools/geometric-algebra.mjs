// #T2039 Geometric algebra
export const path = '/science/geometric-algebra/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.gan ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/geometric-algebra/`); await page.waitForTimeout(1500);
  { const t = await txt('.ga-facts'); check(t.includes('8 − 9e12 − 10e13 + 7e23'), `ga: default product a b = 8 - 9e12 - 10e13 + 7e23 (${t.slice(0, 80)})`); }
  { const t = await txt('.ga-mat'); check(t.includes('i') || t.length > 10, 'ga: Pauli matrix form shown'); }
  // rotor example
  await page.selectOption(R + '.ga-ex', '1'); await page.waitForTimeout(500);
  { const t = await txt('.ga-facts'); check(t.startsWith('Result') && t.includes('e2'), `ga: rotor turns e1 into e2 (${t.slice(0, 60)})`); }
  { const t = await txt('.ga-rfacts'); check(t.includes('(0, 1, 0)') || t.includes('(0, 1,'), `ga: rotor demo rotates (1,0,0) by 90 degrees about z (${t.slice(-160)})`); }
  // own expression, edge cases
  await page.fill(R + '.ga-in', 'e12 * e12'); await page.waitForTimeout(500);
  check((await txt('.ga-facts')).includes('−1') && (await page.inputValue(R + '.ga-ex')) === 'own', 'ga: e12 squared is -1');
  await page.fill(R + '.ga-in', 'e5 + 1'); await page.waitForTimeout(500);
  check((await txt('.ga-err')).includes('not a blade') && !(await page.textContent('body')).includes('NaN'), 'ga: unknown blade explained');
  await page.fill(R + '.ga-in', 'e1 / (1 + e1)'); await page.waitForTimeout(500);
  check((await txt('.ga-err')).includes('no inverse'), 'ga: division by a zero divisor explained');
  // conformal algebra
  await page.selectOption(R + '.ga-alg', 'cga3'); await page.waitForTimeout(600);
  { const t = await txt('.ga-facts'); check(t.includes('−12.5'), `ga: conformal distance A.B = -12.5 for d = 5 (${t.slice(0, 60)})`); }
  await page.selectOption(R + '.ga-alg', 'cl13'); await page.waitForTimeout(600);
  { const t = await txt('.ga-mat'); check(t.length > 20, 'ga: Dirac matrix form shown'); }
  { await page.locator(R + '.ga-csv').scrollIntoViewIfNeeded(); const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.ga-csv')]); const f = OUT + 'ga.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0] === 'blade,grade,coefficient' && rows.length >= 2, 'ga: coefficients CSV'); }
  await page.selectOption(R + '.ga-alg', 'cl30'); await page.waitForTimeout(500);
  { await page.locator(R + '.dl [data-f=png]').scrollIntoViewIfNeeded(); const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'geometric-algebra.png', 'ga: report image download'); }
};
