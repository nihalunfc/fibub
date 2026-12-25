// #T2091 Compressed sensing
export const path = '/science/compressed-sensing/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/compressed-sensing/`); await page.waitForTimeout(2000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.cs-ex', String(i)); await page.waitForTimeout(500); };
  const row = async (name) => { const t = await txt('.cs-tbl'); const m = t.match(new RegExp(name + '(< 0\\.01%|[\\d.]+%)')); return m ? m[1] : null; };
  const val = (s) => (s === '< 0.01%' ? 0 : parseFloat(s));
  // 1. five spikes from 28 measurements: L1 and OMP exact, least squares smeared
  const l1 = await row('L1 \\(basis pursuit\\)'), ls = await row('Least squares'), om = await row('Greedy \\(OMP\\)');
  check(val(l1) < 0.01 && val(om) < 0.01 && val(ls) > 50, `compressed-sensing: L1 ${l1}, OMP ${om}, least squares ${ls}`);
  const ink = await page.evaluate(() => { const c = document.querySelector('.cs-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 120 && d[i + 1] < 120 && d[i + 2] < 120) k++; return k; });
  check(ink > 200, `compressed-sensing: stems painted (${ink} dark pixels)`);
  check((await txt('.cs-say')).includes('= 25') && (await txt('.cs-say')).includes('above it'), 'compressed-sensing: rule of thumb 25 for k = 5, n = 64');
  // 2. method buttons change the legend
  await page.click('.cs-meth button[data-m="ls"]'); check((await txt('.cs-legend')).includes('Least squares'), 'compressed-sensing: method switch');
  // 3. cosine example shows the time-domain plot and recovers
  await ex(3); check(val(await row('L1 \\(basis pursuit\\)')) < 0.01 && await page.locator('.cs-tcv').isVisible(), 'compressed-sensing: smooth signal recovered from 24 random samples');
  // 4. noise: LASSO error in the noise ballpark and slider visible
  await ex(5); const e5 = val(await row('L1 \\(basis pursuit\\)')); check(e5 > 0.5 && e5 < 12 && await page.locator('.cs-lam').isVisible(), `compressed-sensing: 5% noise gives L1 error ${e5}%`);
  // 5. broken cases fail
  await ex(7); check(val(await row('L1 \\(basis pursuit\\)')) > 50 && (await txt('.cs-say')).includes('below it'), 'compressed-sensing: too few measurements fails');
  await ex(8); check(val(await row('L1 \\(basis pursuit\\)')) > 50 && (await txt('.cs-say')).includes('looks dense'), 'compressed-sensing: wrong basis fails');
  await ex(9); check(val(await row('L1 \\(basis pursuit\\)')) > 50 && (await txt('.cs-say')).includes('averaging'), 'compressed-sensing: block averaging fails');
  await ex(10); check(val(await row('Greedy \\(OMP\\)')) > 50, 'compressed-sensing: evenly spaced samples fail');
  await ex(11); check(val(await row('L1 \\(basis pursuit\\)')) > 50, 'compressed-sensing: dense signal fails');
  // 6. sliders: raising m to 60 rescues the too-few case
  await ex(7); await page.fill('.cs-m', '60'); await page.dispatchEvent('.cs-m', 'input'); check(val(await row('L1 \\(basis pursuit\\)')) < 0.01, 'compressed-sensing: m = 60 recovers six spikes');
  await page.selectOption('.cs-n', '32'); await page.waitForTimeout(300); check((await page.inputValue('.cs-m')) === '32' || +(await page.inputValue('.cs-m')) <= 32, 'compressed-sensing: m is capped at n');
  // 7. two dimensions: at 70 degrees L1 finds the spike, at 20 degrees it finds the wrong corner
  await page.locator('.cs-2d').scrollIntoViewIfNeeded(); check((await txt('.cs-2say')).includes('recovery worked'), `compressed-sensing: 70 degrees recovers (${await txt('.cs-2say')})`);
  await page.fill('.cs-ang', '20'); await page.dispatchEvent('.cs-ang', 'input'); check((await txt('.cs-2say')).includes('wrong spike'), 'compressed-sensing: 20 degrees finds the wrong spike');
  await page.click('.cs-pseg button[data-p="2"]'); check((await txt('.cs-2say')).includes('smeared'), 'compressed-sensing: L2 ball gives a smeared point');
  await page.click('.cs-pseg button[data-p="1"]'); await page.fill('.cs-ang', '45'); await page.dispatchEvent('.cs-ang', 'input'); check((await txt('.cs-2say')).includes('not unique'), 'compressed-sensing: 45 degrees ties');
  // 8. phase transition map
  await page.click('.cs-pt1'); await page.waitForFunction(() => document.querySelector('.cs-psay').textContent.startsWith('Done'), null, { timeout: 60000 });
  const cell = async (i, j) => { const b = await page.locator('.cs-pcv').boundingBox(); const L = 40, B = 34, cw = (360 - L - 8) / 9, ch = (360 - B - 8) / 9; await page.mouse.click(b.x + ((L + (i + 0.5) * cw) / 360) * b.width, b.y + ((8 + (8 - j + 0.5) * ch) / 360) * b.height); return txt('.cs-psay'); };
  await page.locator('.cs-pcv').scrollIntoViewIfNeeded(); const good = await cell(8, 0), bad = await cell(0, 8);
  check(good.includes('100%') && bad.includes('0%') && !bad.includes('100%'), `compressed-sensing: map corners (${good} / ${bad})`);
  // 9. single-pixel camera
  await page.locator('.cs-spc').scrollIntoViewIfNeeded(); const sp = await txt('.cs-spsay'); const eL1 = sp.includes('L1 error < 0.01%') ? 0 : 99;
  check(sp.includes('14 non-zero') && eL1 < 0.01, `compressed-sensing: rectangles in Haar wavelets recovered from 110 readings (${sp.slice(0, 160)})`);
  await page.selectOption('.cs-pb', 'pixels'); await page.waitForTimeout(300); check(parseFloat((await txt('.cs-spsay')).match(/L1 error ([\d.]+)%/)[1]) > 30, 'compressed-sensing: rectangles are not sparse in pixels');
  await page.selectOption('.cs-pic', 'stars'); await page.waitForTimeout(300); check((await txt('.cs-spsay')).includes('10 non-zero') && /L1 error (< 0\.01|0\.0\d)/.test(await txt('.cs-spsay')), 'compressed-sensing: ten bright pixels recovered in pixel basis');
  check(!(await txt('.cs')).includes('NaN'), 'compressed-sensing: no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.cs-png')]); check(dl.suggestedFilename().endsWith('.png'), 'compressed-sensing: PNG downloads');
};
