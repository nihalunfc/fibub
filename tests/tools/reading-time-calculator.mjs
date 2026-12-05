// #T1158 Reading time calculator
export const path = '/documents/reading-time-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/reading-time-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.rtc ${c}`)).replace(/\s/g, ' ').trim();
  await page.fill('.rtc .rtc-text', Array(238).fill('word').join(' '));
  check((await t('.rtc-rt')) === '1 min' && (await t('.rtc-w')) === '238', 'reading-time-calculator: 238 words at 238 wpm = 1 min');
  check((await t('.rtc-st')) === '1 min 50 sec', 'reading-time-calculator: 238 words at 130 wpm = 1 min 50 sec');
  await page.fill('.rtc [data-k="rw"]', '119');
  check((await t('.rtc-rt')) === '2 min', 'reading-time-calculator: 119 wpm doubles the time');
  await page.fill('.rtc .rtc-text', 'The wonderful garden was designed by a famous architect. We like it.');
  check((await page.locator('.rtc .rtc-view mark.rtc-hard').count()) >= 2 && (await page.locator('.rtc .rtc-view mark.rtc-pv').count()) >= 1, 'reading-time-calculator: hard words and passive voice are marked');
  await page.fill('.rtc [data-k="long"]', '5');
  check((await page.locator('.rtc .rtc-view mark.rtc-long').count()) >= 1, 'reading-time-calculator: long-sentence limit 5 marks the first sentence');
  await page.fill('.rtc .rtc-text', '   ');
  check((await t('.rtc-msg')).includes('Paste some text') && !(await page.textContent('.rtc')).includes('NaN'), 'reading-time-calculator: blank text gives a message');
  await page.fill('.rtc .rtc-text', '!!! ???');
  check((await t('.rtc-msg')).includes('No words'), 'reading-time-calculator: no words gives a message');
};
