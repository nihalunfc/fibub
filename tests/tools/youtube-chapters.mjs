// #T2335 YouTube chapters
export const path = '/everyday/youtube-chapters/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/youtube-chapters/`); await page.waitForTimeout(400);
  const R = '.yc ';
  const t = async (s) => (await page.textContent(R + s)).trim();
  check((await t('.yc-verdict')).includes('at least 3'), 'youtube-chapters: starts by asking for 3 chapters');
  await page.fill(R + '.yc-time', '1:05'); await page.click(R + '.yc-add');
  await page.fill(R + '.yc-time', '0:00'); await page.click(R + '.yc-add');
  const probs = await t('.yc-problems');
  check(probs.includes('at least 3 chapters (you have 2)') && probs.includes('only 65 s') === false && (await t('.yc-verdict')).includes('thing'), `youtube-chapters: 2 chapters reported (${probs})`);
  await page.fill(R + '.yc-time', '2:00'); await page.click(R + '.yc-add');
  const names = page.locator(R + '.yc-list input[placeholder="Name this chapter"]');
  await names.nth(0).fill('Intro'); await names.nth(1).fill('Setup'); await names.nth(2).fill('Results');
  check((await page.inputValue(R + '.yc-out')) === '0:00 Intro\n1:05 Setup\n2:00 Results' && (await t('.yc-verdict')).startsWith('Good: 3 chapters'), 'youtube-chapters: output is the paste-ready list and passes');
  // Pasted list: first not 0:00 and a 7 s chapter; Fix it
  await page.evaluate(() => document.querySelectorAll('.yc details').forEach((d) => (d.open = true)));
  await page.fill(R + '.yc-paste', '0:05 Hello\n0:12 Quick bit\n0:19 Tiny\n0:45 Main');
  await page.click(R + '.yc-read');
  const p2 = await t('.yc-problems');
  check(p2.includes('must start at 0:00') && p2.includes('only 7 s long'), `youtube-chapters: pasted list problems (${p2})`);
  await page.click(R + '.yc-fix');
  check((await t('.yc-verdict')).startsWith('Good: 3 chapters') && (await page.inputValue(R + '.yc-out')) === '0:00 Hello\n0:12 Quick bit\n0:45 Main', 'youtube-chapters: fix moves first to 0:00 and drops the too-close chapter');
  // Video: mark a chapter
  await page.click(R + '.yc-clear');
  await page.setInputFiles(R + '.yc-file', new URL('../fixtures/clip-vp8.webm', import.meta.url).pathname);
  await page.waitForSelector(R + '.yc-stage:not([hidden])', { timeout: 10000 });
  check((await page.inputValue(R + '.yc-dur')) === '0:02' && (await page.inputValue(R + '.yc-out')) === '0:00', 'youtube-chapters: opening a video fills the length and adds 0:00');
  await page.evaluate(() => { document.querySelector('.yc-video').currentTime = 1.5; });
  await page.waitForTimeout(300);
  await page.click(R + '.yc-mark');
  check((await page.inputValue(R + '.yc-out')).split('\n').includes('0:01'), 'youtube-chapters: Mark adds the current time (0:01)');
  check(!(await page.textContent(R)).includes('NaN'), 'youtube-chapters: no NaN');
};
