// #T1417 File Type
export const path = '/everyday/file-type-detector/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/file-type-detector/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.ft .${c}`)).trim();
  await page.setInputFiles('.ft .ft-file', { name: 'photo.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('%PDF-1.7\n1 0 obj\n') });
  await page.waitForTimeout(300);
  check((await t('ft-type')) === 'PDF document', 'file-type: PDF content named .jpg is a PDF');
  check((await t('ft-ext')).startsWith('Warning'), 'file-type: warns on extension mismatch');
  check((await t('ft-hex')).includes('25 50 44 46 2d'), 'file-type: hex dump shows the %PDF- bytes');
  await page.setInputFiles('.ft .ft-file', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]) });
  await page.waitForTimeout(300);
  check((await t('ft-type')) === 'PNG image' && (await t('ft-ext')).includes('fits'), 'file-type: PNG matches its extension');
};
