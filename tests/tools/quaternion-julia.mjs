// #T1332 Quaternion fractals
export const path = '/science/quaternion-julia/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/quaternion-julia/`);
  await page.waitForSelector('.qj-cv[data-done]', { timeout: 60000 });
  const st = async () => ((await page.textContent('.qj-st')) || '');
  check(/Drawn in/.test(await st()), `quaternion-julia: final picture finishes (${(await st()).slice(0, 60)})`);
  const lit = await page.$eval('.qj-cv', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] && !(d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)) n++; return n / (d.length / 4); });
  check(lit > 0.03 && lit < 0.95, `quaternion-julia: the picture shows a shape on a plain background (${lit.toFixed(2)} covered)`);
  // calculator: (1+2i)(3j+k) = j + 7k, and (3j+k)(1+2i) = 5j - 5k
  const rows = await page.$$eval('.qj-ct tr', (r) => Object.fromEntries(r.map((x) => [x.cells[0].textContent, x.cells[1].textContent])));
  check(rows['p · q'] === '1j + 7k' && rows['q · p'] === '5j − 5k', `quaternion-julia: calculator p·q = j + 7k, q·p = 5j − 5k (${rows['p · q']} | ${rows['q · p']})`);
  await page.fill('.qj-q[data-q=p] input:nth-of-type(1)', 'abc');
  check(await page.locator('.qj-cerr').isVisible(), 'quaternion-julia: bad number gives a friendly message');
  await page.fill('.qj-q[data-q=p] input:nth-of-type(1)', '1');
  // example switch
  await page.selectOption('.qj-ex', 'x3'); await page.waitForTimeout(300);
  check((await page.textContent('.qj-note')).includes('misses the set'), 'quaternion-julia: broken example explains the empty slice');
  await page.waitForFunction(() => /Drawn in/.test(document.querySelector('.qj-st').textContent), null, { timeout: 60000 });
  const lit2 = await page.$eval('.qj-cv', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (!(d[i] > 240 && d[i + 1] > 240 && d[i + 2] > 240)) n++; return n / (d.length / 4); });
  check(lit2 < 0.02, `quaternion-julia: slice that misses the set draws nothing (${lit2.toFixed(3)})`);
  await page.click('[data-k="bulb"]');
  await page.waitForFunction(() => /Drawn in/.test(document.querySelector('.qj-st').textContent), null, { timeout: 60000 });
  check(await page.locator('.qj-p:not([hidden]) b', { hasText: 'Power' }).count() === 1, 'quaternion-julia: Mandelbulb shows a Power slider');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.qj-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'quaternion-julia: PNG downloads');
};
