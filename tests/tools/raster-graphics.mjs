// #T2055 Raster graphics
export const path = '/science/raster-graphics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/raster-graphics/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.rg-ex', String(i)); await page.waitForTimeout(500); };
  const fact = (label) => page.evaluate((l) => { for (const d of document.querySelectorAll('.rg-facts div')) if (d.querySelector('dt').textContent === l) return d.querySelector('dd').textContent.trim(); return ''; }, label);
  const info = () => page.evaluate(() => ({ ...window.__rg.info, mode: window.__rg.mode }));
  const dark = () => page.evaluate(() => { const d = document.querySelector('.rg-cv').getContext('2d').getImageData(0, 0, 720, 720).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 2] > d[i] + 40) k++; return k; });
  // default: Bresenham (1,2)-(18,9): 18 pixels (18 columns), decision variable table
  check((await fact('Pixels')).startsWith('18') && (await txt('.rg-tbl')).includes('step across'), `raster-graphics: Bresenham (1,2)-(18,9) draws 18 pixels (${await fact('Pixels')})`);
  check((await dark()) > 5000, 'raster-graphics: pixels are painted');
  check((await txt('.rg-tnote')).includes('2·7 − 17 = -3'), `raster-graphics: decision variable starts at 2dy - dx (${(await txt('.rg-tnote')).slice(0, 80)})`);
  // examples all work with no NaN
  const names = await page.locator('.rg-ex option').allTextContents();
  check(names.length >= 15 && names.filter((n) => n.startsWith('Broken')).length >= 4, `raster-graphics: ${names.length} examples with broken ones`);
  for (let i = 1; i < names.length; i++) { await ex(i); if (/NaN|undefined|Infinity/.test(await txt('.rg'))) check(false, `raster-graphics: example "${names[i]}" shows a bad value`); }
  // DDA vs Bresenham differ on ties: 8 of 17
  await ex(2); check((await fact('DDA differs from Bresenham')).startsWith('8'), `raster-graphics: DDA differs from Bresenham on 8 pixels (${await fact('DDA differs from Bresenham')})`);
  // circle r = 7 has 40 pixels
  await ex(4); check((await fact('Pixels')) === '40', `raster-graphics: midpoint circle of radius 7 has 40 pixels (${await fact('Pixels')})`);
  check((await txt('.rg-tbl')).includes('-6') && (await txt('.rg-tnote')).includes('1 − r = -6'), 'raster-graphics: circle decision variable starts at 1 - r');
  // ellipse
  await ex(5); check(parseInt(await fact('Pixels')) > 40, `raster-graphics: ellipse has pixels (${await fact('Pixels')})`);
  // pentagram: even-odd fewer than nonzero, winding 2
  await ex(7); { const i = await info(); check(i.ce < i.cn && (await fact('Winding at the middle')) === '2', `raster-graphics: pentagram even-odd ${i.ce} < nonzero ${i.cn}, winding 2`); }
  await page.selectOption('.rg-rule', 'nonzero'); await page.waitForTimeout(300); check((await txt('.rg-msg')).includes('Self-overlap'), 'raster-graphics: rule switch keeps the message');
  // nested squares same direction: nonzero = full square
  await ex(8); { const i = await info(); check(i.cn - i.ce > 20, `raster-graphics: same-direction nested squares differ (${i.ce} vs ${i.cn})`); }
  // flood fill: box stays inside, diamond leaks with 8-connectivity
  await ex(9); { const i = await info(); check(i.n4 === 64 && i.n8 === 64 && !i.edge, `raster-graphics: box fill gives 64 cells either way (${i.n4}, ${i.n8})`); }
  await ex(10); { const i = await info(); check(i.n8 > i.n4 && (await txt('.rg-msg')).includes('Leak'), `raster-graphics: 8-connected leaks through the diamond (${i.n4} vs ${i.n8})`); }
  await page.selectOption('.rg-conn', '4'); await page.waitForTimeout(300); check((await txt('.rg-msg')).includes('stayed inside'), 'raster-graphics: 4-connected stays inside the diamond');
  // tapping a wall cell toggles it
  await page.locator('.rg-cv').scrollIntoViewIfNeeded(); { const b = await page.locator('.rg-cv').boundingBox(); const w0 = (await info(), await page.evaluate(() => window.__rg.walls.reduce((a, v) => a + v, 0))); await page.mouse.click(b.x + b.width * (14.5 / 16), b.y + b.height * (1.5 / 16)); await page.waitForTimeout(300); const w1 = await page.evaluate(() => window.__rg.walls.reduce((a, v) => a + v, 0)); check(w1 === w0 + 1, `raster-graphics: tap draws a wall (${w0} to ${w1})`); }
  // supersampling errors shrink
  await ex(11); { const i = await info(); check(i.errs[0] > i.errs[1] && i.errs[1] > i.errs[2] && i.grey === 0, `raster-graphics: supersampling error falls (${i.errs.map((e) => e.toFixed(4)).join(', ')})`); }
  await page.selectOption('.rg-sn', '4'); await page.waitForTimeout(300); { const i = await info(); check(i.grey > 20, `raster-graphics: 16 samples gives in-between greys (${i.grey})`); }
  // triangles
  await ex(12); { const i = await info(); check(i.px > 50 && Math.abs(i.px - i.area) < i.area * 0.2, `raster-graphics: triangle pixels ${i.px} close to area ${i.area}`); }
  await ex(13); { const i = await info(); check(i.px === 0 && (await txt('.rg-msg')).includes('No pixel centre'), 'raster-graphics: thin triangle misses every pixel centre'); }
  await ex(14); { const i = await info(); check(i.gap === 10 && i.twice === 0, `raster-graphics: strict rule leaves 10 gaps (${i.gap})`); }
  await page.selectOption('.rg-trule', 'inclusive'); await page.waitForTimeout(300); { const i = await info(); check(i.twice === 10 && i.gap === 0, `raster-graphics: inclusive draws 10 pixels twice (${i.twice})`); }
  await page.selectOption('.rg-trule', 'topleft'); await page.waitForTimeout(300); { const i = await info(); check(i.twice === 0 && i.gap === 0 && i.px === 100, `raster-graphics: top-left draws each of 100 pixels once (${i.px})`); }
  // drag a corner changes the picture
  await ex(12); { const b = await page.locator('.rg-cv').boundingBox(); const before = (await info()).px; await page.mouse.move(b.x + b.width * (2 / 20), b.y + b.height * (2 / 20)); await page.mouse.down(); await page.mouse.move(b.x + b.width * (10 / 20), b.y + b.height * (10 / 20)); await page.mouse.up(); await page.waitForTimeout(300); check((await info()).px !== before, 'raster-graphics: dragging a corner changes the triangle'); }
  // tap a pixel to inspect
  await page.mouse.click((await page.locator('.rg-cv').boundingBox()).x + 300, (await page.locator('.rg-cv').boundingBox()).y + 100); await page.waitForTimeout(300);
  check((await txt('.rg-tbl')).includes('Edge function'), 'raster-graphics: tap shows the edge functions');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rg-png')]); check(dl.suggestedFilename().endsWith('.png'), 'raster-graphics: PNG downloads');
};
