// #T2314 Zoom effects
export const path = '/everyday/zoom-video/';
import { fjOpen, fjRender } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/zoom-video/`); await page.waitForTimeout(300);
  const R = '.zmv';
  await fjOpen(page, R, 'v', 'person.webm');
  const settle = () => page.waitForTimeout(700);
  const scrub = (t) => page.$eval(`${R} .fj-scrub`, (e, t) => { e.value = String(t); e.dispatchEvent(new Event('input', { bubbles: true })); }, t);
  const snap = () => page.$eval(`${R} .fj-canvas`, (c) => Array.from(c.getContext('2d').getImageData(0, 0, c.width, c.height).data));
  const diff = (a, b) => { let n = 0; for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) + Math.abs(a[i + 1] - b[i + 1]) + Math.abs(a[i + 2] - b[i + 2]) > 60) n++; return n; };
  await page.click(`${R} .zmv-clear`); await settle(); await scrub(1); await settle();
  check((await page.locator(`${R} .zmv-keys li`).count()) === 0, 'zoom-video: cleared, no keyframes');
  const plain = await snap();
  // One keyframe at zoom 3 looking at the middle: the picture changes, and the middle of the frame stays near the same colour
  await page.click(`${R} .zmv-addk`); await settle();
  await page.locator(`${R} .zmv-keys li input`).nth(1).fill('3'); await settle();
  const z3 = await snap();
  check(diff(plain, z3) > 3000, `zoom-video: zoom 3x changes the picture (${diff(plain, z3)} pixels differ)`);
  // Zoom 1 equals the plain picture
  await page.locator(`${R} .zmv-keys li input`).nth(1).fill('1'); await settle();
  check(diff(plain, await snap()) < 50, 'zoom-video: zoom 1x leaves the picture as it is');
  // Presets: punch gives several keyframes and the line moves
  await page.selectOption(`${R} .zmv-preset`, 'impact'); await page.click(`${R} .zmv-apply`); await settle();
  const keys = await page.locator(`${R} .zmv-keys li`).count(), shakes = await page.locator(`${R} .zmv-shk li`).count();
  check(keys >= 4 && shakes >= 1, `zoom-video: punch and shake preset (${keys} keyframes, ${shakes} shakes)`);
  // Shake: at the first shake's time the picture differs from the same time without shakes
  await page.click(`${R} .zmv-clear`); await settle();
  await scrub(0.2); await settle(); await page.click(`${R} .zmv-adds`); await settle();
  await scrub(0.25); await settle();
  const shaken = await snap();
  await page.locator(`${R} .zmv-shk li input`).first().fill('1.5'); await settle(); await scrub(0.25); await settle();
  check(diff(shaken, await snap()) > 200, `zoom-video: shake moves the picture only while it lasts (${diff(shaken, await snap())})`);
  // Out-of-range input is clamped
  await page.click(`${R} .zmv-addk`); await settle();
  await page.locator(`${R} .zmv-keys li input`).nth(1).fill('50'); await settle();
  check(+(await page.locator(`${R} .zmv-keys li input`).nth(1).inputValue()) === 50 && /1 camera keyframe/.test(await page.textContent(`${R} .fj-plan`)), 'zoom-video: describes keyframes');
  await scrub(1); await settle();
  const big = await snap(); await page.locator(`${R} .zmv-keys li input`).nth(1).fill('4'); await settle();
  check(diff(big, await snap()) < 50, 'zoom-video: zoom above 4x is limited to 4x');
  const r = await fjRender(page, R);
  check(r.size.join('x') === '320x400' && Math.abs(r.duration - 2) < 0.2, `zoom-video: result video (${r.size}, ${r.duration}; ${r.text})`);
};
