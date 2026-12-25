// #T2326 Upload checker
export const path = '/everyday/upload-checker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/upload-checker/`); await page.waitForTimeout(400);
  const R = '.uc ';
  await page.setInputFiles(R + '.uc-file', new URL('../fixtures/clip-h264.mp4', import.meta.url).pathname);
  await page.waitForSelector(R + '.uc-res:not([hidden])', { timeout: 15000 });
  const have = await page.textContent(R + '.uc-have');
  check(have.includes('320 × 240') && have.includes('H.264') && have.includes('0:02') && have.includes('MP4'), `upload-checker: reads the clip (${have.slice(0, 120)})`);
  const rows = async () => page.$$eval(R + '.uc-t tbody tr', (r) => r.map((x) => x.textContent));
  let t = (await rows()).join(' | ');
  check(t.includes('Length0:02up to 3:00') && t.includes('Shape4:3 (320 × 240)') && t.includes('Resolution240 px short sideat least 720 px'), 'upload-checker: Reels rows show 2 s, 4:3 and 240 px');
  const link = await page.getAttribute(R + '.uc-t a[href*="crop-video"]', 'href');
  check(link === '/everyday/crop-video/', 'upload-checker: the shape row links to Crop video');
  await page.evaluate(() => document.querySelectorAll('.uc details').forEach((d) => (d.open = true)));
  // Lower the longest length to 1 s -> length fails and links to the trimmer
  await page.fill(R + '[data-k="maxSec"]', '1');
  t = (await rows()).join(' | ');
  check(t.includes('Length0:02up to 0:01') && t.includes('Fix') && (await page.getAttribute(R + '.uc-t a[href*="video-trimmer"]', 'href')) === '/everyday/video-trimmer/', 'upload-checker: editing the limit to 1 s makes length fail, links to Video trimmer');
  await page.click(R + '.uc-reset');
  check((await page.textContent(R + '.uc-t')).includes('up to 3:00'), 'upload-checker: reset restores 3:00');
  await page.click(R + '.uc-chip:has-text("YouTube Shorts")');
  check((await page.textContent(R + '.uc-title')) === 'YouTube Shorts', 'upload-checker: pick another app');
  await page.setInputFiles(R + '.uc-file', new URL('../fixtures/clip-vp8.webm', import.meta.url).pathname);
  await page.waitForFunction(() => document.querySelector('.uc-have').textContent.includes('VP8') || document.querySelector('.uc-have').textContent.includes('WebM'), null, { timeout: 15000 });
  check((await page.textContent(R + '.uc-fine')).includes('official source') && (await page.textContent(R + '.uc-fine')).includes('2026-12-19'), 'upload-checker: says checked date and official source');
  check(!(await page.textContent(R)).includes('NaN'), 'upload-checker: no NaN');
};
