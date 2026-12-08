// #T1636 Branching processes
export const path = '/science/branching-processes/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/branching-processes/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const facts = () => txt('.bp-facts');
  // default: Poisson(2) has extinction probability 0.2031878700 and survival 0.7968121300
  check((await facts()).includes('0.20318787'), `branching-processes: Poisson(2) extinction 0.20318787 (${(await facts()).slice(0, 120)})`);
  check((await facts()).includes('supercritical') && (await facts()).includes('0.79681213'), 'branching-processes: Poisson(2) supercritical, survival 0.79681213');
  // binomial(3, 1/2): sqrt5 - 2
  await page.selectOption('.bp-ex', 'b3'); await page.waitForTimeout(500);
  check((await facts()).includes('0.2360679'), `branching-processes: Binomial(3, 1/2) extinction sqrt5 - 2 = 0.2360680 (${(await facts()).slice(0, 120)})`);
  // geometric mean 2: exactly 1/2
  await page.selectOption('.bp-ex', 'g2'); await page.waitForTimeout(500);
  check((await facts()).includes('0.5') && (await txt('.bp-say')).includes('50.00 %'), 'branching-processes: geometric mean 2 dies out with probability 1/2');
  // critical broken example: extinction 1, warning shown
  await page.selectOption('.bp-ex', 'p1'); await page.waitForTimeout(500);
  check((await facts()).includes('critical') && (await txt('.bp-warn')).includes('2/n'), 'branching-processes: critical case shows the slow 2/n tail warning');
  check((await txt('.bp-survnote')).includes('Kolmogorov'), 'branching-processes: critical survival note names Kolmogorov');
  // slider changes the answer: Poisson mean 0.8 is subcritical with q = 1 and a Yaglom note
  await page.selectOption('.bp-ex', 'p08'); await page.waitForTimeout(500);
  check((await facts()).includes('subcritical') && (await txt('.bp-yag')).includes('Yaglom'), 'branching-processes: subcritical gives q = 1 and a Yaglom note');
  // custom law with bad probabilities gives a message, and the button repairs it
  await page.selectOption('.bp-fam', 'custom'); await page.fill('.bp-cu', '0.5, 0.2'); await page.waitForTimeout(300);
  check(await page.locator('.bp-err').isVisible() && (await txt('.bp-err')).includes('add up'), 'branching-processes: probabilities not adding to 1 give a message');
  await page.click('.bp-norm'); await page.waitForTimeout(300);
  check(!(await page.locator('.bp-err').isVisible()), 'branching-processes: "Make them add to 1" fixes it');
  await page.fill('.bp-cu', 'a, b'); await page.waitForTimeout(300);
  check(await page.locator('.bp-err').isVisible() && !(await txt('.bp')).includes('NaN'), 'branching-processes: letters give a message, no NaN');
  // nobody childless: q = 0
  await page.selectOption('.bp-ex', 'c1'); await page.waitForTimeout(500);
  check((await txt('.bp-say')).includes('never die out'), 'branching-processes: no childless families means q = 0');
  // canvases painted
  await page.selectOption('.bp-ex', 'p2'); await page.waitForTimeout(500);
  for (const c of ['.bp-tree', '.bp-cob', '.bp-surv', '.bp-size']) {
    await page.locator(c).scrollIntoViewIfNeeded();
    const n = await page.evaluate((s) => { const el = document.querySelector(s); const d = el.getContext('2d').getImageData(0, 0, el.width, el.height).data; const set = new Set(); for (let i = 0; i < d.length; i += 64) set.add(d[i] | d[i + 1] << 8 | d[i + 2] << 16); return set.size; }, c);
    check(n > 3, `branching-processes: ${c} is painted (${n} colours)`);
  }
  // cobweb steps change the note
  await page.fill('.bp-steps', '3'); await page.dispatchEvent('.bp-steps', 'input'); await page.waitForTimeout(300);
  check((await txt('.bp-cobnote')).includes('0.19297525'), `branching-processes: after 3 cobweb steps P(extinct by generation 3) = 0.19297525 (${(await txt('.bp-cobnote')).slice(0, 80)})`);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bp-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'branching-processes: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(600);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'branching-processes: fits 375 px');
  await page.locator('.bp-tree').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'branching-processes-375.png' });
  await page.locator('.bp-surv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/g1/') + 'branching-processes-375b.png' });
};
