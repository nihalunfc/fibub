// #T2351 Batch editor
export const path = '/everyday/batch-photo-editor/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/batch-photo-editor/`); await page.waitForTimeout(300);
  const png = (w, h, c) => page.evaluate(([w, h, c]) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); return k.toDataURL('image/png').split(',')[1]; }, [w, h, c]);
  const f = async (n, w, h, c) => ({ name: n, mimeType: 'image/png', buffer: Buffer.from(await png(w, h, c), 'base64') });
  await page.setInputFiles('.bp-file', [await f('a.png', 400, 300, 'rgb(128,128,128)'), await f('b.png', 200, 100, 'rgb(100,150,200)'), await f('a.png', 100, 100, 'rgb(10,10,10)')]);
  await page.waitForTimeout(800);
  check((await page.locator('.bp-thumbs button').count()) === 3, 'batch-photo-editor: three photos loaded');
  const px = () => page.evaluate(() => [...document.querySelector('.bp-cv').getContext('2d').getImageData(10, 10, 1, 1).data]);
  const near = (a, b, t = 2) => a.every((v, i) => Math.abs(v - b[i]) <= t);
  check(near(await px(), [128, 128, 128, 255]), 'batch-photo-editor: untouched preview');
  await page.selectOption('.bp-look', 'warm'); await page.waitForTimeout(300);
  let p = await px(); check(near(p, [141, 129, 113, 255]), 'batch-photo-editor: Warm look on grey gives 141,129,113, got ' + p);
  await page.fill('.bp-lookrange', '0'); await page.waitForTimeout(200); check(near(await px(), [128, 128, 128, 255]), 'batch-photo-editor: look strength 0 is the original');
  await page.selectOption('.bp-look', 'none'); await page.selectOption('.bp-preset', 'mono'); await page.waitForTimeout(300);
  p = await px(); check(p[0] === p[1] && p[1] === p[2], 'batch-photo-editor: Mono filter makes grey');
  await page.click('.bp-thumbs button:nth-child(2)'); await page.waitForTimeout(300);
  check((await page.evaluate(() => document.querySelector('.bp-cv').width)) === 200, 'batch-photo-editor: second photo previewed at its own size');
  await page.selectOption('.bp-preset', 'original'); await page.selectOption('.bp-look', 'warm'); await page.selectOption('.bp-edge', '1080'); await page.fill('.bp-name', '{name}-{n}');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bp-go')]);
  check(dl.suggestedFilename() === 'edited-photos.zip', 'batch-photo-editor: ZIP download');
  const path = await dl.path(); const { readFileSync } = await import('node:fs'); const buf = readFileSync(path);
  const names = []; for (let i = 0; i < buf.length - 30; i++) if (buf[i] === 0x50 && buf[i + 1] === 0x4b && buf[i + 2] === 3 && buf[i + 3] === 4) { const n = buf.readUInt16LE(i + 26); names.push(buf.toString('utf8', i + 30, i + 30 + n)); }
  check(names.join() === 'a-1.jpg,b-2.jpg,a-3.jpg', 'batch-photo-editor: names follow the pattern and stay unique, got ' + names.join());
  check((await page.textContent('.bp-out')).startsWith('Saved 3 photos'), 'batch-photo-editor: says 3 saved');
  // recipe round trip
  await page.fill('[data-adj="contrast"]', '25'); const [rd] = await Promise.all([page.waitForEvent('download'), page.click('.bp-rec')]);
  const j = JSON.parse(readFileSync(await rd.path(), 'utf8')); check(j.adjust.contrast === 25 && j.look === 'warm' && j.longEdge === 1080, 'batch-photo-editor: recipe file holds the settings');
  await page.setInputFiles('.bp-recin', { name: 'bad.json', mimeType: 'application/json', buffer: Buffer.from('{"x":1}') }); await page.waitForTimeout(400);
  check((await page.textContent('.bp-out')).includes('not a recipe file'), 'batch-photo-editor: a wrong file gets a message');
  await page.setInputFiles('.bp-file', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  check((await page.textContent('.bp-msg')).includes('do not look like pictures'), 'batch-photo-editor: text file refused');
};
