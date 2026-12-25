// #T1194 Medicine schedule
export const path = '/documents/medicine-schedule/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/medicine-schedule/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.ms .ms-day tr').allTextContents()).map((s) => s.replace(/\s+/g, ' ').trim());
  let r = await rows();
  check(r.length === 2 && r[0].startsWith('08:00') && r[1].startsWith('20:00') && r[0].includes('with food'), 'medicine-schedule: default 2 a day -> 08:00 and 20:00, with food');
  check((await page.locator('.ms .ms-cbody tr').count()) === 7 && (await page.locator('.ms .ms-box').count()) === 14, 'medicine-schedule: 7 days x 2 doses = 14 boxes');
  await page.fill('.ms [data-f="n"]', '3');
  r = await rows();
  check(r.length === 3 && r[1].startsWith('15:00') && r[2].startsWith('22:00'), 'medicine-schedule: 3 a day -> 08:00, 15:00, 22:00');
  await page.selectOption('.ms [data-f="mode"]', 'every'); await page.fill('.ms [data-f="n"]', '8');
  r = await rows();
  check(r.map((x) => x.slice(0, 5)).join() === '00:00,08:00,16:00', 'medicine-schedule: every 8 hours from 08:00 -> 00:00, 08:00, 16:00');
  await page.click('.ms .ms-add');
  await page.locator('.ms [data-f="name"]').nth(1).fill('Second');
  r = await rows();
  check(r.length === 5, 'medicine-schedule: a second medicine adds its doses');
  await page.locator('.ms [data-f="start"]').first().fill('2026-12-10'); await page.locator('.ms [data-f="end"]').first().fill('2026-12-01');
  check((await page.textContent('.ms .ms-say')).includes('before the start date') && !(await page.textContent('.ms')).includes('NaN'), 'medicine-schedule: end before start gives a message');
  check((await page.evaluate(() => localStorage.getItem('fibub-medsched-v1'))) === null, 'medicine-schedule: nothing stored until the box is ticked');
};
