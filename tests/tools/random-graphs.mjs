// #T1806 Random graphs
export const path = '/science/random-graphs/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/random-graphs/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(`.rg ${s}`)) || '').trim();
  const ex = async (label) => { await page.selectOption('.rg .rg-ex', { label }); await page.waitForTimeout(700); };
  // default: G(300, 1.5): the giant is theory 58.28% of the vertices
  let f = await txt('.rg-facts');
  check(f.includes('theory 58.28%') && f.includes('Largest piece') && (await txt('.rg-verdict')).includes('Above c = 1'), `random-graphs: default c = 1.5 shows theory 58.28% (${f.slice(0, 120)})`);
  const got = Number((await txt('.rg-facts')).match(/Largest piece(\d+) \(/)?.[1]);
  check(got > 100 && got < 250, `random-graphs: simulated giant is near 175 (${got})`);
  // c = 3 via the typed box: 94.05%
  await page.fill('.rg .rg-c', '3'); await page.waitForTimeout(700);
  check((await txt('.rg-facts')).includes('theory 94.05%'), 'random-graphs: c = 3 gives theory 94.05%');
  // below 1: no giant
  await page.fill('.rg .rg-c', '0.5'); await page.waitForTimeout(700);
  check((await txt('.rg-verdict')).includes('Below c = 1') && (await txt('.rg-facts')).includes('theory: none'), 'random-graphs: c = 0.5 has no giant');
  // the graph picture is painted and tapping a vertex reads it
  await page.locator('.rg .rg-cv').scrollIntoViewIfNeeded();
  const px = await page.evaluate(() => { const c = document.querySelector('.rg-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200) k++; return k; });
  check(px > 200, `random-graphs: the graph is drawn (${px} dark pixels)`);
  // bad input never shows NaN
  await page.fill('.rg .rg-n', '1'); await page.waitForTimeout(700);
  check((await txt('.rg-err')).includes('kept between') && !(await page.textContent('.rg')).includes('NaN'), 'random-graphs: n = 1 is kept in range with a message and no NaN');
  await page.fill('.rg .rg-n', '300'); await page.fill('.rg .rg-c', ''); await page.waitForTimeout(700);
  check(!(await page.textContent('.rg')).includes('NaN') && !(await page.textContent('.rg')).includes('Infinity'), 'random-graphs: a blank c never shows NaN');
  // small world: ring lattice clustering 3(k-2)/4(k-1) = 0.6 for k = 6, path about n/2k
  await ex('Ring lattice (β = 0): clustered but long paths');
  f = await txt('.rg-facts');
  check(f.includes('Clustering C0.6') && f.includes('ring 0.6'), `random-graphs: ring lattice k = 6 clustering 0.6 (${f.slice(0, 160)})`);
  await ex('Small world (β about 0.05): short paths, still clustered');
  const L = Number((await txt('.rg-facts')).match(/Average path L([\d.]+)/)?.[1]), C = Number((await txt('.rg-facts')).match(/Clustering C([\d.]+)/)?.[1]);
  check(L < 9 && C > 0.4, `random-graphs: small world has short paths (L ${L}) and high clustering (C ${C})`);
  check((await txt('.rg-ch')).includes('Path length and clustering'), 'random-graphs: the beta curve is drawn');
  // preferential attachment
  await ex('Rich get richer (m = 2): hubs appear');
  f = await txt('.rg-facts');
  check(f.includes('Smallest degree2') && f.includes('Fitted exponent'), `random-graphs: BA smallest degree is m = 2 (${f.slice(0, 140)})`);
  // configuration model
  await ex('Chosen degrees: Poisson with mean 3 (matches G(n, p))');
  const pr = (await txt('.rg-facts')).match(/predicted ([\d.]+)%/)?.[1];
  check(Number(pr) > 88 && Number(pr) < 97, `random-graphs: Poisson 3 predicts a giant near 94% from the sampled degrees (${pr})`);
  // broken: all degrees 2
  await ex('Broken: every vertex has degree 2 (no giant, only loops)');
  check((await txt('.rg-verdict')).includes('no giant piece') && (await txt('.rg-why')).includes('Molloy'), 'random-graphs: all-degree-2 graph has no giant and is explained');
  // broken: critical point and the scaling experiment
  await ex('Broken: exactly c = 1, the largest piece is about n^(2/3) and jumps around');
  check((await txt('.rg-verdict')).includes('critical point'), 'random-graphs: c = 1 is called the critical point');
  await page.waitForFunction(() => document.querySelector('.rg-chartnote')?.textContent.includes('Log-log slopes'), null, { timeout: 40000 });
  const note = await txt('.rg-chartnote'); const s1 = Number(note.match(/c = 1: slope ([\d.]+)/)?.[1]), s2 = Number(note.match(/c = 2: slope ([\d.]+)/)?.[1]);
  check(s1 > 0.45 && s1 < 0.9 && s2 > 0.9, `random-graphs: scaling slopes: c = 1 is about 2/3 (${s1}), c = 2 is about 1 (${s2})`);
  // connectivity experiment
  await ex('Connectivity threshold: p = ln n / n');
  await page.selectOption('.rg .rg-exp', 'conn'); await page.click('.rg .rg-run'); await page.waitForFunction(() => document.querySelector('.rg-chartnote')?.textContent.includes('120 random graphs'), null, { timeout: 40000 });
  check((await txt('.rg-facts')).includes('37') || (await txt('.rg-facts')).includes('x = 0'), 'random-graphs: at c = ln n the connected chance is about 37%');
  // CSV download
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rg .rg-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'random-graphs: chart CSV downloads');
  // large n: no drawing but numbers, and no sideways scroll
  await ex('Chosen degrees: power law with γ = 2.5, 5000 vertices');
  check(await page.locator('.rg .rg-cv').isHidden() && (await txt('.rg-legend')).includes('only the numbers'), 'random-graphs: 5000 vertices are shown as numbers and curves only');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'random-graphs: fits 375 px');
  await ex('Rich get richer (m = 2): hubs appear'); await page.locator('.rg .rg-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/h3/') + 'random-graphs-375.png' });
};
