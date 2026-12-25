// #T1972 Hat size
export const path = '/everyday/hat-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hat-size/`); await page.waitForTimeout(300);
  const tx = (s) => page.textContent(s);
  check((await tx('.ht .ht-big')) === 'US 7 1/8, M', `hat: 57 cm (${await tx('.ht .ht-big')})`);
  check((await tx('.ht .ht-tab')).includes('UK fitted7'), 'hat: UK 7');
  await page.selectOption('.ht .ht-u', 'in'); await page.fill('.ht .ht-v', '22'); await page.waitForTimeout(80);
  check((await tx('.ht .ht-big')).startsWith('US 7,'), `hat: 22 in = US 7 (${await tx('.ht .ht-big')})`);
  await page.selectOption('.ht .ht-age', '1'); await page.waitForTimeout(80);
  check((await page.inputValue('.ht .ht-v')) === '40' && (await tx('.ht .ht-big')).startsWith('US 5, Child'), `hat: 3 months fills 40 cm (${await tx('.ht .ht-big')})`);
  await page.fill('.ht .ht-v', '0'); await page.waitForTimeout(80);
  check((await tx('.ht .ht-big')) === 'Size?' && !(await tx('.ht')).includes('NaN'), 'hat: zero is friendly');
};
