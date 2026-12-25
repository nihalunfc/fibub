// #T2355 Carousel maker
export const path = '/everyday/carousel-maker/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/carousel-maker/`); await page.waitForTimeout(800);
  const n = () => page.locator('.cm .cm-strip canvas').count();
  check((await n()) === 5, 'carousel-maker: the sample text makes 5 slides');
  check((await page.textContent('.cm .cm-info')).includes('5 slides, each 1080 × 1350'), 'carousel-maker: says 5 slides of 1080 × 1350');
  await page.fill('.cm .cm-src', 'One | a\n\nTwo\nb\n\nThree'); await page.waitForTimeout(300);
  check((await n()) === 3, 'carousel-maker: blank lines make 3 slides');
  await page.fill('.cm .cm-src', 'A | 1\nB | 2'); await page.selectOption('.cm .cm-size', '1x1'); await page.waitForTimeout(300);
  check((await page.textContent('.cm .cm-info')).includes('2 slides, each 1080 × 1080'), 'carousel-maker: square size 1080 × 1080');
  const [z] = await Promise.all([page.waitForEvent('download'), page.click('.cm .cm-zip')]);
  const zb = readFileSync(await z.path());
  const { unzipSync } = await import('fflate'); const files = unzipSync(new Uint8Array(zb));
  check(Object.keys(files).join() === 'slide-01.png,slide-02.png', 'carousel-maker: ZIP holds slide-01.png and slide-02.png');
  const dv = Buffer.from(files['slide-01.png']); check(dv.readUInt32BE(16) === 1080 && dv.readUInt32BE(20) === 1080, 'carousel-maker: each PNG is 1080 × 1080');
  const [p] = await Promise.all([page.waitForEvent('download'), page.click('.cm .cm-pdf')]);
  const pb = readFileSync(await p.path()); const { PDFDocument } = await import('pdf-lib'); const pd = await PDFDocument.load(pb); check(pb.slice(0, 4).toString() === '%PDF' && pd.getPageCount() === 2 && Math.round(pd.getPage(0).getWidth()) === 810, 'carousel-maker: PDF has 2 pages of 810 pt');
  await page.fill('.cm .cm-src', ''); await page.waitForTimeout(300);
  check(await page.locator('.cm .cm-zip').isDisabled() && (await page.textContent('.cm .cm-info')).includes('Type some text'), 'carousel-maker: empty text turns downloads off with a message');
  await page.fill('.cm .cm-src', Array.from({ length: 22 }, (_, i) => 'S' + i).join('\n')); await page.waitForTimeout(300);
  check((await page.textContent('.cm .cm-err')).includes('up to 20'), 'carousel-maker: warns above 20 slides');
  // split mode: a 3240 x 1350 picture into 3 slides
  await page.selectOption('.cm .cm-size', '4x5'); await page.click('.cm [data-mode="split"]');
  const png = Buffer.from(await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 3240; c.height = 1350; const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 3240, 0); g.addColorStop(0, '#f00'); g.addColorStop(1, '#00f'); x.fillStyle = g; x.fillRect(0, 0, 3240, 1350); return c.toDataURL('image/png').split(',')[1]; }), 'base64');
  await page.setInputFiles('.cm .cm-file', { name: 'wide.png', mimeType: 'image/png', buffer: png }); await page.waitForFunction(() => document.querySelectorAll('.cm .cm-strip canvas').length === 3, null, { timeout: 15000 }).catch(() => {});
  check((await n()) === 3 && (await page.textContent('.cm .cm-fit')).includes('fits the slides exactly'), 'carousel-maker: wide picture auto-splits into 3 exact slides');
  const [z2] = await Promise.all([page.waitForEvent('download'), page.click('.cm .cm-zip')]);
  check(Object.keys(unzipSync(new Uint8Array(readFileSync(await z2.path())))).length === 3 && z2.suggestedFilename() === 'wide-slides.zip', 'carousel-maker: split ZIP has 3 slides');
};
