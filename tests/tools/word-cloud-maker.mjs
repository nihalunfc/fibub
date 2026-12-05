// #T1147 Word cloud maker
export const path = '/documents/word-cloud-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/word-cloud-maker/`); await page.waitForTimeout(500);
  const rows = async () => page.$$eval('.wc .wc-tbl tbody tr', (r) => r.map((x) => [...x.children].map((c) => c.textContent)));
  let r = await rows();
  check(r[0][1] === 'tools' && r[0][2] === '5' && r.length === 19 || (r[0][1] === 'tools' && r[0][2] === '5'), 'word-cloud-maker: sample text: "tools" is top with 5 uses');
  check((await page.textContent('.wc .wc-say')).includes('words shown'), 'word-cloud-maker: says how many words are shown');
  await page.fill('.wc .wc-min', '2');
  r = await rows();
  check(r.length === 5, 'word-cloud-maker: minimum 2 keeps 5 words, got ' + r.length);
  await page.fill('.wc .wc-min', '1'); await page.uncheck('.wc .wc-stop');
  r = await rows();
  check(r.some((x) => x[1] === 'your' && x[2] === '5') && r.some((x) => x[1] === 'and'), 'word-cloud-maker: common words counted when the box is off');
  await page.check('.wc .wc-stop'); await page.fill('.wc .wc-extra', 'tools');
  r = await rows();
  check(!r.some((x) => x[1] === 'tools'), 'word-cloud-maker: own skip word removes "tools"');
  await page.fill('.wc .wc-extra', ''); await page.selectOption('.wc .wc-shape', 'circle');
  const ink = await page.evaluate(() => { const c = document.querySelector('.wc .wc-canvas'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) n++; return n; });
  check(ink > 2000, 'word-cloud-maker: circle cloud drawn on the canvas (' + ink + ' ink pixels)');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.wc .wc-svg')]);
  const fs = await import('node:fs'); const p = await dl.path(); const svg = fs.readFileSync(p, 'utf8');
  check(svg.startsWith('<svg') && svg.includes('>tools</text>'), 'word-cloud-maker: SVG download holds the words');
  await page.fill('.wc .wc-in', '   ');
  check((await page.textContent('.wc .wc-say')).includes('Paste some text') && !(await page.textContent('.wc')).includes('NaN'), 'word-cloud-maker: blank text gives a message, no NaN');
  await page.fill('.wc .wc-in', 'the and of'); 
  check((await page.textContent('.wc .wc-say')).includes('No words left'), 'word-cloud-maker: only common words gives a message');
};
