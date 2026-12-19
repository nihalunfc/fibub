// #T2311 Reverse video
export const path = '/everyday/reverse-video/';
import { fjOpen, fjOpenMade, fjRender, fjPixel, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/reverse-video/`); await page.waitForTimeout(300);
  const R = '.rvv';
  await fjOpen(page, R, 'v', 'clip-h264.mp4');
  check((await page.textContent(R + ' .fj-plan')).startsWith('2.0 s, 320 × 240'), `reverse: plan (${await page.textContent(R + ' .fj-plan')})`);
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x240' && Math.abs(r.duration - 2) < 0.15, `reverse: 2 s result (${r.size}, ${r.duration}; ${r.text})`);
  // The reversed video's first frame matches the original's last frame, and its last frame the original's first.
  const same = await page.evaluate(async () => {
    const grab = async (src, t) => { const v = document.createElement('video'); v.muted = true; v.src = src; await new Promise((r) => (v.onloadeddata = r)); v.currentTime = t; await new Promise((r) => (v.onseeked = r)); const c = new OffscreenCanvas(32, 24); c.getContext('2d').drawImage(v, 0, 0, 32, 24); return c.getContext('2d').getImageData(0, 0, 32, 24).data; };
    const diff = (a, b) => { let s = 0; for (let i = 0; i < a.length; i += 4) s += Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]); return s / (a.length / 4) / 3; };
    const orig = document.querySelector('.rvv video') ?? null;
    const inp = document.querySelector('.rvv input[data-in=v]'), src = URL.createObjectURL(inp.files[0]), out = document.querySelector('.rvv .fj-result').src;
    const oEnd = await grab(src, 1.95), oStart = await grab(src, 0.02), rStart = await grab(out, 0.02), rEnd = await grab(out, 1.95);
    return [diff(rStart, oEnd), diff(rStart, oStart), diff(rEnd, oStart)];
  });
  check(same[0] < same[1] && same[2] < 25, `reverse: frames run backwards (first vs original end ${same[0].toFixed(1)}, vs original start ${same[1].toFixed(1)}, last vs start ${same[2].toFixed(1)})`);
  await page.selectOption(R + ' [data-k=mode]', 'boomerang');
  check((await page.textContent(R + ' .fj-plan')).startsWith('4.0 s'), 'reverse: boomerang is twice as long');
  const b = await fjRender(page, R);
  check(Math.abs(b.duration - 4) < 0.2, `reverse: boomerang result 4 s (${b.duration}; ${b.text})`);
};
