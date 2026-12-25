// #T1623 Knitting gauge
export const path = '/everyday/knitting-gauge/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/knitting-gauge/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.kg .${s}`)).trim();
  check((await t('kg-gauge')).startsWith('Your gauge: 2.2 stitches per cm and 3 rows per cm'), 'knitting-gauge: 22 sts, 30 rows over 10 cm = 2.2 and 3 per cm');
  check((await t('kg-cast')).startsWith('Cast on 110 stitches for 50 cm'), 'knitting-gauge: 50 cm wide = 110 stitches');
  await page.fill('.kg [data-k="mul"]', '6');
  check((await t('kg-cast')).startsWith('Cast on 108 stitches'), 'knitting-gauge: multiple of 6 rounds 110 to 108');
  await page.fill('.kg [data-k="mul"]', '1'); await page.fill('.kg [data-k="th"]', '20');
  check((await t('kg-cast')).includes('about 60 rows'), 'knitting-gauge: 20 cm at 3 rows/cm = 60 rows');
  check((await t('kg-resize')).startsWith('100 stitches in the pattern becomes 110'), 'knitting-gauge: 100 sts at 20/10cm -> 110 at 22/10cm');
  check((await t('kg-yarn')).includes('330 g') && (await t('kg-yarn')).includes('7 skeins') && (await t('kg-yarn')).includes('792 m'), 'knitting-gauge: 330 g, 792 m, 7 skeins of 50 g');
  await page.selectOption('.kg [data-k="units"]', 'in');
  check((await page.inputValue('.kg [data-k="over"]')) === '4' && (await t('kg-gauge')).includes('5.5 stitches per in'), 'knitting-gauge: inches: over 4 in, 5.5 sts per in');
  await page.fill('.kg [data-k="over"]', '0');
  check((await t('kg-gauge')).includes('more than 0') && !(await page.textContent('.kg')).includes('NaN'), 'knitting-gauge: zero swatch size gives a message, no NaN');
};
