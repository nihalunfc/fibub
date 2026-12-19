// #T2328 Video stabiliser
export const path = '/everyday/video-stabiliser/';
const R = '.vs';
const fx = (n) => new URL('../fixtures/' + n, import.meta.url).pathname;
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/video-stabiliser/`); await page.waitForTimeout(500);
  check(await page.$eval(R + ' .vs-main', (e) => e.hidden), 'stabiliser: controls hidden until a video is opened');
  // Make a shaky clip in the page: a picture drawn at a random-walk offset, recorded to WebM.
  const shaky = await page.evaluate(async (jpg) => {
    const bmp = await createImageBitmap(new Blob([new Uint8Array(jpg)], { type: 'image/jpeg' }));
    const c = document.createElement('canvas'); c.width = 320; c.height = 240; const x = c.getContext('2d');
    const rec = new MediaRecorder(c.captureStream(30), { mimeType: 'video/webm;codecs=vp8' }), chunks = [];
    rec.ondataavailable = (e) => chunks.push(e.data);
    const done = new Promise((r) => (rec.onstop = r)); rec.start();
    let seed = 5; const rnd = () => ((seed = (seed * 1664525 + 1013904223) >>> 0) / 4294967296) - 0.5;
    for (let k = 0; k < 45; k++) { x.fillStyle = '#000'; x.fillRect(0, 0, 320, 240); const dx = rnd() * 16, dy = rnd() * 16; x.drawImage(bmp, -20 + dx, -20 + dy, 360, 270); await new Promise((r) => setTimeout(r, 33)); }
    rec.stop(); await done;
    return Array.from(new Uint8Array(await new Blob(chunks, { type: 'video/webm' }).arrayBuffer()));
  }, Array.from(readFileSync(fx('person.jpg'))));
  await page.setInputFiles(R + ' .vs-file', { name: 'shaky.webm', mimeType: 'video/webm', buffer: Buffer.from(shaky) });
  await page.waitForFunction(() => !document.querySelector('.vs .vs-main').hidden || !document.querySelector('.vs .vs-err').hidden, null, { timeout: 90000 });
  check(!(await page.$eval(R + ' .vs-main', (e) => e.hidden)), `stabiliser: analysis finished (${await page.textContent(R + ' .vs-err')})`);
  const info = await page.textContent(R + ' .vs-info');
  const m = /before, ([\d.]+)% after/.exec(info), b = /Camera shake: ([\d.]+)%/.exec(info);
  check(m && b && +m[1] < +b[1] * 0.7, `stabiliser: shake reduced (${info})`);
  check(/Crop: about \d+%/.test(info), 'stabiliser: reports the crop');
  await page.fill(R + ' .vs-str', '0').catch(() => {});
  await page.$eval(R + ' .vs-str', (e) => { e.value = '0'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  check(/No crop/.test(await page.textContent(R + ' .vs-info')), 'stabiliser: smoothing 0 = no change, no crop');
  await page.$eval(R + ' .vs-str', (e) => { e.value = '80'; e.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.selectOption(R + ' .vs-crop', 'none');
  check(/No crop/.test(await page.textContent(R + ' .vs-info')), 'stabiliser: keep full picture = no crop');
  await page.selectOption(R + ' .vs-crop', 'auto');
  await page.waitForTimeout(600);
  const lit = await page.$eval(R + ' .vs-canvas', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] + d[i + 1] + d[i + 2] > 60) n++; return n / (d.length / 4); });
  check(lit > 0.5, `stabiliser: preview shows the picture (${(lit * 100).toFixed(0)}% lit)`);
  await page.selectOption(R + ' .vs-res', '720');
  await page.click(R + ' .vs-go');
  await page.waitForFunction(() => !document.querySelector('.vs .vs-outp').hidden || !document.querySelector('.vs .vs-err').hidden, null, { timeout: 150000 });
  await page.waitForFunction(() => document.querySelector('.vs .vs-result').readyState >= 1, null, { timeout: 10000 }).catch(() => {});
  const [size, dur] = await page.$eval(R + ' .vs-result', (v) => [[v.videoWidth, v.videoHeight], v.duration]);
  check(size[0] === 320 && size[1] === 240 && dur > 1 && dur < 2.2, `stabiliser: result ${size} ${dur} s (${await page.textContent(R + ' .vs-err')})`);
};
