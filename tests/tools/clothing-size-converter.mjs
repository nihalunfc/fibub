// #T1542 Clothing sizes
export const path = '/everyday/clothing-size-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/clothing-size-converter/`); await page.waitForTimeout(300);
  const big = async () => (await page.textContent('.csc .csc-big')).trim();
  const mres = async () => (await page.textContent('.csc .csc-mres')).trim();
  const b = await big();
  check(b.includes('UK 12') && b.includes('US 8') && b.includes('EU 40') && b.includes('Japan 11'), 'clothing-size-converter: default UK 12 = US 8, EU 40, Japan 11');
  check((await page.textContent('.csc .csc-conv tbody')).includes('91 to 94 cm') && (await page.textContent('.csc .csc-conv tbody')).includes('97 to 100 cm'), 'clothing-size-converter: UK 12 bust 91 to 94 cm, hip 97 to 100 cm');
  check((await mres()).includes('UK 12') && (await mres()).includes('(M)'), 'clothing-size-converter: 92/72/99 cm points to UK 12, M');
  await page.fill('.csc [data-m="waist"]', '80');
  check((await mres()).includes('UK 16') && (await mres()).includes('Set by your waist'), 'clothing-size-converter: waist 80 cm pushes the size to UK 16');
  await page.selectOption('.csc [data-k="unit"]', 'in');
  check((await page.textContent('.csc .csc-conv tbody')).includes('35.8 to 37 in'), 'clothing-size-converter: inches shown, bust 35.8 to 37 in');
  await page.selectOption('.csc [data-k="grp"]', 'm-tops');
  const m = await big();
  check(m.includes('US / UK 40') && m.includes('EU 50') && m.includes('Australia 102') && m.includes('Japan LL'), "clothing-size-converter: men's US 40 = EU 50, AU 102, Japan LL");
  await page.selectOption('.csc [data-k="sys"]', 'letter'); await page.selectOption('.csc [data-k="val"]', 'M');
  check((await page.locator('.csc .csc-conv tbody tr').count()) === 1, "clothing-size-converter: men's tops letter M is one row");
  await page.selectOption('.csc [data-k="grp"]', 'w-tops'); await page.selectOption('.csc [data-k="sys"]', 'letter'); await page.selectOption('.csc [data-k="val"]', 'S');
  check((await page.locator('.csc .csc-conv tbody tr').count()) === 2 && (await big()).includes('UK 8 to 10'), "clothing-size-converter: women's letter S covers UK 8 and 10");
  await page.selectOption('.csc [data-k="unit"]', 'cm'); await page.fill('.csc [data-m="bust"]', '-4');
  check((await mres()).includes('above 0') && !(await page.textContent('.csc')).includes('NaN'), 'clothing-size-converter: negative bust gives a message, no NaN');
  await page.fill('.csc [data-m="bust"]', '200'); await page.fill('.csc [data-m="waist"]', ''); await page.fill('.csc [data-m="hip"]', '');
  check((await page.textContent('.csc .csc-warn')).includes('above this chart'), 'clothing-size-converter: huge bust says it is above the chart');
};
