// #T1805 Fair division
export const path = '/science/fair-division/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/fair-division/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // divide and choose: envy-free, divider gets exactly 50%
  check((await txt('.fd-out')).includes('Envy-free') && (await txt('.fd-tbl')).includes('50.0%'), 'fair-division: divide and choose is envy-free and the divider gets 50.0% (' + (await txt('.fd-tbl')).slice(0, 100) + ')');
  check((await txt('.fd-out')).includes('Proportional'), 'fair-division: divide and choose is proportional');
  // painting changes the result
  const before = await txt('.fd-tbl');
  await page.locator('.fd-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.fd-cv').boundingBox();
  await page.mouse.click(b.x + b.width * 0.2, b.y + b.height * 0.15); await page.waitForTimeout(300);
  check((await txt('.fd-tbl')) !== before && (await page.inputValue('.fd-nums')).split(',').some((x) => x.trim() === '10' || Number(x) > 7), 'fair-division: painting the cake changes the table');
  // canvas painted with allocation strip
  const px = await page.evaluate(() => { const c = document.querySelector('.fd-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const s = new Set(); for (let i = 0; i < d.length; i += 200) s.add(d[i] | d[i + 1] << 8 | d[i + 2] << 16); return s.size; });
  check(px > 6, 'fair-division: cake picture is painted (' + px + ' colours)');
  // Selfridge-Conway
  await page.selectOption('.fd-ex', { index: 3 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Envy-free') && !(await txt('.fd-out')).includes('Envy:'), 'fair-division: Selfridge-Conway is envy-free');
  // lone divider proportional
  await page.selectOption('.fd-ex', { index: 1 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Proportional'), 'fair-division: lone divider is proportional');
  // broken: last diminisher envy
  await page.selectOption('.fd-ex', { index: 5 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Envy:') && (await txt('.fd-out')).includes('Proportional'), 'fair-division: last diminisher example is proportional but envious (' + (await txt('.fd-out')).slice(0, 160) + ')');
  // bad inputs
  await page.fill('.fd-np', '9'); await page.waitForTimeout(200);
  check(await page.locator('.fd-err').isVisible(), 'fair-division: 9 people gives a message');
  // goods
  await page.selectOption('.fd-ex', { index: 7 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Not envy-free') && (await txt('.fd-out')).includes('(EF1)'), 'fair-division: round-robin example is EF1 but not envy-free');
  await page.selectOption('.fd-ex', { index: 8 }); await page.waitForTimeout(800);
  check((await txt('.fd-out')).includes('Envy-free.') && (await txt('.fd-out')).includes('Pareto optimal') && (await txt('.fd-log')).includes('product of their values is 125000'), 'fair-division: max Nash welfare product 125000, envy-free and Pareto optimal (' + (await txt('.fd-out')).slice(0, 120) + ')');
  await page.selectOption('.fd-ex', { index: 9 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('70') && (await txt('.fd-out')).includes('equal'), 'fair-division: adjusted winner gives 70 each');
  check((await txt('.fd-out')).includes('(33%)') || (await txt('.fd-out')).includes('(67%)'), 'fair-division: one good is split (' + (await txt('.fd-out')).slice(0, 260) + ')');
  await page.selectOption('.fd-ex', { index: 10 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Not envy-free') && (await txt('.fd-out')).includes('(EF1)'), 'fair-division: one item, two people: envy but EF1');
  await page.fill('.fd-tg', 'Goods: A, B\nAna: 5 x'); await page.waitForTimeout(300);
  check(await page.locator('.fd-err2').isVisible() && !(await txt('.fd')).includes('NaN'), 'fair-division: a non-number gives a message, no NaN');
  // rent
  await page.selectOption('.fd-ex', { index: 13 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('Ana</b> takes') || (await txt('.fd-out')).includes('Ana takes Front for 550'), 'fair-division: rent example: Ana takes Front for 550 (' + (await txt('.fd-out')).slice(0, 150) + ')');
  check((await txt('.fd-out')).includes('Ben takes Back for 450'), 'fair-division: Ben takes Back for 450');
  await page.selectOption('.fd-ex', { index: 14 }); await page.waitForTimeout(500);
  check((await txt('.fd-out')).includes('negative price') && (await txt('.fd-out')).includes('-157.33'), 'fair-division: closet rent is -157.33 (' + (await txt('.fd-out')).slice(0, 220) + ')');
  await page.fill('.fd-rent', '-5'); await page.waitForTimeout(300);
  check(await page.locator('.fd-err2').isVisible(), 'fair-division: a negative rent gives a message');
  await page.fill('.fd-rent', '1000');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.fd-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'fair-division: CSV downloads');
  await page.selectOption('.fd-ex', { index: 3 }); await page.waitForTimeout(500);
  await page.locator('.fd-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'fair-division-375.png' });
};
