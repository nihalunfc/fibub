// #T1971 Glove size
export const path = '/everyday/glove-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/glove-size/`); await page.waitForTimeout(300);
  const tx = (s) => page.textContent(s);
  check((await tx('.gs .gs-big')) === 'Size 8 (M)', `glove: 8 in = 8 (${await tx('.gs .gs-big')})`);
  await page.fill('.gs .gs-c', '8.6'); await page.fill('.gs .gs-l', '7.5'); await page.waitForTimeout(80);
  check((await tx('.gs .gs-big')) === 'Size 9 (L)' && (await tx('.gs .gs-note')).includes('between two sizes'), `glove: 8.6 in + 7.5 in length = 9 (${await tx('.gs .gs-big')})`);
  await page.fill('.gs .gs-c', '8'); await page.fill('.gs .gs-l', '8'); await page.waitForTimeout(80);
  check((await tx('.gs .gs-big')) === 'Size 10 (XL)' && (await tx('.gs .gs-note')).includes('hand length'), 'glove: long hand length raises the size');
  await page.selectOption('.gs .gs-u', 'cm'); await page.fill('.gs .gs-l', ''); await page.fill('.gs .gs-c', '20.3'); await page.waitForTimeout(80);
  check((await tx('.gs .gs-big')) === 'Size 8 (M)', 'glove: 20.3 cm = 8');
  await page.selectOption('.gs .gs-use', 'golf'); await page.waitForTimeout(80);
  check((await tx('.gs .gs-use-note')).includes('Golf gloves'), 'glove: golf note');
  await page.fill('.gs .gs-c', ''); await page.waitForTimeout(80);
  check((await tx('.gs .gs-big')) === 'Size?' && !(await tx('.gs')).includes('NaN'), 'glove: blank is friendly');
};
