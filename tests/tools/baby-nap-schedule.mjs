// #T1728 Baby nap schedule
export const path = '/everyday/baby-nap-schedule/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-nap-schedule/`); await page.waitForTimeout(300);
  const list = async () => (await page.locator('.bns .bns-list li').allTextContents()).map((s) => s.trim());
  const L = await list();
  check(L.length === 5 && L[1].includes('9:00 am to 10:15 am (1 h 15 min)') && L[2].includes('12:30 pm to 1:45 pm') && L[4].includes('7:15 pm'), 'baby-nap-schedule: 6 months, wake 7:00 = naps 9:00, 12:30, 4:00 pm and bed 7:15 pm');
  check((await page.textContent('.bns .bns-sum')).includes('Naps add up to 3 h 15 min'), 'baby-nap-schedule: nap total 3 h 15 min');
  await page.fill('.bns [data-k="age"]', '14');
  const L2 = await list();
  check(L2.length === 4 && L2[1].includes('9:45 am to 11:15 am') && L2[3].includes('7:15 pm'), 'baby-nap-schedule: 14 months = 2 naps, bed 7:15 pm');
  await page.fill('.bns [data-k="wake"]', '06:00');
  check((await list())[1].includes('8:45 am'), 'baby-nap-schedule: earlier wake-up shifts the plan');
  await page.evaluate(() => document.querySelectorAll('.bns details').forEach((d) => (d.open = true)));
  await page.fill('.bns [data-k="win"]', '120'); await page.selectOption('.bns [data-k="naps"]', '3');
  check((await list()).length === 5, 'baby-nap-schedule: overriding to 3 naps gives 5 lines');
  await page.fill('.bns [data-k="age"]', '40');
  check((await page.textContent('.bns .bns-say')).includes('up to 3 years') && (await page.locator('.bns .bns-list li').count()) === 0, 'baby-nap-schedule: age over 3 years gives a message');
  await page.fill('.bns [data-k="age"]', '-1');
  check((await page.textContent('.bns .bns-say')).includes('0 or more') && !(await page.textContent('.bns')).includes('NaN'), 'baby-nap-schedule: negative age gives a message, no NaN');
};
