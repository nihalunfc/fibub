// #T1970 Military time converter
export const path = '/everyday/military-time-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/military-time-converter/`); await page.waitForTimeout(300);
  const tx = (s) => page.textContent(s);
  check((await tx('.mt .mt-r1')) === '6:30 PM', `military: 1830 = 6:30 PM (${await tx('.mt .mt-r1')})`);
  check((await tx('.mt .mt-w1')).includes('eighteen thirty hours'), 'military: said aloud');
  check((await tx('.mt .mt-r2')).startsWith('1830'), `military: 6:30 PM = 1830 (${await tx('.mt .mt-r2')})`);
  await page.fill('.mt .mt-a', '0000'); await page.waitForTimeout(80);
  check((await tx('.mt .mt-r1')).startsWith('12:00 AM (midnight') && (await tx('.mt .mt-w1')).includes('zero hundred hours'), 'military: 0000 midnight');
  await page.fill('.mt .mt-a', '2460'); await page.waitForTimeout(80);
  check((await tx('.mt .mt-w1')).includes('Hours go'), 'military: bad time gives a friendly message');
  await page.fill('.mt .mt-a', '0745'); await page.waitForTimeout(80);
  check((await tx('.mt .mt-w1')).includes('zero seven forty-five hours') && (await tx('.mt .mt-r1')) === '7:45 AM', 'military: 0745');
  await page.selectOption('.mt .mt-ap', 'AM'); await page.selectOption('.mt .mt-h12', '12'); await page.selectOption('.mt .mt-min', '00'); await page.waitForTimeout(80);
  check((await tx('.mt .mt-r2')).startsWith('0000'), 'military: 12:00 AM = 0000');
  await page.selectOption('.mt .mt-z', 'Z'); await page.waitForTimeout(80);
  check((await tx('.mt .mt-zr')).includes('0000Z'), 'military: zone letter Z');
  check(!(await tx('.mt')).includes('NaN'), 'military: no NaN');
};
