// #T1585 Username generator
export const path = '/everyday/username-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/username-generator/`); await page.waitForTimeout(300);
  const names = async () => (await page.$$eval('.ug .ug-list code', (e) => e.map((x) => x.textContent)));
  let n = await names();
  check(n.length === 2 && n.every((s) => /^(sam|chess)+$/.test(s)), 'username: combines the name and hobby');
  await page.check('.ug [data-s="numbers"]');
  n = await names();
  check(n.length > 0 && n.every((s) => /\d{2,4}$/.test(s)), 'username: add numbers puts digits at the end');
  await page.fill('.ug .ug-max', '6');
  n = await names();
  check(n.length > 0 && n.every((s) => s.length <= 6), 'username: length limit 6 respected');
  await page.uncheck('.ug [data-s="numbers"]'); await page.check('.ug [data-s="words"]'); await page.fill('.ug .ug-max', '20'); await page.fill('.ug .ug-count', '5');
  await page.selectOption('.ug .ug-sep', '_');
  n = await names();
  check(n.length === 5 && n.every((s) => s.includes('_')), 'username: five names with underscores');
};
