// #T1468 MIME types
export const path = '/everyday/mime-types/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/mime-types/`); await page.waitForTimeout(300);
  const head = async () => (await page.innerText('.mt .mt-head')).trim();
  await page.fill('.mt .mt-q', '.png');
  check((await head()) === '.png is image/png', 'mime-types: .png gives image/png');
  check((await page.innerText('.mt .mt-line')).includes('Content-Type: image/png'), 'mime-types: header line shown');
  await page.fill('.mt .mt-q', 'image/jpeg');
  check((await head()).includes('.jpg') && (await head()).includes('.jpeg'), 'mime-types: reverse lookup lists jpg and jpeg');
  await page.fill('.mt .mt-q', '');
  await page.selectOption('.mt .mt-g', 'font');
  const rows = await page.locator('.mt-tbl tbody tr').allInnerTexts();
  check(rows.length > 3 && rows.every((r) => r.includes('font/')), 'mime-types: font filter shows font rows');
  await page.fill('.mt .mt-q', 'zzzzqq');
  check((await page.innerText('.mt .mt-count')).includes('Nothing matches'), 'mime-types: no match message');
};
