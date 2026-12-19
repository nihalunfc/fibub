// #T1448 Variogram kriging
export const path = '/science/variogram-kriging/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/variogram-kriging/`);
  await page.waitForFunction(() => document.querySelector('.vk .vk-f3')?.dataset.drawn, null, { timeout: 15000 });
  const txt = async (c) => (await page.textContent(c)).replace(/\s+/g, ' ').trim();
  const redraw = async (fn) => { const d = await page.getAttribute('.vk .vk-f1', 'data-drawn'); await fn(); await page.waitForFunction((d) => document.querySelector('.vk .vk-f1')?.dataset.drawn !== d, d, { timeout: 15000 }); };
  const type = (sel, v) => redraw(async () => { await page.fill(sel, v); await page.dispatchEvent(sel, 'input'); });
  const cells = (c, n) => page.evaluate(([c, n]) => [...document.querySelectorAll(`${c} tbody tr:nth-child(${n}) td`)].map((td) => td.textContent).join(' | '), [c, n]);
  const factOf = (c, name) => page.evaluate(([c, name]) => [...document.querySelectorAll(`${c} div`)].find((d) => d.querySelector('dt').textContent === name)?.querySelector('dd').childNodes[0].textContent, [c, name]);

  // The example data: the spherical model wins, with the fit and the kriging of the worked example.
  check((await txt('.vk .vk-big')) === 'Spherical: nugget 2214 ppm², sill 10665 ppm², range 192.6 m', 'variogram-kriging: example fit ' + (await txt('.vk .vk-big')));
  check((await txt('.vk .vk-vhelp')).startsWith('60 samples over 411 × 412 m; the two furthest apart are 526 m. 1,770 pairs in all, 1,136 of them inside the lags (634 left out)'), 'variogram-kriging: pair counts and suggested lags');
  // Model column: spherical 2214 + 8450 × (1.5 × 11.32/192.6 − 0.5 × (11.32/192.6)³) = 2958 (worked by hand, 2026-12-19).
  check((await cells('.vk .vk-ltab', 1)) === '0 | 20 | 11.32 | 13 | 2328 | 2958', 'variogram-kriging: first lag row');
  check((await cells('.vk .vk-ftab', 1)).startsWith('Spherical | 2214 | 8450 | 10665 | 192.6'), 'variogram-kriging: three models compared');
  check((await txt('.vk .vk-kbig')) === '998.32 ppm ± 70 ppm at (250, 200)', 'variogram-kriging: kriging at the example point');
  check((await factOf('.vk .vk-kfacts', 'Weights add up to')) === '1.000000', 'variogram-kriging: the weights sum to 1');
  check((await txt('.vk .vk-cbig')) === 'RMSE 72.35 ppm, r = 0.698, mean standardised squared error 0.973', 'variogram-kriging: cross-validation');
  check((await txt('.vk .vk-ghelp')).startsWith('40 × 40 = 1,600 grid nodes'), 'variogram-kriging: grid kriged');

  // Exactness: kriging on a sample gives that sample back with no error.
  await page.fill('.vk .vk-px', '211'); await type('.vk .vk-py', '385');
  check((await txt('.vk .vk-kbig')) === '950 ppm ± 0 ppm at (211, 385)', 'variogram-kriging: exact at a sample');
  check(/^0( ppm²)?$/.test((await factOf('.vk .vk-kfacts', 'Kriging variance')).trim()), 'variogram-kriging: zero kriging variance at a sample');
  await page.fill('.vk .vk-px', '250'); await type('.vk .vk-py', '200');

  // Picking a model by hand, and pinning a parameter.
  await redraw(() => page.selectOption('.vk .vk-model', 'exponential'));
  check((await txt('.vk .vk-big')).startsWith('Exponential: nugget 0 ppm², sill 11170 ppm²'), 'variogram-kriging: exponential chosen by hand');
  await type('.vk .vk-nug', '1500');
  check((await factOf('.vk .vk-facts', 'Nugget')) === '1500 ppm²', 'variogram-kriging: a pinned nugget is used as given');
  await type('.vk .vk-range', '180');
  check((await factOf('.vk .vk-facts', 'Range')) === '180 m', 'variogram-kriging: a pinned range is used as given');
  await page.fill('.vk .vk-nug', ''); await page.fill('.vk .vk-range', '');
  await redraw(() => page.selectOption('.vk .vk-model', 'best'));

  // Fewer neighbours changes the estimate and shortens the weights table.
  await type('.vk .vk-maxp', '4');
  check((await page.$$eval('.vk .vk-wtab tbody tr', (r) => r.length)) === 4, 'variogram-kriging: nearest-samples limit');
  await type('.vk .vk-maxp', '16');

  // A directional variogram keeps fewer pairs.
  await redraw(() => page.selectOption('.vk .vk-dir', 'dir'));
  check(await page.isVisible('.vk .vk-az') && /\(\d[\d,]* left out\)/.test(await txt('.vk .vk-vhelp')), 'variogram-kriging: directional variogram leaves pairs out');
  await redraw(() => page.selectOption('.vk .vk-dir', 'omni'));

  // A lag table pasted straight in: no samples, so no kriging.
  await redraw(() => page.click('.vk .vk-mode button[data-m=lags]'));
  check((await page.isHidden('.vk .vk-kcard')) && (await page.isHidden('.vk .vk-vcard')) && (await page.$$eval('.vk .vk-ltab tbody tr', (r) => r.length)) === 8, 'variogram-kriging: a pasted lag table fits a model on its own');
  await redraw(() => page.click('.vk .vk-mode button[data-m=pts]'));

  // Bad data is reported and the results hide.
  await page.fill('.vk .vk-data', '10 20\nnonsense'); await page.dispatchEvent('.vk .vk-data', 'input'); await page.waitForTimeout(500);
  check((await txt('.vk .vk-err')).startsWith('Paste at least three samples') && (await page.isHidden('.vk .vk-mcard')), 'variogram-kriging: too little data is reported');
  await type('.vk .vk-data', '0 0 1\n0 2 3\n2 0 5\n2 2 7');
  check((await txt('.vk .vk-big')).length > 0 && (await page.isVisible('.vk .vk-kcard')), 'variogram-kriging: four samples are enough');

  // The report downloads.
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.vk .dl [data-f=pdf]')]); check(d.suggestedFilename() === 'variogram-kriging.pdf', 'variogram-kriging: report PDF'); }
};
