// #T1906 Origami maths
export const path = '/science/origami-maths/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/origami-maths/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // axiom 6 default: shows a crease count, no NaN
  let t = await txt('.om-axout'); check(/\d crease/.test(t) && !t.includes('NaN'), `origami-maths: axiom 6 gives creases (${t.slice(0, 80)})`);
  await page.selectOption('.om-ax', '2'); await page.waitForTimeout(300); t = await txt('.om-axout'); check(t.includes('1 crease'), 'origami-maths: axiom 2 gives one crease');
  await page.selectOption('.om-ax', '3'); await page.waitForTimeout(300); t = await txt('.om-axout'); check(t.includes('2 creases'), 'origami-maths: axiom 3 gives two bisectors');
  // drag P1 on canvas (axiom 2)
  await page.selectOption('.om-ax', '1'); await page.waitForTimeout(300); const before = await txt('.om-axout');
  await page.locator('.om-cva').scrollIntoViewIfNeeded(); { const b = await page.locator('.om-cva').boundingBox(); const s = Math.min(b.width, b.height) / 1.4; const ox = b.x + (b.width - s * 1.4) / 2, oy = b.y + (b.height - s * 1.4) / 2;
    const px = ox + (0.22 + 0.2) * s, py = oy + (1 - 0.3 + 0.2) * s; await page.mouse.move(px, py); await page.mouse.down(); await page.mouse.move(px + 40, py - 30, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(200); }
  check((await txt('.om-axout')) !== before, 'origami-maths: dragging a point changes the crease');
  // Abe trisection
  await page.click('[data-tab=cons]'); await page.selectOption('.om-c', 'abe'); await page.waitForTimeout(400); t = await txt('.om-cout');
  check(t.includes('50° ÷ 3 = 16.666667°') && /error of \d(\.\d)?e-\d+/.test(t), `origami-maths: Abe trisects 50 degrees (${t.slice(0, 160)})`);
  await page.selectOption('.om-ex', '5'); await page.waitForTimeout(400); t = await txt('.om-cout'); check(t.includes('3/8, 4/8, 5/8') && t.includes('⅓'), `origami-maths: Haga at 1/2 shows 3-4-5 and thirds (${t.slice(0, 120)})`);
  await page.selectOption('.om-ex', '4'); await page.waitForTimeout(400); t = await txt('.om-cout'); check(t.includes('1.2599210499') && t.includes('Wantzel'), `origami-maths: cube root of 2 by one fold (${t.slice(0, 100)})`);
  await page.selectOption('.om-c', 'beloch'); await page.waitForTimeout(300); check((await txt('.om-cout')).includes('slope = 1.2599210499'), 'origami-maths: Beloch fold slope is the cube root of 2');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.om-png')]); check(dl.suggestedFilename().endsWith('.png'), 'origami-maths: PNG downloads');
  // vertex
  await page.selectOption('.om-ex', '6'); await page.waitForTimeout(600); t = await txt('.om-vout'); check(t.includes('Folds flat') && t.includes('8 of the 8'), `origami-maths: square vertex folds, 8 of 8 (${t.slice(0, 100)})`);
  await page.selectOption('.om-ex', '7'); await page.waitForTimeout(300); t = await txt('.om-vout'); check(t.includes('30 of the 30'), 'origami-maths: six 60-degree creases give 30');
  await page.selectOption('.om-ex', '9'); await page.waitForTimeout(300); t = await txt('.om-vout'); check(t.includes('fails') && t.includes('Does not fold flat'), 'origami-maths: Kawasaki failure reported');
  await page.fill('.om-ang', '90, 90, 90'); await page.waitForTimeout(200); check(await page.locator('.om-verr').isVisible() && (await txt('.om-verr')).includes('90°'), 'origami-maths: angles not adding to 360 give a message');
  await page.fill('.om-ang', 'abc'); await page.waitForTimeout(200); check(await page.locator('.om-verr').isVisible() && !(await txt('.om')).includes('NaN'), 'origami-maths: nonsense angles give a message, no NaN');
  // grid: pinwheel cannot fold
  await page.selectOption('.om-ex', '10'); await page.waitForTimeout(600); t = await txt('.om-gout'); check(t.includes('Cannot fold flat') && t.includes('4 of 4') && t.includes('NP-hard'), `origami-maths: pinwheel passes local checks but cannot fold (${t.slice(0, 140)})`);
  await page.selectOption('.om-ex', '11'); await page.waitForTimeout(600); check((await txt('.om-gout')).includes('Cannot fold flat'), 'origami-maths: second pinwheel cannot fold');
  await page.selectOption('.om-gp', 'miura'); await page.waitForTimeout(800); t = await txt('.om-gout'); check(t.includes('Folds flat') && t.includes('layer order'), 'origami-maths: the search-found pattern folds flat');
  await page.selectOption('.om-gp', 'allv'); await page.waitForTimeout(600); t = await txt('.om-gout'); check(t.includes('Cannot fold flat') && t.includes('local check'), 'origami-maths: all-valley fails at the corners');
  // tap a crease flips it
  await page.selectOption('.om-gp', 'pin1'); await page.waitForTimeout(500); await page.locator('.om-cvg').scrollIntoViewIfNeeded(); { const b = await page.locator('.om-cvg').boundingBox(); const s = Math.min(b.width / 3.4, b.height / 3.4); const ox = b.x + (b.width - s * 3.4) / 2 + 0.2 * s, oy = b.y + (b.height - s * 3.4) / 2 + 0.2 * s; await page.mouse.click(ox + 1.5 * s, oy + 1 * s); await page.waitForTimeout(500); }
  check(!(await txt('.om-gout')).includes('4 of 4'), 'origami-maths: tapping a crease changes the corner checks');
  await page.click('[data-tab=strip]'); await page.waitForTimeout(200); check((await txt('.om-strip')).includes('72°') && (await txt('.om-strip')).includes('1.7013'), 'origami-maths: strip table shows 72 degrees and crease length 1.7013');
  await page.click('[data-tab=grid]'); await page.locator('.om-cvg').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/i3/') + 'origami-maths-375.png' });
};
