// #T1436 Subtitle fixer
export const path = '/everyday/subtitle-fixer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/subtitle-fixer/`); await page.waitForTimeout(300);
  const src = '1\n00:00:01,000 --> 00:00:03,000\nHello there.\n\n2\n00:00:02,500 --> 00:00:04,000\nThis line is far too long for the time it is on screen.\n';
  await page.fill('.sf .sf-in', src);
  check((await page.textContent('.sf .sf-found')).includes('Found 2 lines'), 'subtitle-fixer: finds 2 lines');
  check((await page.textContent('.sf .sf-issues')).includes('Line 2'), 'subtitle-fixer: flags line 2 (overlap, speed)');
  await page.fill('.sf .sf-shift', '2500');
  check((await page.inputValue('.sf .sf-out')).includes('00:00:03,500 --> 00:00:05,500'), 'subtitle-fixer: shift +2500 ms');
  await page.selectOption('.sf .sf-fmt', 'vtt');
  const o = await page.inputValue('.sf .sf-out');
  check(o.startsWith('WEBVTT') && o.includes('00:00:03.500 --> 00:00:05.500'), 'subtitle-fixer: converts to WebVTT');
  await page.fill('.sf .sf-shift', 'abc');
  check((await page.textContent('.sf .sf-err')).includes('milliseconds'), 'subtitle-fixer: bad shift gives a message');
};
