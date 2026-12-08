// #T1582 Pregnancy weight gain
export const path = '/everyday/pregnancy-weight-gain/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pregnancy-weight-gain/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.pwg ${s}`)).replace(/\s+/g, ' ');
  let f = await txt('.pwg-facts');
  check(f.includes('BMI before pregnancy 22') && f.includes('Normal weight'), 'pregnancy-weight-gain: 60 kg and 165 cm is BMI 22, normal weight');
  check((await txt('.pwg-head')).includes('11.5 to 16 kg (25.4 to 35.3 lb)'), 'pregnancy-weight-gain: normal range 11.5 to 16 kg');
  await page.fill('.pwg .pwg-w', '70'); await page.waitForTimeout(100);
  check((await txt('.pwg-head')).includes('7 to 11.5 kg') && (await txt('.pwg-facts')).includes('Overweight'), 'pregnancy-weight-gain: 70 kg is overweight, 7 to 11.5 kg');
  await page.check('.pwg .pwg-tw'); await page.waitForTimeout(100);
  check((await txt('.pwg-head')).includes('14 to 23 kg'), 'pregnancy-weight-gain: twins overweight 14 to 23 kg');
  await page.uncheck('.pwg .pwg-tw'); await page.fill('.pwg .pwg-w', '60'); await page.fill('.pwg .pwg-wk', '40'); await page.fill('.pwg .pwg-cw', '70'); await page.click('.pwg .pwg-add'); await page.waitForTimeout(100);
  check((await txt('.pwg-status')).includes('below it'), 'pregnancy-weight-gain: 10 kg gain at week 40 is below the range');
  await page.click('.pwg .pwg-clear'); await page.waitForTimeout(100);
  check((await txt('.pwg-list')) === '', 'pregnancy-weight-gain: Clear removes entries');
};
