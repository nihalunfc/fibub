// #T2052 Pseudorandom numbers
export const path = '/science/pseudorandom-numbers/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/pseudorandom-numbers/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.pn-ex', id); await page.waitForTimeout(1500); };
  // default MINSTD seed 1: 16,807 then 282,475,249; tests pass; same seed twice identical
  check((await txt('.pn-first')).includes('16,807, 282,475,249, 1,622,650,073'), `pseudorandom-numbers: MINSTD first outputs (${(await txt('.pn-first')).slice(0, 160)})`);
  check((await txt('.pn-repro')).includes('identical'), 'pseudorandom-numbers: same seed gives the same list');
  let rows = await page.$$eval('.pn-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
  check(rows.length === 4 && rows.every((r) => r.includes('looks random')), `pseudorandom-numbers: MINSTD passes four tests (${rows.join(' | ').slice(0, 300)})`);
  // PCG32 reference output 0xa15c02b7 = 2,707,161,783
  await pick('pcg'); check((await txt('.pn-first')).includes('2,707,161,783, 2,068,313,097'), `pseudorandom-numbers: PCG32 reference output (${(await txt('.pn-first')).slice(0, 120)})`);
  // full-period LCG: Hull-Dobell passes, period 16
  await pick('small'); await page.click('.pn-find'); await page.waitForTimeout(400);
  check((await txt('.pn-hd')).includes('Full period') && (await txt('.pn-pfacts')).includes('Cycle length (period)16'), `pseudorandom-numbers: a=5 c=3 m=16 has period 16 (${await txt('.pn-hd')} / ${await txt('.pn-pfacts')})`);
  // Hull-Dobell fails: a=4 c=1 m=16
  await pick('hdfail'); check((await txt('.pn-hd')).includes('Not a full period') && (await txt('.pn-allres')).includes('cycle of only 1 number'), `pseudorandom-numbers: a=4 fails Hull-Dobell (${await txt('.pn-allres')})`);
  // middle-square: seed 2100 cycles with length 4; seed 0 stays 0; every 4-digit seed table
  await pick('ms2100'); check((await txt('.pn-allres')).includes('cycle of only 4 numbers'), `pseudorandom-numbers: 2100 falls into a 4-cycle (${await txt('.pn-allres')})`);
  await page.click('.pn-all'); await page.waitForTimeout(1500); check((await txt('.pn-allres')).includes('1,968 end stuck at 0') && (await txt('.pn-allres')).includes('longest walk before repeating is 111'), `pseudorandom-numbers: all 10,000 seeds (${(await txt('.pn-allres')).slice(0, 260)})`);
  await pick('ms0'); rows = await page.$$eval('.pn-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' '))); check(rows.filter((r) => r.includes('fails')).length >= 3, `pseudorandom-numbers: middle-square from 0 fails (${rows.join(' | ').slice(0, 250)})`);
  // RANDU: 15 planes and Marsaglia bound 2,344
  await pick('randu'); let cf = await txt('.pn-cfacts'); check(cf.includes('Marsaglia bound2,344') && cf.includes('Planes found15') && cf.includes('ν₃10.863'), `pseudorandom-numbers: RANDU on 15 planes (${cf.slice(0, 300)})`);
  rows = await page.$$eval('.pn-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' '))); check(rows.every((r) => r.includes('looks random')), 'pseudorandom-numbers: RANDU passes the simple tests');
  // low bit: whole number passes, lowest bit fails
  await pick('lowbit'); rows = await page.$$eval('.pn-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' '))); check(rows.filter((r) => r.includes('fails')).length >= 3, `pseudorandom-numbers: lowest bit fails (${rows.join(' | ').slice(0, 250)})`);
  await page.selectOption('.pn-bits', '0'); await page.waitForTimeout(800); rows = await page.$$eval('.pn-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' '))); check(rows.every((r) => r.includes('looks random')), `pseudorandom-numbers: the whole number looks fine (${rows.join(' | ').slice(0, 250)})`);
  // xorshift from 0 stuck
  await pick('xor0'); check((await txt('.pn-first')).includes('0, 0, 0, 0'), 'pseudorandom-numbers: xorshift from 0 stays at 0');
  // zx81 lattice: nu2 = 75.007
  await pick('zx81'); check((await txt('.pn-sfacts')).includes('75.007'), `pseudorandom-numbers: ZX81 spectral test (${(await txt('.pn-sfacts')).slice(0, 200)})`);
  // bad inputs
  await page.selectOption('.pn-kind', 'lcg'); await page.fill('.pn-m', '1'); await page.waitForTimeout(700); check(await page.locator('.pn-err').isVisible() && !(await txt('.pn')).includes('NaN'), 'pseudorandom-numbers: m = 1 gives a message');
  await page.fill('.pn-m', '65537'); await page.fill('.pn-seed', '-4'); await page.waitForTimeout(700); check(await page.locator('.pn-err').isVisible(), 'pseudorandom-numbers: negative seed gives a message');
  await page.fill('.pn-seed', '7'); await page.waitForTimeout(700);
  // drag the cube
  await page.locator('.pn-cube').scrollIntoViewIfNeeded(); const bb = await page.locator('.pn-cube').boundingBox(); const before = await page.evaluate(() => document.querySelector('.pn-cube').toDataURL().length);
  await page.mouse.move(bb.x + 100, bb.y + 100); await page.mouse.down(); await page.mouse.move(bb.x + 180, bb.y + 140, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(200);
  const after = await page.evaluate(() => document.querySelector('.pn-cube').toDataURL().length); check(before !== after, 'pseudorandom-numbers: dragging turns the cube');
  const painted = await page.evaluate(() => ['.pn-sc', '.pn-cube'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 160) set.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return set.size; }));
  check(painted.every((k) => k >= 2), `pseudorandom-numbers: pairs plot and cube painted (${painted})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pn-png')]); check(dl.suggestedFilename().endsWith('.png'), 'pseudorandom-numbers: PNG downloads');
  await page.screenshot({ path: '/tmp/k1/pseudorandom-numbers-375.png' });
};
