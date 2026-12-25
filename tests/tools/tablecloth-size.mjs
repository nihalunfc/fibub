// #T2239 Tablecloth size
export const path = '/everyday/tablecloth-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/tablecloth-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tcs .${s}`)).trim();
  // 30 x 72 in table, 8 in drop: 46 x 88 in; smallest shop size that covers it is 60 x 102 (15 in all round)
  check((await t('tcs-big')) === 'Cloth: 46 × 88 in (117 × 224 cm)', 'tablecloth-size: 30 x 72 table + 8 in drop = 46 x 88 in');
  check((await t('tcs-std')).includes('60 × 102 in (152 × 259 cm), which hangs 15 in (38 cm) all round') && (await t('tcs-alt')).includes('60 × 84 in (152 × 213 cm), which hangs 15 in (38 cm) on the sides and 6 in (15 cm) at the ends'), 'tablecloth-size: nearest 60 x 102, smaller 60 x 84 hangs 6 in at the ends');
  check((await t('tcs-seat')).includes('seats about 8. 8 napkins') && (await t('tcs-run')).includes('10 × 88 in'), 'tablecloth-size: seats 8, 8 napkins, runner 10 x 88 in');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  check((await t('tcs-fab')).includes('2.5 yd (2.3 m)') && (await t('tcs-fab')).includes('one piece') && (await t('tcs-napf')).includes('2.4 yd (2.2 m) (2 across, 4 rows)'), 'tablecloth-size: fabric 48 x 90 cut = 2.5 yd one piece; 8 napkins of 22 in cut = 88 in');
  // To the floor with a 30 in high table: 90 x 132, an exact shop size; sewing needs 2 panels of 134 in
  await page.selectOption('.tcs [data-k="style"]', 'floor');
  check((await t('tcs-big')).startsWith('Cloth: 90 × 132 in') && (await t('tcs-std')).includes('90 × 132 in (229 × 335 cm), which hangs 30 in (76 cm) all round') && (await t('tcs-fab')).includes('7.4 yd (6.8 m)') && (await t('tcs-fab')).includes('2 panels'), 'tablecloth-size: floor length 90 x 132, 2 panels, 7.4 yd');
  // Round 60 in, formal 12 in drop: 84 round -> 90 round (15 in drop), seats 8
  await page.selectOption('.tcs [data-k="shape"]', 'round');
  await page.selectOption('.tcs [data-k="style"]', 'formal');
  await page.fill('.tcs [data-k="w"]', '60');
  check((await t('tcs-big')) === 'Cloth: 84 in (213 cm) round' && (await t('tcs-std')).includes('90 in (229 cm) round, which hangs 15 in (38 cm) all round') && (await page.isHidden('.tcs .tcs-l')), 'tablecloth-size: 60 in round + 12 in -> 84 round, shop 90 round, length box hidden');
  // Centimetres: the rectangle converts to 76 x 183 cm and a 20 cm drop
  await page.selectOption('.tcs [data-k="shape"]', 'rect'); await page.fill('.tcs [data-k="w"]', '30');
  await page.selectOption('.tcs [data-k="style"]', 'casual');
  await page.selectOption('.tcs [data-k="unit"]', 'cm');
  check((await page.inputValue('.tcs [data-k="l"]')) === '183' && (await t('tcs-big')) === 'Cloth: 116 × 223 cm (45.7 × 87.8 in)', 'tablecloth-size: cm mode 76 x 183 cm + 20 cm = 116 x 223 cm');
  await page.fill('.tcs [data-k="w"]', '0');
  check((await t('tcs-big')).includes('more than 0') && !(await page.textContent('.tcs')).includes('NaN'), 'tablecloth-size: zero width gives a message, no NaN');
};
