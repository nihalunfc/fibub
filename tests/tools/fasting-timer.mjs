// #T1543 Fasting timer
export const path = '/everyday/fasting-timer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/fasting-timer/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.ft ${s}`)).trim();
  check((await t('.ft-plan-say')) === 'Fast 16 hours, then eat within 8 hours.', 'fasting-timer: 16:8 says fast 16 h, eat 8 h');
  check((await t('.ft-state')).includes('Not fasting'), 'fasting-timer: idle before Start');
  // Started 4 hours ago -> about 4:00:0x elapsed, about 12 h left
  const ago = await page.evaluate(() => { const d = new Date(Date.now() - 4 * 3600000); const p = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`; });
  await page.fill('.ft [data-k="start"]', ago);
  await page.click('.ft .ft-go'); await page.waitForTimeout(300);
  const el = await t('.ft-el');
  check(/^4:0[0-1]:\d\d$/.test(el), 'fasting-timer: started 4 h ago shows 4:00 elapsed (' + el + ')');
  check(/^11:5\d:\d\d left/.test(await t('.ft-rem')), 'fasting-timer: about 12 h left of 16');
  await page.click('.ft [data-p="20"]');
  check(/^15:5\d:\d\d left/.test(await t('.ft-rem')), 'fasting-timer: switching to 20:4 gives 16 h left');
  await page.click('.ft [data-p="custom"]'); await page.fill('.ft [data-k="custom"]', '0');
  check((await t('.ft-plan-say')).includes('above 0'), 'fasting-timer: 0 hours custom gives a message');
  await page.fill('.ft [data-k="custom"]', '3');
  check((await t('.ft-rem')).startsWith('Goal reached'), 'fasting-timer: 3 h goal after 4 h shows goal reached');
  await page.click('.ft .ft-stop');
  check((await page.locator('.ft .ft-hist tbody tr').count()) === 1 && (await t('.ft-sum')).includes('1 fast, 1 reached'), 'fasting-timer: history has 1 done fast');
  check(await page.evaluate(() => localStorage.getItem('fibub-fasting-v1') === null), 'fasting-timer: nothing stored unless the box is ticked');
  await page.check('.ft [data-k="keep"]');
  check(await page.evaluate(() => localStorage.getItem('fibub-fasting-v1') !== null), 'fasting-timer: ticking the box stores history');
  await page.click('.ft .ft-clear');
  check(await page.evaluate(() => localStorage.getItem('fibub-fasting-v1') === null) && (await page.locator('.ft .ft-hist tbody tr').count()) === 0, 'fasting-timer: Clear removes it');
};
