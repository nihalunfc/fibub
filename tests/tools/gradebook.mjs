// #T1550 Gradebook
export const path = '/everyday/gradebook/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/gradebook/`); await page.waitForTimeout(400);
  await page.evaluate(() => localStorage.removeItem('fibub-gradebook-v1')); await page.reload(); await page.waitForTimeout(300);
  const rowOf = async (i) => [(await page.locator('.gb .gb-scores tbody tr').nth(i).locator('.o-pct').textContent()), (await page.locator('.gb .gb-scores tbody tr').nth(i).locator('.o-let').textContent())];
  const sum = async () => (await page.textContent('.gb .gb-sum')).trim();
  check(JSON.stringify(await rowOf(0)) === '["90","A"]' && JSON.stringify(await rowOf(1)) === '["70.5","C"]' && JSON.stringify(await rowOf(3)) === '["49.5","F"]', 'gradebook: sample grades 90 A, 70.5 C, 49.5 F (drop lowest homework)');
  check((await sum()).includes('Class average 76.9% (highest 97.5%, lowest 49.5%)'), 'gradebook: class average 76.9, high 97.5, low 49.5');
  await page.locator('.gb .gb-cats tbody tr').nth(0).locator('input').nth(2).fill('0');
  check(JSON.stringify(await rowOf(0)) === '["85","B"]', 'gradebook: no drop-lowest lowers Ava to 85 (B on the 90/80 scale)');
  await page.fill('.gb .gb-scale', '85 A\n0 F');
  check((await rowOf(0))[1] === 'A' && (await rowOf(1))[1] === 'F', 'gradebook: edited scale 85 A, 0 F');
  await page.fill('.gb .gb-scale', '90 A');
  check((await page.textContent('.gb .gb-msg')).includes('starting at 0'), 'gradebook: scale without 0 line gives a message');
  await page.fill('.gb .gb-scale', '90 A\n0 F');
  await page.setInputFiles('.gb .gb-file', { name: 'g.csv', mimeType: 'text/csv', buffer: Buffer.from('Student,T1\nZed,50\nYan,\n') });
  await page.waitForTimeout(300);
  check((await page.locator('.gb .gb-scores tbody tr').count()) === 2 && (await sum()).startsWith('1 of 2 graded'), 'gradebook: CSV import, one student ungraded');
  check(JSON.stringify(await rowOf(1)) === '["-","-"]' && !(await page.textContent('.gb')).includes('NaN'), 'gradebook: ungraded student shows dashes, no NaN');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.gb .gb-csv')]); const ch = []; for await (const c of await d.createReadStream()) ch.push(c);
  check(Buffer.concat(ch).toString().startsWith('Student,T1,Overall %,Grade\nCategory,Homework,,\nMax points,100,,\nZed,50,50,F'), 'gradebook: CSV export has category and max rows');
  check((await page.evaluate(() => localStorage.getItem('fibub-gradebook-v1'))) === null, 'gradebook: nothing stored until the box is ticked');
};
