// #T1614 Decision matrix
export const path = '/everyday/decision-matrix/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/decision-matrix/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.dm ${s}`)).trim();
  check((await t('.dm-win')) === 'Best choice: Option B' && (await t('.dm-rank li:nth-child(1) .nm')).includes('75 (68.2%)') && (await t('.dm-rank li:nth-child(2) .nm')).includes('72 (65.5%)'), 'decision-matrix: B 75 (68.2%) beats A 72 (65.5%)');
  const flips = await t('.dm-flips');
  check(flips.includes('Lower "Quality" from 4 to 3.25') && flips.includes('Raise "Cost" from 5 to 6'), 'decision-matrix: flips at Quality 3.25 and Cost 6');
  await page.fill('.dm [data-cw] >> nth=0', '7');
  check((await t('.dm-win')) === 'Best choice: Option A' && (await t('.dm-rank li:nth-child(1) .nm')).includes('88'), 'decision-matrix: Cost weight 7 -> A wins with 88 (B 85)');
  await page.fill('.dm [data-cw] >> nth=0', '5');
  await page.locator('.dm [data-s="1"]').nth(0).fill('9');
  check((await t('.dm-win')) === 'Best choice: Option A', 'decision-matrix: A quality 9 -> A wins (92 vs 75)');
  await page.locator('.dm [data-s="1"]').nth(0).fill('5'); await page.locator('.dm [data-s="0"]').nth(0).fill('0');
  await page.locator('.dm [data-s="2"]').nth(0).fill('10'); await page.locator('.dm [data-s="0"]').nth(1).fill('0');
  await page.locator('.dm [data-s="1"]').nth(1).fill('5'); await page.locator('.dm [data-s="2"]').nth(1).fill('10');
  check((await t('.dm-win')).startsWith('Tie:'), 'decision-matrix: equal totals give a tie');
  for (let i = 0; i < 3; i++) await page.fill(`.dm [data-cw] >> nth=${i}`, '0');
  check((await t('.dm-say')).includes('weight above 0') && !(await page.textContent('.dm')).includes('NaN'), 'decision-matrix: all weights 0 gives a message, no NaN');
  await page.fill('.dm [data-cw] >> nth=0', '99'); await page.fill('.dm [data-cw] >> nth=1', 'abc');
  check(!(await page.textContent('.dm')).includes('NaN') && !(await page.textContent('.dm')).includes('Infinity'), 'decision-matrix: huge or text weights are clamped, no NaN');
};
