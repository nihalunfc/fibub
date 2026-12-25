// #T1271 Dyslexia-friendly reader
export const path = '/everyday/dyslexia-friendly-reader/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dyslexia-friendly-reader/`); await page.waitForTimeout(500);
  const css = (p) => page.$eval('.dfr-view', (el, p) => getComputedStyle(el)[p], p);
  check((await css('lineHeight')) === '28.5px' && (await css('fontSize')) === '19px', 'dyslexia-friendly-reader: default 19 px with line spacing 1.5 = 28.5 px');
  check((await css('letterSpacing')) === '2.28px', 'dyslexia-friendly-reader: letter spacing 0.12 em = 2.28 px');
  check((await css('backgroundColor')) === 'rgb(251, 245, 225)', 'dyslexia-friendly-reader: cream background by default');
  await page.fill('.dfr-in', 'Reading together is wonderful.\n\nSecond paragraph here.');
  check((await page.locator('.dfr-view p').count()) === 2, 'dyslexia-friendly-reader: blank line makes 2 paragraphs');
  await page.selectOption('.dfr [data-k="breaks"]', 'dots');
  check((await page.textContent('.dfr-view')).includes('Read·ing'), 'dyslexia-friendly-reader: dots between syllables (read·ing)');
  await page.selectOption('.dfr [data-k="tint"]', 'blue');
  check((await css('backgroundColor')) === 'rgb(219, 234, 247)', 'dyslexia-friendly-reader: pale blue tint applied');
  await page.check('.dfr [data-k="ruler"]');
  check(await page.isVisible('.dfr-band'), 'dyslexia-friendly-reader: line focus band shows');
  check((await page.evaluate(() => localStorage.getItem('fibub-dyslexia-reader-v1'))) === null, 'dyslexia-friendly-reader: nothing stored until the box is ticked');
  await page.check('.dfr-keep');
  check((await page.evaluate(() => localStorage.getItem('fibub-dyslexia-reader-v1'))) !== null, 'dyslexia-friendly-reader: settings kept after ticking');
  await page.click('.dfr-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-dyslexia-reader-v1'))) === null, 'dyslexia-friendly-reader: Clear removes them');
  await page.fill('.dfr-in', '');
  check((await page.textContent('.dfr-view')).includes('Paste some text'), 'dyslexia-friendly-reader: empty text gives a hint');
};
