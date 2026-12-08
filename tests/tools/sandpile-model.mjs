// #T1599 Sandpile model
export const path = '/science/sandpile-model/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/sandpile-model/`); await page.waitForTimeout(800);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/[  ]/g, ' ').trim();
  const facts = async () => (await page.$$eval('.sp-facts > div', (ds) => ds.map((d) => d.querySelector('dt').textContent + ' ' + d.querySelector('dd').firstChild.textContent).join(' | '))).replace(/[\u202f\u00a0]/g, ' ');
  const pick = async (id) => { await page.selectOption('.sp-ex', id); await page.waitForTimeout(500); };
  // default: random grains, warms up first and then records
  await page.waitForFunction(() => !document.querySelector('.sp-cap1').textContent.startsWith('Warming'), null, { timeout: 30000 });
  check((await txt('.sp-cap1')).includes('48 by 48'), `sandpile-model: default grid is 48 by 48 (${await txt('.sp-cap1')})`);
  await page.locator('.sp-one').scrollIntoViewIfNeeded(); await page.click('.sp-one');
  check((await txt('.sp-trace')).includes('avalanche'), `sandpile-model: one grain reports its avalanche (${await txt('.sp-trace')})`);
  await page.click('.sp-run'); await page.waitForTimeout(2500); await page.click('.sp-run');
  const rec = Number((await facts()).match(/Avalanches recorded ([\d ]+?) \|/)?.[1].replace(/ /g, '') ?? 0);
  check(rec > 300, `sandpile-model: running records avalanches (${rec})`);
  check((await txt('.sp-fit')).includes('Fitted slope'), `sandpile-model: log-log chart gets a fitted slope (${(await txt('.sp-fit')).slice(0, 50)})`);
  // grains per site after warm-up is near 2.1
  const gps = Number((await facts()).match(/Grains per site ([\d.]+)/)?.[1]); check(gps > 1.9 && gps < 2.3, `sandpile-model: self-organised density ${gps} near 2.1`);
  // four grains: one toppling, no grains lost, plus shape
  await pick('c4'); let f = await facts(); check(/Topplings 1 \|/.test(f) && /Grains lost off the edge 0/.test(f), `sandpile-model: 4 grains topple once, none lost (${f.slice(0, 90)})`);
  { const px = await page.evaluate(() => { const c = document.querySelector('.sp-cv'); const g = c.getContext('2d'); const d = (fx, fy) => { const x = Math.floor(c.width * fx), y = Math.floor(c.height * fy); return Array.from(g.getImageData(x, y, 1, 1).data.slice(0, 3)).join(','); }; return [d(0.5, 0.5), d(0.5, 0.5 - 1 / 19), d(0.5 + 1 / 19, 0.5)]; });
    check(px[0] !== px[1] && px[1] === px[2], `sandpile-model: centre is empty and the four neighbours hold one grain (${px.join(' | ')})`); }
  await pick('c10'); f = await facts(); check(/Grains lost off the edge 0/.test(f) && /Grains 1 024/.test(f), `sandpile-model: 1024 grains settle with none lost (${f.slice(0, 80)})`);
  await page.fill('.sp-k', '14'); await page.dispatchEvent('.sp-k', 'input'); await page.waitForTimeout(600); f = await facts();
  check(/Grains 16 384/.test(f) && /Grains lost off the edge 0/.test(f), `sandpile-model: 2^14 grains settle (${f.slice(0, 70)})`);
  await page.locator('.sp-cv').scrollIntoViewIfNeeded(); { const b = await page.locator('.sp-cv').boundingBox(); await page.mouse.click(b.x + b.width / 2, b.y + b.height / 2); await page.waitForTimeout(150); }
  check((await txt('.sp-trace')).startsWith('Site ('), `sandpile-model: tapping reads a site (${await txt('.sp-trace')})`);
  // identity 3x3: 212/101/212, 100 352 reachable piles, e+e=e
  await pick('id3'); f = await facts();
  check(/Number of reachable piles 100 352/.test(f) && /e \+ e = e Yes/.test(f) && /Grains in the pile 12 /.test(f), `sandpile-model: 3x3 identity has 12 grains, e+e=e, 100 352 piles (${f.slice(0, 120)})`);
  await pick('id50'); f = await facts(); check(/e \+ a = a for a random reachable pile a Yes/.test(f) && /Is it a reachable pile\? Yes/.test(f), `sandpile-model: 50x50 identity passes its checks (${f.slice(0, 100)})`);
  // abelian
  await pick('abel'); f = await facts(); check(/Sites that differ 0 \|/.test(f) && /Sites toppled a different number of times 0 \|/.test(f), `sandpile-model: both orders agree (${f.slice(0, 100)})`);
  check(await page.locator('.sp-cv2').isVisible(), 'sandpile-model: second pile is shown for the abelian demo');
  // broken: closed walls never settle
  await pick('closed'); await page.waitForFunction(() => !document.querySelector('.sp-cap1').textContent.startsWith('Warming'), null, { timeout: 15000 });
  await page.click('.sp-run'); await page.waitForFunction(() => !document.querySelector('.sp-err').hidden, null, { timeout: 30000 }).catch(() => {});
  check(await page.locator('.sp-err').isVisible() && (await txt('.sp-err')).includes('did not stop'), `sandpile-model: closed walls end with a message (${(await txt('.sp-err')).slice(0, 60)})`);
  // broken: tiny grid has a capped biggest avalanche
  await pick('r8'); await page.waitForFunction(() => !document.querySelector('.sp-cap1').textContent.startsWith('Warming'), null, { timeout: 15000 });
  await page.click('.sp-run'); await page.waitForTimeout(1500); await page.click('.sp-run');
  const big8 = Number((await facts()).match(/Largest avalanche ([\d ]+)/)?.[1].replace(/ /g, '')); check(big8 > 5, `sandpile-model: 8x8 grid still records avalanches (${big8})`);
  await pick('all3'); await page.click('.sp-one'); { const t = await txt('.sp-trace'); check(/touching 961 sites/.test(t), `sandpile-model: one grain on the all-3 pile touches every site (${t})`); }
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sp-csv')]); check(dl.suggestedFilename().endsWith('.csv'), 'sandpile-model: CSV downloads'); }
  { const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sp-png')]); check(dl.suggestedFilename().endsWith('.png'), 'sandpile-model: PNG downloads'); }
  check(!(await txt('.sp')).includes('NaN'), 'sandpile-model: no NaN on the page');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(500);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'sandpile-model: fits 375 px');
  await pick('r96'); await page.waitForTimeout(500); await page.click('.sp-run'); await page.waitForTimeout(2000); await page.click('.sp-run');
  await page.locator('.sp-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'sandpile-model-375.png' });
  await page.locator('.sp-hist').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'sandpile-model-hist-375.png' });
};
