// #T1280 Series lab
export const path = '/science/series-lab/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/series-lab/`); await page.waitForTimeout(900);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  // default 1/n^2: converges, pi^2/6
  const v = await txt('.sl-verdict');
  check(v.includes('Converges (absolutely)') && v.includes('1.6449') && v.includes('π²/6'), `series-lab: 1/n^2 converges to pi^2/6 (${v.slice(0, 110)})`);
  check((await page.locator('.sl-test').count()) >= 5, 'series-lab: lists the tests with reasoning');
  // harmonic diverges
  await page.fill('.sl-term', '1/n'); await page.waitForTimeout(500);
  check((await txt('.sl-verdict')).includes('Diverges'), 'series-lab: harmonic series diverges');
  // alternating harmonic is conditional, sum ln 2
  await page.fill('.sl-term', '(-1)^(n+1)/n'); await page.waitForTimeout(500);
  const alt = await txt('.sl-verdict');
  check(alt.includes('conditionally') && alt.includes('0.6931'), `series-lab: alternating harmonic converges conditionally to 0.6931 (${alt.slice(0, 100)})`);
  // bad input
  await page.fill('.sl-term', 'n+x+'); await page.waitForTimeout(300);
  check((await page.locator('.sl-err').isVisible()) && !(await txt('.sl')).includes('NaN'), 'series-lab: bad term gives a friendly message, no NaN');
  await page.fill('.sl-term', '1/(n-3)'); await page.fill('.sl-n0', '1'); await page.waitForTimeout(400);
  check((await txt('.sl-err')).includes('n = 3'), 'series-lab: undefined term at n = 3 is reported');
  // power series
  await page.click('[data-m="power"]'); await page.waitForTimeout(2500);
  const pr = await txt('.sl-pres');
  check(pr.includes('R ≈ 1') && pr.includes('pole'), `series-lab: 1/(1+x^2) has radius 1 with poles (${pr.slice(0, 120)})`);
  await page.fill('.sl-px', '1.5'); await page.waitForTimeout(300);
  check((await txt('.sl-pcheck')).includes('OUTSIDE'), 'series-lab: x = 1.5 is outside the disc');
  await page.selectOption('.sl-pex', 'sqrt(x)|0'); await page.waitForTimeout(2500);
  check((await txt('.sl-pres')).includes('No power series'), 'series-lab: sqrt(x) about 0 has no Taylor series');
  // broken
  await page.click('[data-m="broken"]'); await page.waitForTimeout(600);
  await page.selectOption('.sl-bex', 'nat'); await page.waitForTimeout(800);
  const bt = await txt('.sl-btable');
  check(bt.includes('−1/12') && (await txt('.sl-bwhy')).includes('not a sum') === false || (await txt('.sl-bwhy')).includes('regularisation'), `series-lab: 1+2+3 table shows -1/12 and the honest explanation`);
};
