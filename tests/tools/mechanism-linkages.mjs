// #T1510 Mechanism linkages
export const path = '/science/mechanism-linkages/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/mechanism-linkages/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  let f = await txt('.ml-facts');
  check(f.includes('crank-rocker') && f.includes('47.93') && f.includes('34.8°'), `ml: crank-rocker, swing 47.93 deg, min transmission 34.8 (shown to 3 digits) (${f.slice(0, 200)})`);
  await page.selectOption('.ml-ex', { label: 'Double-crank, or drag link (ground shortest)' }); await page.waitForTimeout(300);
  check((await txt('.ml-facts')).includes('double-crank'), 'ml: ground shortest is a double-crank');
  await page.selectOption('.ml-ex', { label: 'Peaucellier-Lipkin (exact straight line)' }); await page.waitForTimeout(300);
  check((await txt('.ml-facts')).includes('x = 5.25'), 'ml: Peaucellier line at x = 5.25');
  await page.selectOption('.ml-ex', { label: 'Offset slider-crank (quick return)' }); await page.waitForTimeout(300);
  f = await txt('.ml-facts'); check(f.includes('2.1409') && f.includes('1.189'), `ml: offset slider-crank stroke 2.141, quick return 1.189 (1.1887 shown to 4 digits) (${f.slice(0, 160)})`);
  // broken: impossible links
  await page.selectOption('.ml-ex', { label: 'Broken: the links cannot be joined' }); await page.waitForTimeout(300);
  check((await txt('.ml-status')).includes('cannot assemble') && !(await txt('.ml')).includes('NaN'), 'ml: impossible lengths give a message, no NaN');
  // broken: dead points
  await page.selectOption('.ml-ex', { label: 'Broken: dead points (crank cannot turn)' }); await page.waitForTimeout(300);
  check((await txt('.ml-facts')).includes('Crank range'), 'ml: non-Grashof linkage has a limited crank range');
  await page.evaluate(() => { const r = window.__ml.ranges.intervals[0]; const s = document.querySelector('.ml-th'); s.value = String((((r[1] * 180) / Math.PI - 0.1) % 360 + 360) % 360); s.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(200); check((await txt('.ml-status')).includes('dead point'), `ml: dead point at the end of the range (${await txt('.ml-status')})`);
  await page.selectOption('.ml-ex', { label: 'Broken: crank longer than the rod' }); await page.waitForTimeout(300);
  check((await txt('.ml-facts')).includes('only part way'), 'ml: crank longer than rod cannot turn fully');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ml-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'ml: CSV downloads');
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth) <= 375, 'ml: fits 375 px');
};
