// #T1578 EXIF viewer
export const path = '/documents/exif-viewer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/exif-viewer/`); await page.waitForTimeout(300);
  // Minimal JPEG: little-endian TIFF with Make "Cam" and Orientation 6.
  const t = [0x49, 0x49, 42, 0, 8, 0, 0, 0, 2, 0, 0x0f, 0x01, 2, 0, 4, 0, 0, 0, 0x43, 0x61, 0x6d, 0, 0x12, 0x01, 3, 0, 1, 0, 0, 0, 6, 0, 0, 0, 0, 0, 0, 0];
  const app1 = [...Buffer.from('Exif\0\0', 'latin1'), ...t]; const len = app1.length + 2;
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe1, len >> 8, len & 255, ...app1, 0xff, 0xd9]);
  await page.setInputFiles('.ev .ev-file', { name: 'p.jpg', mimeType: 'image/jpeg', buffer: jpeg });
  await page.waitForTimeout(500);
  const txt = await page.innerText('.ev .ev-res');
  check(txt.includes('Cam'), 'exif: make shown');
  check(txt.includes('Rotated 90'), 'exif: orientation 6 shown as rotated');
  check(await page.isHidden('.ev .ev-warn'), 'exif: no location warning without GPS');
};
