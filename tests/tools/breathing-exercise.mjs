// #T1198 Breathing exercise
export const path = '/everyday/breathing-exercise/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/breathing-exercise/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.br .${c}`)).trim();
  check((await t('br-say')).includes('Box breathing: in 4, hold 4, out 4, rest 4 seconds. 3.8 breaths a minute.'), 'breathing-exercise: box = 16 s a breath, 3.8 breaths a minute');
  await page.selectOption('.br [data-k="p"]', '478');
  check((await t('br-say')).includes('in 4, hold 7, out 8') && (await t('br-say')).includes('3.2 breaths a minute'), 'breathing-exercise: 4-7-8 = 19 s, 3.2 breaths a minute');
  await page.selectOption('.br [data-k="p"]', 'coherent');
  check((await t('br-say')).includes('5.5 breaths a minute'), 'breathing-exercise: coherent = 5.5 breaths a minute');
  await page.selectOption('.br [data-k="p"]', 'custom'); await page.fill('.br [data-k="out"]', '0');
  check((await t('br-say')).includes('more than 0') && !(await page.textContent('.br')).includes('NaN'), 'breathing-exercise: out = 0 gives a message');
  await page.fill('.br [data-k="out"]', '6');
  await page.click('.br-go'); await page.waitForTimeout(1500);
  check((await t('br-phase')) === 'Breathe in' && (await t('br-go')) === 'Stop' && Number(await t('br-count')) >= 2, 'breathing-exercise: running shows Breathe in and a count');
  check((await page.locator('.br-circle').evaluate((e) => e.style.transform)) !== 'scale(0.35)', 'breathing-exercise: pacer circle grows');
  await page.click('.br-go'); check((await t('br-phase')) === 'Ready', 'breathing-exercise: Stop returns to Ready');
  await page.fill('.br [data-k="mins"]', '0.03'); await page.click('.br-go'); await page.waitForTimeout(2600);
  check((await t('br-phase')) === 'Well done', 'breathing-exercise: session timer ends the session');
  const ctx2 = await page.context().newPage(); await ctx2.emulateMedia({ reducedMotion: 'reduce' }); await ctx2.goto(`${BASE}/everyday/breathing-exercise/`); await ctx2.waitForTimeout(400);
  check(await ctx2.evaluate(() => document.querySelector('.br').classList.contains('reduced')) && !(await ctx2.locator('.br-pacer').isVisible()) && (await ctx2.locator('.br-bar').isVisible()), 'breathing-exercise: reduced motion shows a counting bar, not the circle');
  await ctx2.close();
};
