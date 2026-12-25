// #T2051 Hash tables
export const path = '/science/hash-tables/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/hash-tables/`); await page.waitForTimeout(3000);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.ht-ex', id); await page.waitForTimeout(1500); };
  // default: linear probing, 12 words in 16 slots
  let f = await txt('.ht-facts');
  check(f.includes('Keys stored12') && f.includes('Load factor α0.750') && f.includes('Longest run11') && f.includes('Most probes for one key6'), `hash-tables: linear 12 in 16 (${f.slice(0, 260)})`);
  check((await txt('.ht-res')).includes('"lemon" found after'), `hash-tables: find lemon (${await txt('.ht-res')})`);
  check((await page.locator('.ht-c').count()) === 16, 'hash-tables: 16 slots drawn');
  // Robin Hood: same mean, worst case 3
  await pick('robin'); f = await txt('.ht-facts'); check(f.includes('Mean probes, key found1.75') && f.includes('Most probes for one key3'), `hash-tables: Robin Hood worst case 3 (${f.slice(0, 260)})`);
  // chaining 12 in 11: longest chain 3
  await pick('chain'); f = await txt('.ht-facts'); check(f.includes('Longest chain3') && f.includes('chains in use') && f.includes('theory 1.55'), `hash-tables: chaining longest 3, theory 1+a/2 (${f.slice(0, 260)})`);
  // bad hash: everything in one slot
  await pick('badhash'); f = await txt('.ht-facts'); check(f.includes('Longest chain10') && (await txt('.ht-res')).includes('found after 10 probes') && (await txt('.ht-why')).includes('Broken'), `hash-tables: bad hash fills one slot (${f.slice(0, 200)} / ${await txt('.ht-res')})`);
  // i-squared probing refuses keys
  await pick('sq'); check((await txt('.ht-res')).includes('2 could not be placed') && (await txt('.ht-res')).includes('does not reach every slot'), `hash-tables: i-squared probing refuses keys (${await txt('.ht-res')})`);
  // cuckoo: 6 words OK; insert one at a time animates; above half full it fails
  await pick('cuckoo'); f = await txt('.ht-facts'); check(f.includes('Keys stored6') && f.includes('Rehashes so far'), `hash-tables: cuckoo 6 keys (${f.slice(0, 200)})`);
  await pick('cuckoo50'); check((await txt('.ht-res')).includes('could not be placed') && (await txt('.ht-res')).includes('below 50%'), `hash-tables: cuckoo above half full fails (${(await txt('.ht-res')).slice(0, 200)})`);
  // chart measured vs theory for a switch to linear probing: table has 10 rows and found at 0.5 near 1.5
  await pick('linear'); await page.waitForTimeout(2500);
  const rows = await page.$$eval('.ht-tab tbody tr', (r) => r.map((x) => x.innerText.replace(/\s+/g, ' ')));
  check(rows.length === 10, `hash-tables: probes table has 10 rows (${rows.length})`);
  const r5 = rows[4].split(' '); check(Math.abs(parseFloat(r5[1]) - 1.5) < 0.15 && r5[2] === '1.50' && r5[4] === '2.50', `hash-tables: at 0.5 measured about 1.5, theory 1.50 and 2.50 (${rows[4]})`);
  // typing keys, one at a time
  await page.click('.ht-clear'); await page.fill('.ht-keys', 'a b'); await page.click('.ht-one'); await page.waitForTimeout(300); check((await txt('.ht-facts')).includes('Keys stored1'), 'hash-tables: insert one at a time');
  await page.click('.ht-one'); await page.waitForTimeout(300); check((await txt('.ht-facts')).includes('Keys stored2'), 'hash-tables: second key arrives');
  // bad inputs
  await page.fill('.ht-m', '3'); await page.waitForTimeout(600); check(await page.locator('.ht-err').isVisible(), 'hash-tables: 3 slots gives a message'); await page.fill('.ht-m', '16'); await page.waitForTimeout(600);
  // birthday
  check((await txt('.bd-facts')).includes('50.7%') && (await txt('.bd-facts')).includes('Keys for a 50% chance23'), `hash-tables: 23 people in 365 days is 50.7% (${(await txt('.bd-facts')).slice(0, 200)})`);
  await page.fill('.bd-m', '0'); await page.waitForTimeout(600); check(await page.locator('.bd-err').isVisible() && !(await txt('.ht')).includes('NaN'), 'hash-tables: 0 slots gives a message'); await page.fill('.bd-m', '365'); await page.waitForTimeout(600);
  // ring
  await page.waitForTimeout(500); const loads = await txt('.rg-facts'); check(loads.includes('Server 5') && loads.includes('Busiest ÷ average'), `hash-tables: ring facts (${loads.slice(0, 120)})`);
  await page.selectOption('.rg-gone', '2'); await page.click('.rg-go'); await page.waitForTimeout(500);
  const rr = await txt('.rg-res'); const mm = rr.match(/With the ring, ([0-9,]+) of 5,000 keys moved.*?mod number of servers", ([0-9,]+) keys moved/);
  check(mm && parseInt(mm[1].replace(/,/g, '')) === 1103 && parseInt(mm[2].replace(/,/g, '')) === 3976, `hash-tables: ring moves 1,103 keys, mod N moves 3,976 (${rr.slice(0, 220)})`);
  const painted = await page.evaluate(() => ['.ht-ch', '.bd-ch', '.rg-cv'].map((s) => { const c = document.querySelector(s); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 160) set.add(d[i] >> 5 | (d[i + 1] >> 5) << 3 | (d[i + 2] >> 5) << 6); return set.size; }));
  check(painted.every((n) => n >= 3), `hash-tables: three charts painted (${painted})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ht-png')]); check(dl.suggestedFilename().endsWith('.png'), 'hash-tables: PNG downloads');
  await page.screenshot({ path: '/tmp/k1/hash-tables-375.png' });
};
