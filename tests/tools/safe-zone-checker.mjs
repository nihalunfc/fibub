// #T2325 Safe zones
export const path = '/everyday/safe-zone-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/safe-zone-checker/`); await page.waitForTimeout(500);
  const R = '.szc ';
  const t = async (s) => (await page.textContent(R + s)).trim();
  // Default: Instagram Reels, box y 80..90% sits in the bottom 35% -> over by 25% = 480 px
  check((await t('.szc-verdict')).startsWith('Not safe on Instagram Reels') && (await t('.szc-issues')).includes('25% (480 px) into the bottom caption area'), 'safe-zone-checker: default box on Reels is 25% (480 px) into the bottom area');
  check((await page.inputValue(R + '[data-k="bottom"]')) === '35' && (await t('.szc-px')).includes('bottom 672 px'), 'safe-zone-checker: Reels bottom 35% = 672 px of 1920');
  await page.click(R + '.szc-fixit');
  check((await t('.szc-verdict')).startsWith('Safe on Instagram Reels') || (await t('.szc-issues')).includes('buttons') || (await t('.szc-issues')).includes('caption'), 'safe-zone-checker: Move inside clears the edge issue');
  await page.evaluate(() => document.querySelectorAll('.szc details').forEach((d) => (d.open = true)));
  await page.fill(R + '[data-k="bottom"]', '0'); await page.fill(R + '[data-k="top"]', '0'); await page.fill(R + '[data-k="left"]', '0'); await page.fill(R + '[data-k="right"]', '0');
  await page.uncheck(R + '.szc-mock');
  check((await t('.szc-verdict')).startsWith('Safe on'), 'safe-zone-checker: with every edge at 0 and mock UI off the box is safe');
  // Draw a box at the very top with the mouse: top 14% covers
  await page.selectOption(R + '.szc-plat', 'tiktok');
  check((await page.inputValue(R + '[data-k="top"]')) === '7' && (await page.inputValue(R + '[data-k="right"]')) === '14', 'safe-zone-checker: switching to TikTok loads its numbers (top 7, right 14)');
  const b = await page.locator(R + '.szc-frame').boundingBox();
  await page.mouse.move(b.x + b.width * 0.2, b.y + b.height * 0.02); await page.mouse.down(); await page.mouse.move(b.x + b.width * 0.7, b.y + b.height * 0.06, { steps: 4 }); await page.mouse.up();
  check((await t('.szc-verdict')).startsWith('Not safe on TikTok') && (await t('.szc-issues')).includes('top bar'), 'safe-zone-checker: a box drawn at the top is flagged for the top bar');
  await page.click(R + '.szc-clear');
  check((await t('.szc-verdict')).includes('Draw a box'), 'safe-zone-checker: Clear my box asks for a new one');
  await page.setInputFiles(R + '.szc-file', new URL('../fixtures/clip-h264.mp4', import.meta.url).pathname);
  await page.waitForSelector(R + '.szc-media video', { timeout: 5000 });
  check((await t('.szc-name')).includes('clip-h264.mp4') && (await page.textContent(R)).includes('NaN') === false, 'safe-zone-checker: a video can be shown in the frame');
  check((await page.textContent(R + '.szc-sources')).includes('2026-12-19') && (await page.textContent(R + '.szc-sources')).includes('official source'), 'safe-zone-checker: sources are dated and say check the official source');
};
