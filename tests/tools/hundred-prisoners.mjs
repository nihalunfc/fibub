// #T1907 100 prisoners
export const path = '/science/hundred-prisoners/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/hundred-prisoners/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // default room: exact chance 31.18% and 8e-31 for guessing, no NaN
  let t = await txt('.hp-out');
  check(t.includes('31.18%') && /7\.\d+e-31/.test(t), `hundred-prisoners: classic 31.18% and (1/2)^100 shown (${t.slice(-160)})`);
  check(/Longest loop: \d+ boxes \(limit 50\)/.test(t), 'hundred-prisoners: longest loop and limit shown');
  // small example: 10 prisoners, 5 boxes -> 35.4%? exact 1 - (1/6+...+1/10) = 0.3540
  await page.selectOption('.hp-ex', '1'); await page.waitForTimeout(300); t = await txt('.hp-out');
  check(t.includes('35.44%'), `hundred-prisoners: 10 prisoners 5 boxes = 35.44% (${t.slice(-120)})`);
  await page.selectOption('.hp-ex', '2'); await page.waitForTimeout(300); t = await txt('.hp-out');
  check(t.includes('41.67%'), 'hundred-prisoners: 4 prisoners 2 boxes = 41.67%');
  // warden example: always loses
  await page.selectOption('.hp-ex', '7'); await page.waitForTimeout(300); t = await txt('.hp-out');
  check(t.includes('The group loses') && t.includes('Longest loop: 51 boxes'), `hundred-prisoners: warden 51-loop beats the strategy (${t.slice(0, 80)})`);
  // many rooms on the classic
  await page.selectOption('.hp-ex', '0'); await page.waitForTimeout(300);
  await page.click('[data-tab=many]'); await page.waitForTimeout(200);
  await page.selectOption('.hp-rooms', '10000'); await page.click('.hp-run'); await page.waitForFunction(() => document.querySelector('.hp-prog')?.textContent === 'Done', null, { timeout: 30000 });
  t = await txt('.hp-sum'); const m = t.match(/\(([\d.]+)%\)/);
  check(m && Math.abs(+m[1] - 31.18) < 1.6, `hundred-prisoners: 10000 simulated rooms near 31.18% (${m && m[1]})`);
  // hist painted
  { const px = await page.evaluate(() => { const c = document.querySelector('.hp-hist'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 40) s.add(d[i] >> 4 | (d[i + 1] >> 4) << 4 | (d[i + 2] >> 4) << 8); return s.size; }); check(px > 4, `hundred-prisoners: histogram painted (${px} colours)`); }
  // warden in many rooms: zero wins
  await page.selectOption('.hp-ex', '7'); await page.click('[data-tab=many]'); await page.selectOption('.hp-rooms', '1000'); await page.click('.hp-run'); await page.waitForFunction(() => document.querySelector('.hp-prog')?.textContent === 'Done', null, { timeout: 30000 });
  check((await txt('.hp-sum')).includes('0 of 1000 rooms won'), 'hundred-prisoners: warden wins every room (0 of 1000 freed)');
  // facts
  await page.selectOption('.hp-ex', '0'); await page.click('[data-tab=facts]'); await page.waitForTimeout(300);
  t = await txt('.hp-facts'); check(t.includes('0.3679'), `hundred-prisoners: derangement chance shown (${t.slice(0, 160)})`); check(t.includes('5.187'), 'hundred-prisoners: H(100) = 5.187 loops on average');
  // extras: Josephus 41, 3 -> 31; k = 2 -> 19
  await page.click('[data-tab=extras]'); await page.fill('.hp-jk', '3'); await page.waitForTimeout(200);
  check((await txt('.hp-jout')).includes('position 31'), 'hundred-prisoners: Josephus(41, 3) = 31');
  await page.fill('.hp-jk', '2'); await page.waitForTimeout(200); check((await txt('.hp-jout')).includes('position 19') && (await txt('.hp-jout')).includes('2×9 + 1'), 'hundred-prisoners: Josephus(41, 2) = 19 by binary shortcut');
  // edge: bad input
  await page.click('[data-tab=room]'); await page.fill('.hp-k', '500'); await page.waitForTimeout(200);
  check(await page.locator('.hp-err').isVisible() && !(await txt('.hundred-prisoners, .hp')).includes('NaN'), 'hundred-prisoners: boxes above n gives a message, no NaN');
  await page.fill('.hp-k', '50'); await page.fill('.hp-n', '100000'); await page.waitForTimeout(200); check(await page.locator('.hp-err').isVisible(), 'hundred-prisoners: n = 100000 is refused');
  await page.fill('.hp-n', '100'); await page.waitForTimeout(200);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.hp-png')]); check(dl.suggestedFilename().endsWith('.png'), 'hundred-prisoners: PNG downloads');
  await page.locator('.hp-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/i3/') + 'hundred-prisoners-375.png' });
};
