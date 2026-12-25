// #T1365 Constant finder
export const path = '/science/constant-finder/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/constant-finder/`);
  const t = (c) => page.textContent('.cfd ' + c);
  const done = async () => { await page.waitForFunction(() => { const s = document.querySelector('.cfd .cf-status'); return s && s.textContent === ''; }, null, { timeout: 60000 }); await page.waitForTimeout(300); };
  await page.waitForSelector('.cfd .cf-best', { state: 'visible', timeout: 60000 }); await done();
  check((await t('.cf-best')) === 'x = π²/6', 'constant-finder: default ζ(2) is π²/6');
  check((await t('.cf-honest')).includes('Digits used') && (await t('.cf-tab')).includes('strong'), 'constant-finder: honesty line and verdict');
  await page.selectOption('.cfd .cf-preset', 'cbrt2'); await done();
  check((await t('.cf-alg')).includes('x³') && (await t('.cf-alg')).includes('degree 3'), 'constant-finder: 1 + cube root of 2 is algebraic of degree 3');
  await page.selectOption('.cfd .cf-preset', 'random'); await done();
  check((await t('.cf-best')).includes('No simple formula'), 'constant-finder: random digits find nothing');
  await page.selectOption('.cfd .cf-preset', 'e'); await done();
  check((await t('.cf-cfnote')).includes('continued fraction of e'), 'constant-finder: continued fraction of e recognised');
  await page.selectOption('.cfd .cf-preset', 'mix'); await done();
  await page.click('.cfd .cf-bgo'); await page.waitForFunction(() => document.querySelector('.cfd .cf-bout') && !document.querySelector('.cfd .cf-bout').hidden, null, { timeout: 30000 });
  check((await t('.cf-bout')).includes('G') && (await t('.cf-bout')).includes('same relation'), 'constant-finder: own basis finds 3G − 2 ln 2 + γ/5');
  await page.fill('.cfd .cf-in', '1.23'); await page.click('.cfd .cf-go'); await page.waitForTimeout(800);
  check(await page.isVisible('.cfd .cf-err') && (await t('.cf-err')).includes('at least 8 digits'), 'constant-finder: too few digits gives a friendly message');
  await page.fill('.cfd .cf-in', 'abc'); await page.click('.cfd .cf-go'); await page.waitForTimeout(800);
  check((await t('.cf-err')).includes('decimal'), 'constant-finder: text gives a friendly message');
  await page.selectOption('.cfd .cf-preset', 'phi'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cfd .cf-csv')]); const f = OUT + 'cf.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].includes('formula') && r.length >= 2, 'constant-finder: CSV of candidates'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cfd .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'constant-finder.pdf', 'constant-finder: PDF report'); }
};
