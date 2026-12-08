// #T1960 Bloom filters
export const path = '/science/bloom-filters/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/bloom-filters/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.bf-ex', id); await page.waitForTimeout(1200); };
  // default: 3 words, k = 3: 9 bits set; the grape lookup says definitely not in
  let f = await txt('.bf-facts');
  check(f.includes('Words added3') && f.includes('Bits set9 of 64'), `bloom-filters: 3 words set 9 bits of 64 (${f.slice(0, 100)})`);
  check((await txt('.bf-res')).includes('definitely not in'), `bloom-filters: grape is definitely not in (${await txt('.bf-res')})`);
  await page.fill('.bf-q', 'apple'); await page.click('.bf-look');
  check((await txt('.bf-res')).includes('probably in') && (await txt('.bf-res')).includes('it was added'), 'bloom-filters: apple is probably in');
  // formula: 1000 items, 9586 bits, k = 7 -> 1.003%
  await pick('tuned'); f = await txt('.bf-facts');
  check(f.includes('formula1%') && f.includes('Best k6.64') && f.includes('whole number: 7'), `bloom-filters: tuned filter 1% and best k 6.64 (${f.slice(0, 400)})`);
  const m = f.match(/Measured([0-9.]+)%/); check(m && parseFloat(m[1]) > 0.5 && parseFloat(m[1]) < 1.6, `bloom-filters: measured rate near 1% (${m && m[1]})`);
  // k = 1: 100 items in 1000 bits: 9.52%
  await pick('k1'); f = await txt('.bf-facts'); check(f.includes('9.52%'), `bloom-filters: k = 1 formula 9.52% (${f.slice(0, 300)})`);
  // broken: overfilled
  await pick('over'); f = await txt('.bf-facts');
  check(f.includes('formula97.') && (await txt('.bf-why')).includes('Broken'), `bloom-filters: overfilled filter rate near 100% (${f.slice(0, 300)})`);
  // broken: delete from a plain filter loses another word
  await pick('delete'); check((await txt('.bf-res')).includes('definitely not in') && (await txt('.bf-res')).includes('hen'), `bloom-filters: removing cat loses hen (${(await txt('.bf-res')).slice(0, 200)})`);
  // counting filter removes safely
  await pick('counting'); check((await txt('.bf-res')).includes('Every other word is still found'), `bloom-filters: counting filter keeps the rest (${await txt('.bf-res')})`);
  await page.fill('.bf-q', 'cat'); await page.click('.bf-look'); check((await txt('.bf-res')).includes('definitely not in'), 'bloom-filters: cat is gone after removal');
  // count-min: never too low; "the" counted 5 times
  await pick('cm'); f = await txt('.cm-facts'); const t = await txt('.cm-tab tbody');
  check(f.includes('Too low0') && t.startsWith('the55'), `bloom-filters: count-min never too low, "the" = 5 (${t.slice(0, 80)})`);
  check(f.includes('Words counted13') && f.includes('0.1699') || f.includes('0.17'), `bloom-filters: bound e/w = 0.17 (${f.slice(0, 200)})`);
  await pick('cmnarrow'); check((await txt('.cm-facts')).includes('Too low0') && !(await txt('.cm-tab')).includes('exact exact exact exact'), 'bloom-filters: narrow count-min overcounts');
  // HLL
  await pick('hll4'); f = await txt('.hl-facts'); check(f.includes('Typical error26%') && f.includes('True distinct1,000') , `bloom-filters: p = 4 typical error 26% (${f.slice(0, 200)})`);
  await pick('hll'); await page.waitForTimeout(2500); f = await txt('.hl-facts');
  check(f.includes('Typical error3.25%'), `bloom-filters: p = 10 typical error 3.25% (${f.slice(0, 120)})`);
  const est = parseInt((await txt('.hl-res')).match(/estimate is ([0-9,]+)/)[1].replace(/,/g, '')); check(est > 9000 && est < 11000, `bloom-filters: HLL estimate ${est} near 10,000`);
  check((await txt('.hl-tnote')).includes('theory 3.25%'), `bloom-filters: trials note (${await txt('.hl-tnote')})`);
  await pick('hllsmall'); check((await txt('.hl-res')).includes('empty registers'), 'bloom-filters: small-range fix is announced');
  // planner: 1 million items at 1%: 9.585 bits per item, 7 hashes, 1.14 MB
  check((await txt('.pl-facts')).includes('9.585') && (await txt('.pl-facts')).includes('Hash functions7'), `bloom-filters: planner 9.585 bits and k = 7 (${(await txt('.pl-facts')).slice(0, 140)})`);
  await page.fill('.pl-p', '0'); await page.waitForTimeout(600); check(await page.locator('.pl-err').isVisible() && !(await txt('.bf')).includes('NaN'), 'bloom-filters: rate 0 gives a message');
  // bad inputs
  await page.click('.bf-tabs [data-t="bloom"]'); await page.fill('.bf-m', '3'); await page.waitForTimeout(700); check(await page.locator('.bf-err').isVisible(), 'bloom-filters: 3 bits gives a message');
  await pick('small');
  // tap a bit and charts painted
  await page.locator('.bf-grid-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.bf-grid-cv').boundingBox(); await page.mouse.click(b.x + 5, b.y + 5); await page.waitForTimeout(200);
  check((await txt('.bf-read')).startsWith('Bit 0'), `bloom-filters: tapping a bit reads it (${await txt('.bf-read')})`);
  const painted = await page.evaluate(() => ['.bf-grid-cv', '.bf-c1', '.bf-c2'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 160) set.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return set.size; }));
  check(painted.every((n) => n >= 3), `bloom-filters: bit grid and two charts painted (${painted})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bf-png')]); check(dl.suggestedFilename().endsWith('.png'), 'bloom-filters: PNG downloads');
  await page.screenshot({ path: '/tmp/j3/bloom-filters-375.png' });
};
