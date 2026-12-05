// #T1085 Referral wait tracker
export const path = '/science/referral-wait-tracker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/referral-wait-tracker/?region=uk`); await page.waitForTimeout(400);
  const R = '.wt ';
  await page.fill(R + '.r-specialty', 'Orthopaedics'); await page.fill(R + '.r-sent', '2020-01-01'); await page.waitForTimeout(100);
  const t = await page.textContent(R + '.wt-next');
  check(t.includes('Call now') && t.includes('call the clinic to check they received it'), 'wait-tracker: old unconfirmed referral says call');
  check((await page.textContent(R + '.wt-next pre')).includes('NHS number'), 'wait-tracker: UK script names NHS number');
  await page.selectOption(R + '.r-status', 'seen'); await page.waitForTimeout(100);
  check((await page.textContent(R + '.wt-next')).includes('Done'), 'wait-tracker: seen is done');
  check(await page.evaluate(() => localStorage.getItem('fibub-referrals-v1')) === null, 'wait-tracker: nothing stored until opted in');
  await page.check(R + '.wt-keep'); await page.waitForTimeout(100);
  check((await page.evaluate(() => localStorage.getItem('fibub-referrals-v1')) || '').includes('Orthopaedics'), 'wait-tracker: opt-in keeps the list');
  await page.click(R + '.wt-clear'); check(await page.evaluate(() => localStorage.getItem('fibub-referrals-v1')) === null, 'wait-tracker: clear removes it');
};
