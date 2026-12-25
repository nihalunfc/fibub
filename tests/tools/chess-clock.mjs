// #T1477 Chess clock
export const path = '/everyday/chess-clock/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/chess-clock/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.cc .cc-half[data-side="${s}"] .cc-time`)).trim();
  check((await t(0)) === '5:00', 'chess-clock: starts at 5:00');
  await page.click('.cc-presets button:has-text("3+2")');
  check((await t(0)) === '3:00' && (await t(1)) === '3:00', 'chess-clock: 3+2 preset gives 3:00 each');
  await page.dispatchEvent('.cc .cc-half[data-side="1"]', 'pointerdown');
  await page.waitForTimeout(1300);
  check((await t(0)) !== '3:00', 'chess-clock: White clock runs after Black taps');
  await page.dispatchEvent('.cc .cc-half[data-side="0"]', 'pointerdown');
  check((await page.textContent('.cc .cc-half[data-side="0"] .cc-mv')).includes('1'), 'chess-clock: move counted');
  await page.click('.cc .cc-reset');
  check((await t(0)) === '3:00', 'chess-clock: reset restores time');
};
