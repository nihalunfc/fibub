// #T2334 Video storyboard
export const path = '/everyday/video-storyboard/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/video-storyboard/`); await page.waitForTimeout(400);
  const R = '.vsb ';
  const fx = (n) => new URL('../fixtures/' + n, import.meta.url).pathname;
  await page.setInputFiles(R + '.vsb-file', fx('clip-vp8.webm'));
  await page.waitForSelector(R + '.vsb-set:not([hidden])', { timeout: 15000 });
  await page.fill(R + '.vsb-count', '4'); await page.dispatchEvent(R + '.vsb-count', 'input');
  await page.waitForFunction(() => document.querySelector('.vsb-plan').textContent.startsWith('4 frames'), null, { timeout: 15000 });
  await page.waitForFunction(() => document.querySelector('.vsb-info').textContent.includes('px sheet') || !document.querySelector('.vsb-err').hidden, null, { timeout: 30000 });
  const err = await page.locator(R + '.vsb-err').isVisible();
  check(!err, `storyboard: frames decoded (${err ? await page.textContent(R + '.vsb-err') : 'ok'})`);
  const plan = await page.textContent(R + '.vsb-plan');
  check(plan.startsWith('4 frames, from 0:00 to 0:01'), `storyboard: 4 frames of a 2 s clip (${plan})`);
  // 3 columns, 4 frames -> 2 rows. Width = 40 + 3*320 + 2*12 = 1024
  const dim = await page.$eval(R + '.vsb-canvas', (c) => [c.width, c.height]);
  check(dim[0] === 1024 && dim[1] > 300, `storyboard: sheet is 1024 wide for 3 columns (${dim})`);
  await page.selectOption(R + '.vsb-cols', '2');
  check((await page.$eval(R + '.vsb-canvas', (c) => c.width)) === 40 + 2 * 320 + 12, 'storyboard: 2 columns -> 692 wide');
  const px = await page.$eval(R + '.vsb-canvas', (c) => { const d = c.getContext('2d').getImageData(c.width - 5, c.height - 5, 1, 1).data; return d[0] + d[1] + d[2]; });
  check(px === 765, 'storyboard: margin is white, not blank-transparent');
  const [d1] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click(R + '.vsb-png')]);
  const read = async (d) => { const s = await d.createReadStream(); const p = []; for await (const c of s) p.push(c); return Buffer.concat(p); };
  const png = await read(d1);
  check(d1.suggestedFilename() === 'clip-vp8-storyboard.png' && png[1] === 0x50 && png[2] === 0x4e, 'storyboard: PNG downloaded');
  const [d2] = await Promise.all([page.waitForEvent('download', { timeout: 15000 }), page.click(R + '.vsb-pdf')]);
  const pdf = await read(d2);
  check(pdf.toString('ascii', 0, 5) === '%PDF-', 'storyboard: PDF downloaded');
  await page.selectOption(R + '.vsb-mode', 'every'); await page.fill(R + '.vsb-every', '1'); await page.dispatchEvent(R + '.vsb-every', 'input');
  await page.waitForFunction(() => document.querySelector('.vsb-plan').textContent.startsWith('2 frames'), null, { timeout: 15000 });
  check(true, 'storyboard: one every 1 s of 2 s = 2 frames');
};
