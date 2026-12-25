// #T1575 ZIP maker
export const path = '/documents/zip-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/zip-maker/`); await page.waitForTimeout(300);
  await page.setInputFiles('.zm .zm-files', [
    { name: 'a.txt', mimeType: 'text/plain', buffer: Buffer.from('hello hello hello hello') },
    { name: 'b.txt', mimeType: 'text/plain', buffer: Buffer.from('x'.repeat(2048)) },
  ]);
  check((await page.innerText('.zm .zm-sum')).includes('2 files'), 'zip-maker: two files listed');
  check((await page.innerText('.zm .zm-rows')).includes('2.00 KB'), 'zip-maker: size shown as 2.00 KB');
  await page.click('.zm .zm-rows tr:first-child button');
  check((await page.innerText('.zm .zm-sum')).includes('1 file,'), 'zip-maker: Remove drops a file');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.zm .zm-make')]);
  check(dl.suggestedFilename() === 'archive.zip', 'zip-maker: downloads archive.zip');
  const p = await dl.path(); const fs = await import('node:fs');
  const buf = fs.readFileSync(p); check(buf[0] === 0x50 && buf[1] === 0x4b, 'zip-maker: result starts with PK');
  await page.setInputFiles('.zm .zm-zipin', { name: 't.zip', mimeType: 'application/zip', buffer: buf });
  await page.waitForTimeout(500);
  check((await page.innerText('.zm .zm-orows')).includes('b.txt'), 'zip-maker: opening the ZIP lists b.txt');
};
