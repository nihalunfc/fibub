// #T1199 Eye break timer
export const path = '/everyday/eye-break-timer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/eye-break-timer/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.eb .${c}`)).trim();
  check((await t('eb-time')) === '20:00' && (await t('eb-phase')) === 'Ready', 'eye-break-timer: starts ready at 20:00');
  await page.fill('.eb [data-k="every"]', '45');
  check((await t('eb-time')) === '45:00', 'eye-break-timer: changing the gap to 45 min shows 45:00');
  await page.fill('.eb [data-k="every"]', '0');
  await page.click('.eb-go');
  check((await t('eb-say')).includes('between 0.1 and 240') && !(await page.textContent('.eb')).includes('NaN'), 'eye-break-timer: 0 minutes gives a message');
  await page.fill('.eb [data-k="every"]', '0.1'); await page.fill('.eb [data-k="len"]', '3');
  await page.click('.eb-go');
  check((await t('eb-phase')).startsWith('Screen time'), 'eye-break-timer: running shows screen time');
  await page.waitForTimeout(6800);
  check((await t('eb-phase')) === 'Look away now' && !(await page.locator('.eb-alert').isHidden()) && (await t('eb-alert')).includes('20 feet (6 m)'), 'eye-break-timer: after 6 s the break alert shows "20 feet (6 m)"');
  await page.waitForTimeout(3500);
  check((await t('eb-phase')).startsWith('Screen time') && (await t('eb-say')).includes('Breaks taken this session: 1'), 'eye-break-timer: break ends, 1 break counted');
  await page.click('.eb-go');
  check((await t('eb-phase')) === 'Ready', 'eye-break-timer: Stop returns to ready');
  // Work hours in the past: from 00:00 to 00:01 is outside unless run at midnight
  await page.check('.eb [data-k="hours"]'); await page.fill('.eb [data-k="from"]', '03:00'); await page.fill('.eb [data-k="to"]', '03:01');
  await page.click('.eb-go'); await page.waitForTimeout(800);
  const now = new Date(); const inside = now.getHours() === 3 && now.getMinutes() === 0;
  check(inside || (await t('eb-phase')).startsWith('Outside work hours'), 'eye-break-timer: outside work hours it pauses');
};
