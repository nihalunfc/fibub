// #T2050 Sorting networks
export const path = '/science/sorting-networks/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sorting-networks/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.sn-ex', id); await page.waitForTimeout(600); };
  // default: Batcher 8: 19 comparators, 6 layers, passes
  let f = await txt('.sn-facts');
  check(f.includes('Comparators (size)19') && f.includes('Layers (depth)6') && f.includes('Best known size19'), `sorting-networks: Batcher 8 has 19 rungs in 6 layers (${f.slice(0, 160)})`);
  check((await txt('.sn-zo')).includes('Passes all 256'), `sorting-networks: passes all 256 binary inputs (${await txt('.sn-zo')})`);
  // step through: values 5 2 9 1 7 3 8 6 end sorted
  for (let i = 0; i < 6; i++) await page.click('.sn-step');
  check((await txt('.sn-state')).includes('1 2 3 5 6 7 8 9') && (await txt('.sn-state')).includes('Sorted.'), `sorting-networks: ends sorted (${await txt('.sn-state')})`);
  // bitonic 8 = 24
  await pick('bitonic8'); check((await txt('.sn-facts')).includes('Comparators (size)24'), 'sorting-networks: bitonic 8 has 24 rungs');
  // Batcher 16: 63 / 10
  await pick('batcher16'); f = await txt('.sn-facts'); check(f.includes('Comparators (size)63') && f.includes('Layers (depth)10') && f.includes('Best known size60'), `sorting-networks: Batcher 16 has 63 rungs, depth 10 (${f.slice(0, 120)})`);
  // best 4: 5 and depth 3
  await pick('best4'); f = await txt('.sn-facts'); check(f.includes('Comparators (size)5') && f.includes('Layers (depth)3'), 'sorting-networks: best 4 wires is 5 rungs, depth 3');
  // broken: 8-wire minus a rung fails 10 of 256
  await pick('miss8'); let z = await txt('.sn-zo'); check(z.includes('Fails on 10 of 256') && (await txt('.sn-why')).includes('Broken'), `sorting-networks: broken 8-wire network fails 10 inputs (${z.slice(0, 120)})`);
  const share = await txt('.sn-zfacts'); const m = share.match(/Random lists sorted([0-9.]+)%/); check(m && parseFloat(m[1]) > 80 && parseFloat(m[1]) < 92, `sorting-networks: still sorts most random lists (${m && m[1]}%)`);
  await page.click('.sn-runfail'); check((await txt('.sn-state')).includes('NOT sorted'), `sorting-networks: failing input is left unsorted (${await txt('.sn-state')})`);
  // tap a rung to delete it: best4 then tap the last rung
  await pick('best4'); await page.locator('.sn-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.sn-cv').boundingBox();
  // layout: 3 layers, last column is the third; x0 = 34, dx = 20, wires y0 = 20, dy = 24; last rung joins wires 1 and 2
  await page.mouse.click(bb.x + 34 + 3 * 20 + 10, bb.y + 20 + 36); await page.waitForTimeout(300);
  check((await txt('.sn-zo')).includes('Fails on 2 of 16') && (await txt('.sn-facts')).includes('Comparators (size)4'), `sorting-networks: tapping the last rung breaks the 4-wire network (${await txt('.sn-zo')})`);
  await page.click('.sn-restore'); check((await txt('.sn-zo')).includes('Passes all 16'), 'sorting-networks: restoring fixes it');
  // errors and edge cases
  await page.fill('.sn-n', '40'); await page.waitForTimeout(300); check(await page.locator('.sn-err').isVisible(), 'sorting-networks: 40 wires gives a message');
  await page.fill('.sn-n', '2'); await page.waitForTimeout(400); check((await txt('.sn-facts')).includes('Comparators (size)1') && !(await txt('.sn')).includes('NaN'), 'sorting-networks: 2 wires is one rung');
  await pick('oet8'); check((await txt('.sn-facts')).includes('Layers (depth)8'), 'sorting-networks: odd-even transposition has depth 8');
  await pick('short8'); check((await txt('.sn-zo')).includes('Fails on 3 of 256'), `sorting-networks: 7 rounds fail 3 inputs (${await txt('.sn-zo')})`);
  const painted = await page.evaluate(() => ['.sn-cv', '.sn-ch'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 160) set.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return set.size; }));
  check(painted.every((n) => n >= 3), `sorting-networks: network and chart painted (${painted})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sn-png')]); check(dl.suggestedFilename().endsWith('.png'), 'sorting-networks: PNG downloads');
  await page.screenshot({ path: '/tmp/k1/sorting-networks-375.png' });
};
