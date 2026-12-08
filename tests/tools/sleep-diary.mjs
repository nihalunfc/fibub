// #T1616 Sleep diary
export const path = '/everyday/sleep-diary/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sleep-diary/`); await page.waitForTimeout(400);
  const eff = async () => (await page.textContent('.sd .sd-eff')).trim();
  // Example nights: 87.5%, 78.6%, 90.6% -> mean 85.6%
  check((await eff()) === '85.6%', 'sleep-diary: 3 example nights average 85.6% efficiency');
  const first = (await page.textContent('.sd .sd-body tr')).replace(/\s+/g, ' ');
  check(first.includes('8 h 00 min') && first.includes('7 h 00 min') && first.includes('87.5%'), 'sleep-diary: 23:00 to 07:00, 20 + 40 min awake -> 7 h asleep, 87.5%');
  check((await page.textContent('.sd .sd-say')).includes('Over 3 nights'), 'sleep-diary: blank nights are skipped');
  // Edge: awake longer than time in bed
  await page.fill('.sd .sd-night:nth-child(1) [data-f="awake"]', '600');
  check((await page.textContent('.sd .sd-body tr[data-bad]')).includes('as long as the time in bed') && !(await page.textContent('.sd')).includes('NaN'), 'sleep-diary: awake time longer than bed time gives a message');
  await page.fill('.sd .sd-night:nth-child(1) [data-f="awake"]', '40');
  // Add a 4th night crossing midnight with no wake time problems: 00:30 to 08:30, 0 + 0 -> 100%
  await page.fill('.sd .sd-night:nth-child(4) [data-f="inBed"]', '00:30'); await page.fill('.sd .sd-night:nth-child(4) [data-f="outBed"]', '08:30');
  check((await eff()) === '89.2%', 'sleep-diary: a 100% night makes the 4-night mean 89.2%');
  await page.selectOption('.sd .sd-n', '14');
  check((await page.locator('.sd .sd-night').count()) === 14, 'sleep-diary: 14 nights shown');
  await page.click('.sd .sd-blank');
  check((await page.textContent('.sd .sd-say')).includes('Fill in when you got into') && !(await page.textContent('.sd')).includes('NaN'), 'sleep-diary: blank diary gives a message');
  check(!(await page.isChecked('.sd .sd-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-sleep-diary-v1'))) === null, 'sleep-diary: nothing stored by default');
  await page.check('.sd .sd-remember');
  check((await page.evaluate(() => localStorage.getItem('fibub-sleep-diary-v1'))) !== null, 'sleep-diary: ticking keeps the diary');
  await page.click('.sd .sd-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-sleep-diary-v1'))) === null, 'sleep-diary: Clear removes it');
};
