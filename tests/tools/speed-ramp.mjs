// #T2313 Speed ramp
export const path = '/everyday/speed-ramp/';
import { fjOpen, fjRender, fjLevels } from '../lib/fj-helpers.mjs';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/speed-ramp/`); await page.waitForTimeout(300);
  const R = '.spr';
  await fjOpen(page, R, 'v', 'silence-cutter-talk.webm');
  const plan = () => page.textContent(`${R} .fj-plan`);
  const outLen = async () => parseFloat((await plan()).match(/becomes ([\d.]+) s/)[1]);
  const settle = () => page.waitForTimeout(500);
  await settle();
  const slow = await outLen();
  check(slow > 6.5, `speed-ramp: the slow-mo preset makes the 6 s clip longer (${await plan()})`);
  check((await page.locator(`${R} .spr-keys li`).count()) === 5, 'speed-ramp: preset gives 5 speed points');
  await page.click(`${R} .spr-reset`); await settle();
  check(Math.abs((await outLen()) - 6) < 0.05, `speed-ramp: normal speed keeps 6 s (${await plan()})`);
  // Set the only point to 2x -> 3 s
  await page.locator(`${R} .spr-keys li input`).nth(1).fill('2'); await settle();
  check(Math.abs((await outLen()) - 3) < 0.05, `speed-ramp: 2x makes it 3 s (${await plan()})`);
  await page.locator(`${R} .spr-keys li input`).nth(1).fill('9'); await settle();
  check(Math.abs((await outLen()) - 1.5) < 0.05, `speed-ramp: speed is limited to 4x (${await plan()})`);
  // Tap the timeline to add a point (right edge, slow): clip gets longer than at 4x
  await page.locator(`${R} .spr-canvas`).scrollIntoViewIfNeeded(); const box = await page.locator(`${R} .spr-canvas`).boundingBox();
  await page.mouse.click(box.x + box.width * 0.9, box.y + box.height * 0.8); await settle();
  check((await page.locator(`${R} .spr-keys li`).count()) === 2 && (await outLen()) > 1.5, `speed-ramp: tapping the timeline adds a point (${await plan()})`);
  // Freeze for 1.5 s with text
  await page.click(`${R} .spr-reset`); await settle();
  await page.click(`${R} .spr-addf`); await settle();
  check((await outLen()) > 7.4 && (await page.locator(`${R} .spr-frz li`).count()) === 1, `speed-ramp: freeze frame adds its hold time (${await plan()})`);
  await page.locator(`${R} .spr-frz li input[type=text]`).fill('WOW'); await settle();
  await page.$eval(`${R} .fj-scrub`, (e) => { e.value = '0.5'; e.dispatchEvent(new Event('input', { bubbles: true })); }); await settle();
  // Render with a 2x speed on the whole clip and check length and sound
  await page.click(`${R} .spr-reset`); await settle();
  await page.locator(`${R} .spr-keys li input`).nth(1).fill('2'); await settle();
  const r = await fjRender(page, R);
  check(Math.abs(r.duration - 3) < 0.25 && r.size.join('x') === '320x568', `speed-ramp: result is 3 s (${r.size}, ${r.duration}; ${r.text})`);
  const lv = await fjLevels(page, R, [[0.1, 0.4], [1.2, 1.4]]);
  check(lv[0] > 0.05, `speed-ramp: sound follows the speed (${lv})`);
  // Mute
  await page.selectOption(`${R} [data-k=sound]`, 'none'); await settle();
  const r2 = await fjRender(page, R);
  const lv2 = await fjLevels(page, R, [[0.1, 0.4]]).catch(() => [0]);
  check(Math.abs(r2.duration - 3) < 0.25 && (lv2[0] ?? 0) < 0.01, `speed-ramp: no sound when muted (${lv2})`);
};
