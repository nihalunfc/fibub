// #T1682 Symmetry counting
export const path = '/science/burnside-counting/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/burnside-counting/`); await page.waitForTimeout(1200);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // default: 6 beads, 2 colours, turns only: 14 necklaces from 64 colourings, 6 symmetries
  check((await txt('.bc-answer')).startsWith('14 different necklaces') && (await txt('.bc-facts')).includes('All colourings64'), `burnside-counting: 6 beads 2 colours = 14 necklaces (${await txt('.bc-answer')})`);
  check((await txt('.bc-facts')).includes('Turns and flips13') && (await txt('.bc-facts')).includes('Mirror twins1'), 'burnside-counting: with flips 13, one mirror pair');
  // bracelets
  await page.selectOption('.bc-ex', '1'); await page.waitForTimeout(400);
  check((await txt('.bc-answer')).startsWith('13 different bracelets'), `burnside-counting: bracelets 13 (${await txt('.bc-answer')})`);
  // cube faces: 57 by turns, five kinds of move, then 56 with mirrors
  await page.selectOption('.bc-ex', '4'); await page.waitForTimeout(400);
  check((await txt('.bc-answer')).startsWith('57 different') && (await page.locator('.bc-rows tr').count()) === 5, 'burnside-counting: cube faces 3 colours = 57 with 5 kinds of turn');
  check((await txt('.bc-ci')).includes('Z = (1/24)'), `burnside-counting: cycle index shown (${(await txt('.bc-ci')).slice(0, 60)})`);
  await page.locator('.bc-rows tr').nth(1).click(); await page.waitForTimeout(200);
  check((await txt('.bc-sread')).includes('colourings stay the same'), 'burnside-counting: tapping a move describes it');
  await page.selectOption('.bc-ex', '5'); await page.waitForTimeout(400);
  check((await txt('.bc-answer')).startsWith('56 different'), 'burnside-counting: with mirror images 56');
  // gallery: tap the first pattern
  await page.locator('.bc-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.bc-cv').boundingBox();
  await page.mouse.click(b.x + 20, b.y + 20); await page.waitForTimeout(200);
  check((await txt('.bc-read')).startsWith('Pattern 1:'), `burnside-counting: tapping a tile reads it (${await txt('.bc-read')})`);
  // tic-tac-toe: 2,862 patterns, 765 from real games
  await page.selectOption('.bc-ex', '9'); await page.waitForTimeout(1500);
  check((await txt('.bc-answer')).includes('765') && (await txt('.bc-answer')).includes('2,862'), `burnside-counting: tic-tac-toe 765 of 2,862 (${await txt('.bc-answer')})`);
  await page.uncheck('.bc-legal'); await page.waitForTimeout(800);
  check((await txt('.bc-answer')).startsWith('2,862 different'), 'burnside-counting: all fills 2,862');
  // broken: forgot flips, 8 beads 3 colours: 834 necklaces but 498 bracelets
  await page.selectOption('.bc-ex', '2'); await page.waitForTimeout(500);
  check((await txt('.bc-answer')).startsWith('834 different necklaces') && (await txt('.bc-facts')).includes('Turns and flips498') && (await txt('.bc-facts')).includes('Mirror twins336'), `burnside-counting: forgetting flips counts 834 instead of 498 (${(await txt('.bc-facts')).slice(0, 200)})`);
  // broken: dividing by the group size gives a non-integer
  await page.selectOption('.bc-ex', '3'); await page.waitForTimeout(400);
  check((await txt('.bc-facts')).includes('Naive guess30.38') && (await txt('.bc-note')).includes('not even a whole number'), 'burnside-counting: naive 729/24 = 30.38 flagged');
  // edge: 20 beads, 3 colours with flips: exact count, no gallery
  await page.selectOption('.bc-ex', '10'); await page.waitForTimeout(500);
  check((await txt('.bc-answer')).startsWith('87,230,157') && !(await page.locator('.bc-cv').isVisible()), 'burnside-counting: 20 beads 3 colours = 87,230,157, too many to list');
  // edge: bad size gives a friendly message
  await page.selectOption('.bc-ex', '0'); await page.fill('.bc-n', '0'); await page.dispatchEvent('.bc-n', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.bc-err').isVisible() && !(await txt('.bc-ui, .bc')).includes('NaN'), 'burnside-counting: size 0 gives a message, no NaN');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bc-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'burnside-counting: CSV downloads');
};
