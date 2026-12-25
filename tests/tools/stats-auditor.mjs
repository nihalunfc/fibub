// #T1450 Stats auditor
export const path = '/science/stats-auditor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/stats-auditor/`); await page.waitForTimeout(600);
  const t = (c) => page.textContent('.sta ' + c);
  const fill = async (v) => { await page.fill('.sta .st-in', v); await page.waitForTimeout(150); };

  // The default is the swapped-label composite-lead row: three checks fail, and the CV check names the swap.
  check((await t('.st-head')).includes('3 of 6 checks cannot be reconciled'), 'stats-auditor: the worked example fails three checks');
  const all = await t('.st-checks');
  check(all.includes('CV = SD ÷ mean = 6.26 ÷ 4.4 = 1.423') && all.includes('variance ÷ mean = 2.5 ÷ 4.4 = 0.5682'), 'stats-auditor: shows the CV arithmetic both ways');
  check(all.includes('labels are swapped') && all.includes('swap the labels: SD = 2.5 and variance = 6.26'), 'stats-auditor: names the swapped variance and SD labels');
  check(all.includes('impossible, not merely unlikely') && all.includes('29.33') && all.includes('n ≤ 4'), 'stats-auditor: Popoviciu ceiling and the ceiling on n');
  check(all.includes('SD² is 39.19') && all.includes('SD = 1.581 if the variance is right'), 'stats-auditor: variance repair');
  check((await t('.st-read')).includes('coefficient of variation') && (await t('.st-read')).includes('exact'), 'stats-auditor: lists what it read, with n as exact');

  // Hiding the arithmetic drops the work lines but keeps the verdicts.
  await page.click('.sta .st-work'); await page.waitForTimeout(150);
  check((await t('.st-checks')).includes('Bhatia–Davis: variance') === false && (await t('.st-checks')).includes('impossible, not merely unlikely'), 'stats-auditor: the arithmetic switch hides the working');
  await page.click('.sta .st-work'); await page.waitForTimeout(150);

  // A consistent row: nothing fails, and several checks pass only within rounding.
  await page.click('.sta .st-eg button:nth-of-type(2)'); await page.waitForTimeout(200);
  check((await t('.st-head')).startsWith('All 7 checks pass') && (await t('.st-head')).includes('within rounding'), 'stats-auditor: a consistent row passes');
  check((await t('.st-checks')).includes('closest to n = 24') && (await t('.st-checks')).includes('normal multiplier at 95 % is 1.96'), 'stats-auditor: the confidence interval implies the right n');

  // Percentages: a residue inside the rounding budget passes, a bigger gap fails with a one-cell repair.
  await fill('Clay 41.2%\nSilt 33.5%\nSand 25.2%');
  check((await t('.st-checks')).includes('inside the ±0.15') && (await t('.st-checks')).includes('rounding residue, not a typo'), 'stats-auditor: percentages pass within the rounding budget');
  await fill('Clay 41.2%\nSilt 33.5%\nSand 25.0%');
  check((await t('.st-checks')).includes('more than the ±0.15 that rounding allows') && (await t('.st-checks')).includes('Clay would be 41.5'), 'stats-auditor: percentages outside the budget fail with a repair');

  // A mean outside its own range, and the empty state.
  await fill('n 18\nmin 2.10\nmax 7.80\nmean 8.15\nSD 1.44');
  check((await t('.st-checks')).includes('outside the range 2.1 to 7.8') && (await t('.st-checks')).includes('maximum would have to be at least 8.15'), 'stats-auditor: a mean outside the range');
  await fill('nothing here at all');
  check(await page.isVisible('.sta .st-err'), 'stats-auditor: says when it recognised nothing');

  await fill('n = 24\nmean = 51.80\nSD = 8.43\nSE = 1.72');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sta .dl button[data-f=docx]')]);
  check((await d.suggestedFilename()) === 'stats-audit.docx', 'stats-auditor: Word report');
};
