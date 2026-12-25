// #T1973 Belt size
export const path = '/everyday/belt-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/belt-size/`); await page.waitForTimeout(300);
  const tx = (s) => page.textContent(s);
  check((await tx('.bt .bt-big')) === 'Belt size 36 in (91.4 cm)', `belt: trouser 34 = 36 (${await tx('.bt .bt-big')})`);
  check((await tx('.bt .bt-tab')).includes('European (cm, steps of 5)90'), 'belt: EU 90');
  await page.selectOption('.bt .bt-s', 'waist'); await page.selectOption('.bt .bt-u', 'cm'); await page.fill('.bt .bt-v', '86'); await page.waitForTimeout(80);
  check((await tx('.bt .bt-big')).startsWith('Belt size 34 in'), `belt: 86 cm waist = 34 (${await tx('.bt .bt-big')})`);
  await page.selectOption('.bt .bt-s', 'belt'); await page.waitForTimeout(80);
  check((await tx('.bt .bt-big')).startsWith('Belt size 36 in'), 'belt: own belt 36 in');
  await page.fill('.bt .bt-v', '5'); await page.waitForTimeout(80);
  check((await tx('.bt .bt-big')) === 'Size?' && !(await tx('.bt')).includes('NaN'), 'belt: tiny number friendly');
};
