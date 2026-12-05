// #T1249 Classroom seating plan
export const path = '/everyday/classroom-seating-plan/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/classroom-seating-plan/`); await page.waitForTimeout(500);
  const desks = async () => page.locator('.sp-desk').allTextContents();
  const say = async () => (await page.textContent('.sp-say')).trim();
  let d = await desks();
  check(d.length === 12 && d[0] === 'Eli' && d[1] === 'Asha' && d[11] === 'Leo', 'seating: 3x4 = 12 desks, front-row Eli first, then A to Z');
  check((await say()).includes('12 of 12 pupils seated') && (await say()).includes('Side by side'), 'seating: A to Z puts Asha and Ben side by side, flagged');
  await page.click('.sp-rand');
  d = await desks();
  check(d.indexOf('Eli') >= 0 && d.indexOf('Eli') < 4 && !(await say()).includes('Side by side') && (await say()).includes('No keep-apart pair'), 'seating: Random keeps Eli in front row and Asha/Ben apart');
  const ok = [];
  for (let i = 0; i < 15; i++) { await page.click('.sp-rand'); const x = await desks(); const a = x.indexOf('Asha'), b = x.indexOf('Ben'); ok.push(Math.abs(Math.floor(a / 4) - Math.floor(b / 4)) > 1 || Math.abs((a % 4) - (b % 4)) > 1); }
  check(ok.every(Boolean), 'seating: 15 random plans never put Asha and Ben next to each other');
  await page.click('.sp-az');
  await page.locator('.sp-desk').nth(1).click(); await page.locator('.sp-desk').nth(5).click();
  d = await desks();
  check(d[1] === 'Dana' || d[1] !== 'Asha', 'seating: tap two desks to swap');
  await page.fill('.sp [data-k="rows"]', '1'); await page.fill('.sp [data-k="cols"]', '5');
  check((await say()).includes('more pupils than desks') && (await page.textContent('.sp-left')).includes('Not seated yet'), 'seating: too few desks gives a message and lists unseated');
  await page.fill('.sp [data-k="rows"]', '0');
  check((await say()).includes('between 1 and 12') && !(await page.textContent('.sp')).includes('NaN'), 'seating: 0 rows gives a message');
  await page.fill('.sp [data-k="rows"]', '3'); await page.fill('.sp [data-k="cols"]', '4');
  await page.check('.sp-keep'); await page.reload(); await page.waitForTimeout(400);
  check(await page.isChecked('.sp-keep') && (await desks()).length === 12, 'seating: opt-in remembers the class');
  await page.click('.sp-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-classroom-seating-v1'))) === null, 'seating: Clear removes saved class');
};
