// #T1250 Rubric maker
export const path = '/everyday/rubric-maker/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Rizk et al. (2026), Frontiers in Medicine 13: 1770689 (blog: planetary-health-infographic-rubric-scores-rebuilt-icc-is-absolute-agreement).
  // calc() is a line-for-line copy of the one in src/tools/rubric-maker/Tool.astro (levels, crit and sel are page variables there).
  {
    function rubricCalc(levels, crit, sel) {
      const max = () => Math.max(0, ...levels.map((l) => l.pts));
      const m = max(); let got = 0, n = 0;
      sel.forEach((s) => { if (s >= 0 && s < levels.length) { got += levels[s].pts; n++; } });
      const maxTotal = m * crit.length;
      return { got, n, maxTotal, pct: maxTotal > 0 ? (got / maxTotal) * 100 : 0 };
    }
    const L = [{ pts: 4 }, { pts: 3 }, { pts: 2 }, { pts: 1 }];
    const eq = rubricCalc(L, Array(4).fill({}), [2, 0, 0, 0]), wt = rubricCalc(L, Array(10).fill({}), [2, 2, 2, 2, 2, 0, 0, 0, 0, 0]);
    check(eq.got === 14 && eq.maxTotal === 16 && eq.pct === 87.5 && wt.got === 30 && wt.maxTotal === 40 && wt.pct === 75, 'rubric-maker: content Fair, rest Excellent -> 14/16 = 87.5 % (plain), 30/40 = 75 % (rows repeated 5:2:2:1)');
    const { icc } = await import(new URL('../../src/lib/sci/reliability.ts', import.meta.url).href);
    const R = [[3.7,3.2,3.2],[3.6,3.6,3.7],[3.4,3.1,3.4],[3.5,3.0,3.5],[3.4,3.0,3.4],[3.6,3.3,3.7],[3.3,3.2,3.2],[2.5,2.4,4.0],[3.3,3.3,3.7],[3.2,3.1,3.5],[4.0,3.2,3.7],[3.7,3.7,3.9],[3.6,3.6,3.7],[3.6,3.5,3.7],[2.7,2.7,2.5],[2.1,2.1,2.3],[1.0,1.8,1.7],[3.1,3.2,3.0],[2.8,2.8,3.2],[3.5,3.3,3.4]];
    const I = icc(R), near = (a, b, t) => Math.abs(a - b) <= t;
    check(near(I.icc2, 0.768, 0.0005) && near(I.icc2k, 0.909, 0.0005) && near(I.ci.icc2[0], 0.568, 0.0005) && near(I.ci.icc2k[1], 0.962, 0.0005) && near(I.icc3, 0.799, 0.0005) && near(I.test.icc2.F, 12.929, 0.0005), 'rubric-maker: paper rater scores -> absolute-agreement ICC 0.768 / 0.909 (consistency 0.799), F 12.929');
  }
  if (!page) return;
  await page.goto(`${BASE}/everyday/rubric-maker/`); await page.waitForTimeout(500);
  const tot = async () => (await page.textContent('.rb .rb-total')).trim();
  check((await tot()).includes('Maximum 12 points'), 'rubric: 3 criteria x 4 points = max 12 before scoring');
  await page.click('.rb-m[data-m="score"]');
  const cell = (c, l) => page.locator(`.rb-cell[data-c="${c}"][data-l="${l}"]`);
  await cell(0, 1).click(); await cell(1, 0).click(); await cell(2, 2).click();
  check((await tot()) === '9 out of 12 = 75%', 'rubric: 3 + 4 + 2 = 9 of 12 = 75%');
  await cell(2, 2).click();
  check((await tot()) === '7 out of 12 = 58.3%', 'rubric: tapping again clears the row -> 7 of 12 = 58.3%');
  await page.click('.rb-m[data-m="build"]');
  await page.locator('[data-l="0"][data-f="pts"]').fill('5');
  await page.click('.rb-m[data-m="score"]');
  check((await tot()).includes('out of 15') , 'rubric: top level 5 points -> max 15');
  await page.click('.rb-m[data-m="build"]');
  await page.click('.rb-addl');
  check((await page.locator('.rb-tbl thead th').count()) === 6, 'rubric: Add level gives a 5th level column');
  await page.click('.rb-addc');
  check((await page.locator('.rb-tbl tbody tr').count()) === 4, 'rubric: Add criterion gives a 4th row');
  check(!(await page.textContent('.rb')).includes('NaN'), 'rubric: no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.rb-csv')]);
  const body = await (await import('node:fs/promises')).readFile(await dl.path(), 'utf8');
  check(body.includes('Criterion') && body.includes('Percent'), 'rubric: CSV has criteria and percent');
};
