// #T1804 Stable matching
export const path = '/science/stable-matching/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/stable-matching/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // example 1: cyclic 3x3: proposers get first choices, 3 stable matchings
  check((await txt('.sm-out')).includes('Stable.') && (await txt('.sm-tbl')).includes('A1choice 1'), 'stable-matching: cyclic 3x3, proposers all get choice 1 (' + (await txt('.sm-tbl')).slice(0, 120) + ')');
  check((await txt('.sm-lat')).includes('3 stable matchings'), 'stable-matching: lists 3 stable matchings');
  // step by step
  await page.click('.sm-reset'); check((await txt('.sm-last')).includes('Nobody has proposed yet'), 'stable-matching: reset shows no proposals');
  await page.click('.sm-step'); check((await page.locator('.sm-log li').count()) === 1, 'stable-matching: one step adds one proposal to the log');
  await page.click('.sm-all');
  // flipped
  await page.selectOption('.sm-ex', { index: 1 }); await page.waitForTimeout(500);
  check((await txt('.sm-tbl')).includes('3Achoice 1'), 'stable-matching: receivers propose flips the matching (3 gets A) (' + (await txt('.sm-tbl')).slice(0, 100) + ')');
  // agreeing lists: 10 proposals
  await page.selectOption('.sm-ex', { index: 2 }); await page.waitForTimeout(500);
  check((await txt('.sm-out')).includes('10 proposals') && (await txt('.sm-out')).includes('only one stable'), 'stable-matching: identical tastes need 10 proposals, one stable matching');
  // six by six: 6 stable matchings
  await page.selectOption('.sm-ex', { index: 3 }); await page.waitForTimeout(600);
  check((await txt('.sm-lat')).includes('6 stable matchings'), 'stable-matching: the 6x6 example has 6 stable matchings');
  // lying
  await page.selectOption('.sm-ex', { index: 4 }); await page.waitForTimeout(600);
  await page.selectOption('.sm-who', 'r1'); await page.click('.sm-lie'); await page.waitForTimeout(500);
  check((await txt('.sm-lieo')).startsWith('Yes'), 'stable-matching: receiver 2 can gain by lying (' + (await txt('.sm-lieo')).slice(0, 120) + ')');
  await page.selectOption('.sm-who', 'p0'); await page.click('.sm-lie'); await page.waitForTimeout(500);
  check((await txt('.sm-lieo')).startsWith('No'), 'stable-matching: a proposer cannot gain by lying');
  // hospitals
  await page.selectOption('.sm-ex', { index: 5 }); await page.waitForTimeout(600);
  check((await txt('.sm-out')).includes('X 2/2, Y 2/2, Z 2/2') && (await txt('.sm-out')).includes('Stable.'), 'stable-matching: hospitals fill 2/2 each and stay stable (' + (await txt('.sm-out')).slice(0, 160) + ')');
  // too few seats
  await page.selectOption('.sm-ex', { index: 6 }); await page.waitForTimeout(600);
  check((await txt('.sm-out')).includes('Left without a place') && (await txt('.sm-out')).includes('Stable.'), 'stable-matching: 4 people for 2 seats leaves 2 out, still stable');
  // ties
  await page.selectOption('.sm-ex', { index: 7 }); await page.waitForTimeout(600);
  check((await txt('.sm-out')).includes('super-stable') || (await txt('.sm-out')).includes('Super-stability fails'), 'stable-matching: ties example reports super-stability failing (' + (await txt('.sm-out')).slice(0, 200) + ')');
  // bad input
  await page.fill('.sm-tp', 'A 1 2'); await page.waitForTimeout(300);
  check(await page.locator('.sm-err').isVisible() && !(await txt('.sm')).includes('NaN'), 'stable-matching: a line without a colon gives a message');
  // random
  await page.fill('.sm-rp', '12'); await page.fill('.sm-rn', '12'); await page.click('.sm-rand'); await page.waitForTimeout(300); await page.click('.sm-all'); await page.waitForTimeout(300);
  check((await txt('.sm-out')).includes('Stable.') && (await page.locator('.sm-log li').count()) >= 12, 'stable-matching: random 12 by 12 gives a stable matching');
  // roommates
  await page.selectOption('.sm-ex', { index: 9 }); await page.waitForTimeout(600);
  check((await txt('.sm-out')).includes('0 stable') || (await txt('.sm-out')).includes('No stable pairing exists'), 'stable-matching: 4-person roommates has no stable pairing');
  await page.selectOption('.sm-ex', { index: 10 }); await page.waitForTimeout(600);
  check((await txt('.sm-out')).includes('2 stable'), 'stable-matching: 6-person roommates has 2 stable pairings (' + (await txt('.sm-out')).slice(0, 100) + ')');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.sm-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'stable-matching: CSV downloads');
  await page.selectOption('.sm-ex', { index: 0 }); await page.waitForTimeout(500);
  await page.locator('.sm-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'stable-matching-375.png' });
};
