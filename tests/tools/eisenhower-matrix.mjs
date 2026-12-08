// #T1615 Eisenhower matrix
export const path = '/everyday/eisenhower-matrix/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/eisenhower-matrix/`); await page.waitForTimeout(400);
  const n = (qd) => page.locator(`.em .em-box[data-q="${qd}"] li`).count();
  check((await n('do')) === 1 && (await n('schedule')) === 1 && (await n('delegate')) === 1 && (await n('drop')) === 1, 'eisenhower-matrix: 4 sample tasks, one per box');
  await page.fill('.em .em-text', 'Fix the tap');
  await page.check('.em .em-urgent'); await page.check('.em .em-important');
  await page.click('.em .em-add');
  check((await n('do')) === 2 && (await page.textContent('.em .em-sum')).includes('5 tasks: 2 to do now'), 'eisenhower-matrix: urgent + important -> Do now, summary 5 tasks');
  await page.fill('.em .em-text', 'Learn guitar'); await page.uncheck('.em .em-urgent');
  await page.click('.em .em-add');
  check((await n('schedule')) === 2, 'eisenhower-matrix: important only -> Schedule');
  await page.click('.em .em-add');
  check((await page.textContent('.em .em-say')).includes('Type a task first') && (await page.locator('.em li').count()) === 6, 'eisenhower-matrix: blank task gives a message');
  await page.selectOption('.em .em-box[data-q="drop"] select', 'delegate');
  check((await n('drop')) === 0 && (await n('delegate')) === 2, 'eisenhower-matrix: move menu sends a task to Delegate');
  await page.click('.em .em-box[data-q="do"] [data-del]');
  check((await n('do')) === 1, 'eisenhower-matrix: Done removes a task');
  // Opt-in keep: unticked by default, ticking saves, Clear removes
  check(!(await page.isChecked('.em .em-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-eisenhower-v1'))) === null, 'eisenhower-matrix: nothing stored by default');
  await page.check('.em .em-remember');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-eisenhower-v1')).length)) === 5, 'eisenhower-matrix: ticking keeps 5 tasks');
  await page.click('.em .em-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-eisenhower-v1'))) === null, 'eisenhower-matrix: Clear deletes saved tasks');
};
