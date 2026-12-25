// Shared steps for the FrameJob creator video tools' browser tests (not a test itself: it has no default export).
export async function fjOpen(page, R, key, fixture) {
  await page.setInputFiles(`${R} input[data-in="${key}"]`, new URL('../fixtures/' + fixture, import.meta.url).pathname);
  await page.waitForFunction(([r, k]) => / s, \d+ × \d+/.test(document.querySelector(`${r} [data-name="${k}"]`).textContent) || !document.querySelector(r + ' .fj-err').hidden, [R, key], { timeout: 20000 });
  await page.waitForTimeout(500);
}
/** Set a file input from bytes made in the page (e.g. a picture drawn on a canvas). */
export async function fjOpenMade(page, R, key, kind, color = '#3366cc', w = 320, h = 240) {
  await page.evaluate(async ([R, key, kind, color, w, h]) => {
    const c = new OffscreenCanvas(w, h), x = c.getContext('2d'); x.fillStyle = color; x.fillRect(0, 0, w, h); x.fillStyle = '#fff'; x.fillRect(w / 4, h / 4, w / 2, h / 2);
    const blob = await c.convertToBlob({ type: 'image/png' });
    const dt = new DataTransfer(); dt.items.add(new File([blob], key + '.png', { type: 'image/png' }));
    const inp = document.querySelector(`${R} input[data-in="${key}"]`); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  }, [R, key, kind, color, w, h]);
  await page.waitForTimeout(700);
}
export async function fjRender(page, R) {
  await page.$eval(`${R} .fj-out`, (e) => { e.hidden = true; });
  await page.$eval(`${R} .fj-err`, (e) => { e.hidden = true; });
  await page.click(`${R} .fj-go`);
  await page.waitForFunction((r) => !document.querySelector(r + ' .fj-out').hidden || !document.querySelector(r + ' .fj-err').hidden, R, { timeout: 120000 });
  await page.waitForFunction((r) => document.querySelector(r + ' .fj-result').readyState >= 1, R, { timeout: 10000 }).catch(() => {});
  await page.waitForTimeout(200);
  const [size, duration] = await page.$eval(`${R} .fj-result`, (v) => [[v.videoWidth, v.videoHeight], v.duration]);
  const text = (await page.textContent(`${R} .fj-res`)) + (await page.textContent(`${R} .fj-err`));
  return { size, duration, text };
}
/** RGBA at a point of the preview canvas (fractions of width and height). */
export async function fjPixel(page, R, fx, fy) {
  return page.$eval(`${R} .fj-canvas`, (c, [fx, fy]) => [...c.getContext('2d').getImageData(Math.floor(c.width * fx), Math.floor(c.height * fy), 1, 1).data], [fx, fy]);
}
/** Decode the result's sound and return the mean absolute level in a few time windows. */
export async function fjLevels(page, R, wins) {
  return page.evaluate(async ([R, wins]) => {
    const el = document.querySelector(R + ' .fj-result'), buf = el.madeBlob ? await el.madeBlob.arrayBuffer() : await (await fetch(el.src)).arrayBuffer();
    const a = await new OfflineAudioContext(1, 1, 48000).decodeAudioData(buf), c = a.getChannelData(0), r = a.sampleRate;
    return wins.map(([t0, t1]) => { let s = 0; for (let i = Math.round(t0 * r); i < Math.round(t1 * r); i++) s += Math.abs(c[i] ?? 0); return +(s / ((t1 - t0) * r)).toFixed(3); }).concat([+a.duration.toFixed(2)]);
  }, [R, wins]);
}
