// #T2322 Video transitions
export const path = '/everyday/video-transitions/';
import { fjOpen, fjRender, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/video-transitions/`); await page.waitForTimeout(300);
  const R = '.vtr';
  const vis = (s) => page.$eval(`${R} ${s}`, (e) => !e.hidden && getComputedStyle(e).display !== 'none');
  check((await vis('.fj-drop:nth-of-type(2)')) && !(await vis('.fj-drop:nth-of-type(3)')), 'video-transitions: two clip boxes at first');
  await fjOpen(page, R, 'c1', 'clip-vp8.webm'); await fjOpen(page, R, 'c2', 'person.webm');
  const settle = () => page.waitForTimeout(700);
  const set = (k, v) => page.$eval(`${R} [data-k=${k}]`, (e, v) => { e.value = v; e.dispatchEvent(new Event('input', { bubbles: true })); }, v);
  const scrub = (t) => page.$eval(`${R} .fj-scrub`, (e, t) => { e.value = String(t); e.dispatchEvent(new Event('input', { bubbles: true })); }, t);
  const snap = () => page.$eval(`${R} .fj-canvas`, (c) => Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data));
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  await settle();
  check(await vis('.fj-drop:nth-of-type(3)') && (await vis('.vtr-join[data-join="1"]')) && !(await vis('.vtr-join[data-join="2"]')), 'video-transitions: third clip box appears, one join setting');
  const plan = await page.textContent(`${R} .fj-plan`);
  check(plan.startsWith('2 clips, 4.0 s of footage becomes 3.4 s, 320 × 240'), `video-transitions: 0.6 s fade overlaps the clips (${plan})`);
  await scrub(0.3); await settle(); const a = await snap();
  await scrub(3.0); await settle(); const b = await snap();
  check(diff(a, b) > 5000, 'video-transitions: before and after the join show different clips');
  // Every kind: halfway through the join, the picture is neither clip alone
  const kinds = ['fade', 'dipblack', 'dipwhite', 'slide', 'push', 'zoom', 'whip', 'glitch', 'wipe'];
  const bad = [];
  for (const k of kinds) {
    await set('k1', k); await scrub(1.7); await settle();
    const mid = await snap();
    if (diff(mid, a) < 500 || diff(mid, b) < 500) bad.push(k);
    if (k === 'dipblack') { const dark = mid.filter((_, i) => i % 4 === 0).reduce((s, v) => s + v, 0) / (mid.length / 4); if (dark > 25) bad.push('dipblack-not-dark'); }
    if (k === 'dipwhite') { const light = mid.filter((_, i) => i % 4 === 0).reduce((s, v) => s + v, 0) / (mid.length / 4); if (light < 230) bad.push('dipwhite-not-light'); }
  }
  check(bad.length === 0, `video-transitions: all 9 kinds look different from both clips mid-join (${bad})`);
  await set('k1', 'cut'); await settle();
  check((await page.textContent(`${R} .fj-plan`)).includes('becomes 4.0 s'), 'video-transitions: straight cut keeps the full 4.0 s');
  await set('k1', 'fade'); await set('d1', '3'); await settle();
  check((await page.textContent(`${R} .fj-plan`)).includes('becomes 3.0 s'), 'video-transitions: a 3 s join is limited to half of each clip (3.0 s total)');
  await set('d1', '0.6'); await set('shape', '9:16'); await settle();
  const r = await fjRender(page, R);
  check(r.size.join('x') === '1080x1920' && Math.abs(r.duration - 3.4) < 0.25, `video-transitions: result 9:16 and 3.4 s (${r.size}, ${r.duration}; ${r.text})`);
  const lv = await fjLevels(page, R, [[0.2, 0.6], [2.6, 3.0]]);
  check(lv[0] > 0.01 && lv[1] > 0.01, `video-transitions: sound from both clips (${lv})`);
};
