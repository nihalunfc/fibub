// #T2361 Animated text
export const path = '/everyday/animated-text/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/everyday/animated-text/`); await page.waitForTimeout(800);
  const dims = () => page.evaluate(() => [document.querySelector('.at-cv').width, document.querySelector('.at-cv').height]);
  check(JSON.stringify(await dims()) === '[304,540]', 'animated-text: 9:16 preview is 304 × 540');
  await page.click('.at .at-pp'); // pause
  const ink = () => page.evaluate(() => { const c = document.querySelector('.at-cv'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] > 200 && d[i + 1] > 200 && d[i + 2] > 200) n++; return n; });
  const scrub = async (v) => { await page.fill('.at .at-scrub', String(v)); await page.dispatchEvent('.at .at-scrub', 'input'); await page.waitForTimeout(80); };
  await scrub(0); const a = await ink(); await scrub(1000); const b = await ink();
  check(a < 100 && b > 1000, `animated-text: typewriter shows only the cursor at the start (${a}) and some at the end (${b})`);
  for (const ef of ['pop', 'bounce', 'wave', 'fadeup', 'highlighter']) { await page.click(`.at [data-ef="${ef}"]`); await scrub(1000); const n = await ink(); check(n > 300, `animated-text: ${ef} shows the text at the end (${n} white pixels)`); }
  await page.click('.at [data-ef="pop"]'); await scrub(0); check((await ink()) === 0, 'animated-text: pop starts with nothing visible');
  await page.selectOption('.at .at-fmt', '1x1'); check(JSON.stringify(await dims()) === '[540,540]', 'animated-text: square preview 540 × 540');
  await page.selectOption('.at .at-fmt', '9x16');
  await page.fill('.at .at-text', ''); await page.dispatchEvent('.at .at-text', 'input'); await scrub(500); check((await page.textContent('.at')).indexOf('NaN') < 0, 'animated-text: empty text does not break the page');
  await page.fill('.at .at-text', 'Hi'); await page.dispatchEvent('.at .at-text', 'input');
  // GIF: 1 s at 15 fps = 15 frames; square keeps it small
  await page.selectOption('.at .at-fmt', '1x1'); await page.fill('.at [data-k="secs"]', '1'); await page.dispatchEvent('.at [data-k="secs"]', 'input');
  const [g] = await Promise.all([page.waitForEvent('download', { timeout: 60000 }), page.click('.at .at-gif')]);
  const gb = readFileSync(await g.path());
  const frames = (() => { let n = 0; for (let i = 0; i < gb.length - 1; i++) if (gb[i] === 0x21 && gb[i + 1] === 0xf9) n++; return n; })();
  check(gb.slice(0, 6).toString() === 'GIF89a' && gb.readUInt16LE(6) === 640 && gb.readUInt16LE(8) === 640 && frames === 15, `animated-text: GIF is 640 × 640 with 15 frames (${frames})`);
  await page.waitForFunction(() => /GIF saved/.test(document.querySelector('.at-info').textContent), null, { timeout: 5000 });
  // video (webm in headless Chromium)
  const [v] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('.at .at-vid')]);
  const vb = readFileSync(await v.path());
  check(/animated-text\.(mp4|webm)$/.test(v.suggestedFilename()) && vb.length > 1000, `animated-text: video file saved (${v.suggestedFilename()}, ${vb.length} bytes)`);
  await page.check('.at .at-trans');
  const [v2] = await Promise.all([page.waitForEvent('download', { timeout: 90000 }), page.click('.at .at-vid')]);
  const v2b = readFileSync(await v2.path());
  check(v2.suggestedFilename().endsWith('.webm') && v2b.readUInt32BE(0) === 0x1a45dfa3, 'animated-text: transparent option gives a WebM (EBML header)');
};
