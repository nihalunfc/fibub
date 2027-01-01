// #T2363 AVIF converter
export const path = '/everyday/avif-converter/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/avif-converter/`); await page.waitForTimeout(300);
  // a 300x200 photo-like gradient with noise-free shapes, as PNG
  const b64 = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 300; c.height = 200; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 300, 200); g.addColorStop(0, '#d03030'); g.addColorStop(1, '#3050d0'); x.fillStyle = g; x.fillRect(0, 0, 300, 200); x.fillStyle = '#f0e060'; x.beginPath(); x.arc(150, 100, 50, 0, 7); x.fill(); return c.toDataURL('image/png').split(',')[1]; });
  const png = Buffer.from(b64, 'base64');
  await page.setInputFiles('.av-file', [{ name: 'one.png', mimeType: 'image/png', buffer: png }, { name: 'two.png', mimeType: 'image/png', buffer: png }]);
  await page.waitForTimeout(300);
  check((await page.locator('.av-list li').count()) === 2, 'avif-converter: lists both pictures');
  await page.click('.av-go');
  await page.waitForFunction(() => document.querySelector('.av-total')?.textContent.includes('converted') || document.querySelector('.av-list .err'), null, { timeout: 90000 });
  const st = await page.locator('.av-list .st').allTextContents();
  check(st.every((s) => s.includes('→') && s.includes('smaller')), 'avif-converter: shows before and after size, got ' + st.join(' | '));
  check((await page.textContent('.av-total')).startsWith('2 converted'), 'avif-converter: total line');
  // the file really is AVIF and decodes
  // The site's CSP does not let a page fetch() its own blob: links, so read the file by downloading it.
  const first = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.av-list a >> nth=0')]); return readFileSync(await d.path()); };
  const info = await page.evaluate(async (b64) => { const a = document.querySelector('.av-list a'); const b = new Blob([Uint8Array.from(atob(b64), (c) => c.charCodeAt(0))], { type: 'image/avif' }); const head = new Uint8Array(await b.slice(0, 16).arrayBuffer()); let ok = false, w = 0, h = 0; try { const bmp = await createImageBitmap(b); w = bmp.width; h = bmp.height; ok = true; } catch {} return { type: b.type, ftyp: String.fromCharCode(...head.slice(4, 12)), ok, w, h, name: a.download }; }, (await first()).toString('base64'));
  check(info.ftyp === 'ftypavif' && info.name === 'one.avif', 'avif-converter: output is AVIF named one.avif, got ' + JSON.stringify(info));
  check(!info.ok || (info.w === 300 && info.h === 200), 'avif-converter: AVIF decodes back at 300x200 (if this browser can decode AVIF), got ' + info.w + 'x' + info.h);
  const [z] = await Promise.all([page.waitForEvent('download'), page.click('.av-zip')]);
  check(z.suggestedFilename() === 'converted-pictures.zip', 'avif-converter: ZIP of both');
  // quality changes the size: lower quality, smaller or equal file
  const size1 = (await first()).length;
  await page.fill('.av-q', '10'); await page.click('.av-go');
  await page.waitForFunction(() => document.querySelector('.av-total')?.textContent.includes('converted'), null, { timeout: 90000 }); await page.waitForTimeout(300);
  const size2 = (await first()).length;
  check(size2 < size1, `avif-converter: quality 10 is smaller than 60 (${size2} < ${size1})`);
  // back to JPG
  await page.selectOption('.av-to', 'image/jpeg'); await page.click('.av-go');
  await page.waitForFunction(() => document.querySelector('.av-list a')?.download.endsWith('.jpg'), null, { timeout: 30000 });
  check(true, 'avif-converter: converts to JPG');
  // not a picture
  await page.setInputFiles('.av-file', { name: 'notes.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  check((await page.textContent('.av-msg')).includes('do not look like pictures'), 'avif-converter: rejects a text file with a message');
};
