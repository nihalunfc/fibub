// #T1498 Voice changer
export const path = '/everyday/voice-changer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/voice-changer/`); await page.waitForTimeout(300);
  check(await page.locator('.vc .vc-set').isHidden(), 'voice-changer: effects are hidden until a sound is loaded');
  // a 2 s mono WAV made in the page
  const wav = await page.evaluate(() => { const n = 16000, b = new ArrayBuffer(44 + n * 2), v = new DataView(b); const s = (o, t) => [...t].forEach((c, i) => v.setUint8(o + i, c.charCodeAt(0))); s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, 8000, true); v.setUint32(28, 16000, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true); for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(8000 * Math.sin(i / 8)), true); return Array.from(new Uint8Array(b)); });
  await page.setInputFiles('.vc .vc-file', { name: 'tone.wav', mimeType: 'audio/wav', buffer: Buffer.from(wav) });
  await page.waitForSelector('.vc .vc-set:not([hidden])');
  check((await page.textContent('.vc .vc-src')).includes('2.0 s'), 'voice-changer: loaded file shows 2.0 s');
  await page.selectOption('.vc .vc-fx', 'reverse'); await page.click('.vc .vc-prev'); await page.waitForTimeout(600);
  check((await page.textContent('.vc .vc-info')).length > 0, 'voice-changer: previewing gives a status message');
  await page.selectOption('.vc .vc-fx', 'speed'); await page.check('.vc .vc-tape'); await page.fill('.vc .vc-range', '2').catch(() => {});
  await page.evaluate(() => { const r = document.querySelector('.vc .vc-range'); r.value = '2'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.vc .vc-dl')]);
  check(dl.suggestedFilename() === 'tone-speed.wav', 'voice-changer: downloads tone-speed.wav');
  check((await page.textContent('.vc .vc-sll')).includes('2'), 'voice-changer: slider label shows the value');
};
