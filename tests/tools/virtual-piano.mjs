// #T1475 Online piano
export const path = '/everyday/virtual-piano/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/virtual-piano/`); await page.waitForTimeout(300);
  await page.selectOption('.vp [data-k="oct"]', '4');
  const t = async (s) => (await page.textContent(`.vp ${s}`)).trim();
  check((await t('.vp-range')) === 'C3 to B6' && (await page.$$('.vp .vp-w')).length === 28 && (await page.$$('.vp .vp-b')).length === 20, 'piano: 4 octaves C3 to B6, 28 white and 20 black keys');
  await page.evaluate(() => (document.activeElement)?.blur?.());
  await page.keyboard.press('a'); await page.keyboard.press('d'); await page.keyboard.press('w');
  check((await t('.vp-notes')) === 'C3 E3 C#3', 'piano: computer keys a, d, w play C3, E3, C#3');
  await page.click('.vp .vp-up'); await page.keyboard.press('a');
  check((await t('.vp-notes')).endsWith('C4'), 'piano: octave + moves the keys up');
  await page.selectOption('.vp [data-k="names"]', 'solfege'); await page.evaluate(() => document.activeElement?.blur?.());
  check((await t('[data-midi="60"] .vp-nm')) === 'Do', 'piano: Do Re Mi names on the keys');
  await page.click('.vp .vp-rec'); await page.keyboard.press('g'); await page.waitForTimeout(150); await page.click('.vp .vp-rec');
  check((await t('.vp-status')).includes('Recorded 1 notes') && !(await page.isDisabled('.vp .vp-play')), 'piano: a recording can be played back');
  await page.click('.vp .vp-play');
  check((await t('.vp-status')).includes('Playing'), 'piano: playback starts');
};
