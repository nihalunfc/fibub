// #T1924 Skate size
export const path = '/everyday/skate-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/skate-size/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.sk ${s}`)).trim();
  check((await t('.sk-big')) === 'Hockey skate: try 9.5 or 10', 'skate-size: men 11 hockey -> 9.5 or 10');
  await page.selectOption('.sk [data-k="kind"]', 'figure');
  check((await t('.sk-big')) === 'Figure skate: try 9.5', 'skate-size: men 11 figure -> 9.5');
  await page.selectOption('.sk [data-k="kind"]', 'hockey'); await page.selectOption('.sk [data-k="scale"]', 'uk'); await page.fill('.sk [data-k="shoe"]', '10');
  check((await t('.sk-big')) === 'Hockey skate: try 8.5 or 9', 'skate-size: UK 10 -> 8.5 or 9');
  await page.selectOption('.sk [data-k="scale"]', 'women'); await page.fill('.sk [data-k="shoe"]', '8');
  check((await t('.sk-big')) === 'Hockey skate: try 6.5 or 7', "skate-size: women's 8 -> 6.5 or 7");
  await page.selectOption('.sk [data-k="scale"]', 'big'); await page.fill('.sk [data-k="shoe"]', '1');
  check((await t('.sk-big')).includes('12.5 (little kids) or 13 (little kids)') && (await t('.sk-notes')).includes('half a size'), 'skate-size: big kids 1 rolls back to little-kids 12.5 or 13, with growth note');
  await page.selectOption('.sk [data-k="scale"]', 'men'); await page.fill('.sk [data-k="shoe"]', '11');
  await page.evaluate(() => document.querySelectorAll('.sk details').forEach((d) => (d.open = true)));
  await page.fill('.sk [data-k="flen"]', '270'); await page.fill('.sk [data-k="fwid"]', '100');
  check((await t('.sk-sub')).includes('2.7') && (await t('.sk-sub')).includes('medium'), 'skate-size: 270 / 100 mm = 2.7, medium width');
  await page.fill('.sk [data-k="shoe"]', '40');
  check((await t('.sk-say')).includes('run from 3 to 16') && !(await page.textContent('.sk')).includes('NaN'), 'skate-size: size 40 on the men scale gives a message, no NaN');
};
