// #T2308 Music ducking
export const path = '/everyday/music-ducking/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/music-ducking/`); await page.waitForTimeout(300);
  const R = '.mdk';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  await page.evaluate(() => {
    const rate = 48000, n = rate, b = new ArrayBuffer(44 + n * 2), v = new DataView(b), s = (o, t) => { for (let i = 0; i < 4; i++) v.setUint8(o + i, t.charCodeAt(i)); };
    s(0, 'RIFF'); v.setUint32(4, 36 + n * 2, true); s(8, 'WAVE'); s(12, 'fmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true); v.setUint32(24, rate, true); v.setUint32(28, rate * 2, true); v.setUint16(32, 2, true); v.setUint16(34, 16, true); s(36, 'data'); v.setUint32(40, n * 2, true);
    for (let i = 0; i < n; i++) v.setInt16(44 + i * 2, Math.round(0.6 * 32767 * Math.sin(2 * Math.PI * 1000 * i / rate)), true);
    const dt = new DataTransfer(); dt.items.add(new File([b], 'music.wav', { type: 'audio/wav' }));
    const inp = document.querySelector('.mdk input[data-in=m]'); inp.files = dt.files; inp.dispatchEvent(new Event('change', { bubbles: true }));
  });
  await page.waitForFunction(() => document.querySelector('.mdk .fj-plan').textContent.includes('music 1.0 s'), null, { timeout: 15000 });
  check((await page.textContent(R + ' .fj-plan')).startsWith('Video 2.0 s, music 1.0 s (repeats)'), `ducking: plan (${await page.textContent(R + ' .fj-plan')})`);
  const mix = async (duck) => { await page.fill(R + ' [data-k=duck]', String(duck)); await page.fill(R + ' [data-k=music]', '0'); const r = await fjRender(page, R); return { r, lv: await fjLevels(page, R, [[0.5, 1.5]]) }; };
  const a = await mix(-3), b = await mix(-30);
  check(a.r.size.join('x') === '320x240' && Math.abs(a.r.duration - 2) < 0.15, `ducking: picture copied (${a.r.size}, ${a.r.duration}; ${a.r.text})`);
  check(a.lv[0] > b.lv[0] * 1.3, `ducking: deeper duck is quieter under speech (${a.lv[0]} vs ${b.lv[0]})`);
};
