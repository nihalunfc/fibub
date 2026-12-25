// #T1773 Isotope mixing
export const path = '/science/isotope-mixing-model/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/isotope-mixing-model/`); await page.waitForSelector('.im .im-out:not([hidden]) .im-tab tbody tr', { timeout: 120000 });
  await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true, null, { timeout: 60000 });
  const t = (c) => page.textContent('.im ' + c);
  check((await t('.im-big')).includes('Exact solution') && (await t('.im-big')).includes('50.0 %') && (await t('.im-big')).includes('30.0 %') && (await t('.im-big')).includes('20.0 %'), 'isotope-mixing: the 3-source example is solved exactly: 50 / 30 / 20 % (' + (await t('.im-big')) + ')');
  check((await t('.im-tab')).includes('Bayesian') && (await t('.im-tab')).includes('With uncertainty'), 'isotope-mixing: table shows exact, propagated and Bayesian columns');
  check(await page.$eval('.im .im-fig', (c) => c.width > 0), 'isotope-mixing: biplot drawn');
  await page.click('.im .im-ex[data-ex="diet4"]'); await page.waitForTimeout(500);
  await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true && /Probable mix/.test(document.querySelector('.im-big')?.textContent || ''), null, { timeout: 60000 });
  check((await t('.im-big')).includes('Probable mix') && (await t('.im-tab')).includes('95 % interval'), 'isotope-mixing: 4 sources gives a Bayesian mix with intervals (' + (await t('.im-big')).slice(0, 90) + ')');
  await page.click('.im .im-opts summary'); await page.selectOption('.im .im-mode', 'feasible'); await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true && /feasible/i.test(document.querySelector('.im-tab thead')?.textContent || ''), null, { timeout: 60000 });
  check((await t('.im-tab')).includes('Feasible range'), 'isotope-mixing: feasible-solution method shows ranges');
  await page.click('.im .im-ex[data-ex="hydro"]'); await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true && /Exact/.test(document.querySelector('.im-big')?.textContent || ''), null, { timeout: 60000 });
  check((await t('.im-big')).includes('30.2 %'), 'isotope-mixing: one tracer, two sources: rain 30.2 % (' + (await t('.im-big')) + ')');
  await page.fill('.im .im-mix', '-30\n-31\n-29'); await page.waitForTimeout(1500);
  await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true, null, { timeout: 60000 });
  check((await t('.im-say')).includes('OUTSIDE'), 'isotope-mixing: a mixture outside the sources is flagged');
  await page.fill('.im .im-src', 'only one\t1\t0.1'); await page.waitForTimeout(1200);
  check((await t('.im-err')).includes('at least 2 sources'), 'isotope-mixing: one source gives a friendly message');
  await page.click('.im .im-ex[data-ex="diet3"]'); await page.waitForFunction(() => document.querySelector('.im-prog')?.hidden === true && /Exact/.test(document.querySelector('.im-big')?.textContent || ''), null, { timeout: 60000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.im .im-csv')]); const f = OUT + 'im.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Seagrass'), 'isotope-mixing: CSV download'); }
};
