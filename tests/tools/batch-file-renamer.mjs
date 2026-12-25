// #T1576 Batch file renamer
export const path = '/documents/batch-file-renamer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/batch-file-renamer/`); await page.waitForTimeout(300);
  await page.setInputFiles('.bf .bf-files', [
    { name: 'IMG_001.JPG', mimeType: 'image/jpeg', buffer: Buffer.from('a') },
    { name: 'IMG_002.JPG', mimeType: 'image/jpeg', buffer: Buffer.from('b') },
  ]);
  await page.waitForTimeout(300);
  await page.selectOption('.bf .bf-type', 'replace'); await page.click('.bf .bf-addrule');
  await page.fill('.bf .bf-rule input[type="text"]', 'IMG_');
  await page.locator('.bf .bf-rule input[type="text"]').nth(1).fill('Holiday ');
  let t = await page.innerText('.bf .bf-rows');
  check(t.includes('Holiday 001.JPG') && t.includes('Holiday 002.JPG'), 'renamer: find and replace shown in preview');
  await page.selectOption('.bf .bf-type', 'number'); await page.click('.bf .bf-addrule');
  t = await page.innerText('.bf .bf-rows');
  check(t.includes('Holiday 001_001.JPG') && t.includes('Holiday 002_002.JPG'), 'renamer: numbering rule adds _001 and _002');
  check((await page.innerText('.bf .bf-sum')).includes('No clashes'), 'renamer: no clashes reported');
  await page.locator('.bf .bf-rule').nth(1).locator('select').first().selectOption('start');
  t = await page.innerText('.bf .bf-rows');
  check(t.includes('001_Holiday 001.JPG'), 'renamer: number moved to the start');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bf .bf-zip')]);
  check(dl.suggestedFilename() === 'renamed-files.zip', 'renamer: downloads renamed-files.zip');
};
