// #T1210 Fence calculator
export const path = '/everyday/fence-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/fence-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.fc .${s}`)).trim();
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('fc-posts')) === '10 posts', 'fence-calculator: 12 m + 8 m, 2.4 m spacing, continuous -> 6 + 5 - 1 = 10 posts');
  check((await t('fc-rails')).startsWith('Rails: 18 lengths of 2.4 m (42 m in all'), 'fence-calculator: 2 rails x 20 m x 1.05 = 42 m -> 18 lengths');
  check((await t('fc-pick')).startsWith('Pickets: 210 (200 plus 5% waste)'), 'fence-calculator: 20 m / 0.1 m = 200 pickets, 210 with waste');
  check((await t('fc-conc')).includes('36.4 litres a hole') && (await t('fc-conc')).includes('364 litres in all = 22 bags'), 'fence-calculator: 36.4 L a hole, 364 L, 22 bags');
  await page.selectOption('.fc [data-k="lay"]', 'sep');
  check((await t('fc-posts')) === '11 posts', 'fence-calculator: separate runs -> 11 posts');
  await page.fill('.fc .fc-runs li:nth-child(1) .fc-rg', '1');
  check((await t('fc-posts')) === '13 posts' && (await t('fc-len')).startsWith('Fence length 20 m (19 m of fence plus 1 gate)'), 'fence-calculator: one gate in the 12 m run -> 2 sections of 5.5 m = 8 posts + 5 = 13');
  await page.fill('.fc [data-k="c-post"]', '20'); await page.fill('.fc [data-k="c-bag"]', '7');
  check((await t('fc-cost')).startsWith('Cost: about'), 'fence-calculator: prices give a cost');
  await page.check('.fc [data-k="pan"]');
  check((await t('fc-rails')).startsWith('Panels:') && (await t('fc-pick')) === '', 'fence-calculator: panels mode hides rails and pickets');
  await page.fill('.fc .fc-runs li:nth-child(2) .fc-rl', '-3');
  check((await t('fc-say')).includes('length more than 0') && !(await page.textContent('.fc')).includes('NaN'), 'fence-calculator: negative run gives a message');
};
