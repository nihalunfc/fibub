// #T2040 AHP weights
export const path = '/science/ahp-weights/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/ahp-weights/`); await page.waitForSelector('.aw .aw-facts div', { timeout: 120000 });
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const pick = async (label) => { await page.selectOption('.aw .aw-ex', { label }); await page.waitForTimeout(500); };
  // default 3 x 3 grid shows a consistency ratio and three weight columns
  check((await txt('.aw-facts')).includes('Consistency ratio CR') && (await page.$$('.aw-wt tbody tr')).length === 3, 'ahp-weights: default grid gives a CR and three rows');
  // changing a grid box updates the reciprocal below the diagonal
  await page.selectOption('.aw-grid select[data-i="0"][data-j="1"]', '5'); await page.waitForTimeout(300);
  check((await txt('.aw-grid td.low[data-i="1"][data-j="0"]')) === '1/5', 'ahp-weights: lower triangle follows as a reciprocal');
  // worked example in the guide
  await pick('Mildly inconsistent 4 x 4 (CR about 0.011)');
  const f = await txt('.aw-facts'), w = await txt('.aw-wt');
  check(f.includes('4.0310') && f.includes('0.0103') && f.includes('0.0115') && w.includes('0.4673') && w.includes('0.4668') && w.includes('0.4658'), 'ahp-weights: worked example lambda 4.0310, CR 0.0115, three recipes');
  check((await txt('.aw-diff')).includes('0.0015') && (await txt('.aw-diff')).includes('same in all three'), 'ahp-weights: largest difference 0.0015 and same ranking');
  check((await txt('.aw-sens')).includes('0.7088'), 'ahp-weights: rank reversal threshold 0.7088 for Cost over Comfort');
  check((await page.isVisible('.aw-bars')) && (await page.isVisible('.aw-swp')) && (await page.isVisible('.aw-swc')), 'ahp-weights: bar chart and both sweep charts show');
  // a consistent matrix is exact
  await pick('Perfectly consistent 4 x 4');
  check((await txt('.aw-facts')).includes('4.0000') && (await txt('.aw-facts')).includes('0.0000') && (await txt('.aw-wt')).includes('0.5000'), 'ahp-weights: consistent matrix gives lambda 4 and CR 0');
  // recipes disagree
  await pick('Recipes disagree on the ranking (CR about 0.30)');
  check((await txt('.aw-diff')).includes('NOT the same') && (await txt('.aw-verdict')).includes('over 0.10'), 'ahp-weights: disagreement and high CR are said plainly');
  // a bad paste is explained, not silently fixed
  await page.fill('.aw-ta', '1 3\n0.5 1'); await page.waitForTimeout(300);
  check((await txt('.aw-msg')).includes('reciprocal') && (await txt('.aw-msg')).includes('exactly as typed'), 'ahp-weights: non-reciprocal paste is warned about, not symmetrised');
  await page.fill('.aw-ta', '1 3 4\n1/3 1'); await page.waitForTimeout(300);
  check((await txt('.aw-msg')).includes('square') && !(await page.isVisible('.aw-results')), 'ahp-weights: ragged matrix refused');
  // criteria and options
  await pick('Criteria and options: choosing a laptop');
  const t = await txt('.aw-tt-t');
  check(t.includes('0.2322') && t.includes('0.5128') && t.includes('0.2550'), 'ahp-weights: laptop example overall weights 0.2322, 0.5128, 0.2550');
  // phone: nothing pushes the page sideways
  await page.setViewportSize({ width: 375, height: 800 }); await page.waitForTimeout(400);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'ahp-weights: no sideways scroll at 375 px');
};
