// #T1353 Forest plot
export const path = '/science/forest-plot/';
export default async ({ page, check, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/forest-plot/`); await page.waitForTimeout(800);
  const txt = async (s) => (await page.textContent(`.fp ${s}`)).replace(/\s+/g, ' ').trim();
  check((await txt('.fp-sum')).includes('6 studies and 3 pooled rows'), 'forest-plot: example draws 6 studies and 3 pooled rows');
  const size = await txt('.fp-size');
  check(size.startsWith('178 × '), `forest-plot: figure is 178 mm wide and as tall as its rows need (${size})`);
  // SE to interval: OR 2, SE 0.2 on the log scale -> 1.35 to 2.96
  const readText = () => page.evaluate(() => document.querySelector('.fp-fig').toDataURL().length);
  await page.fill('.fp-data', 'Study\tOR\tSE\nA\t2\t0.2\nB\t1.2\t0.3');
  await page.waitForTimeout(500);
  const svgOf = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fp .dl [data-f="svg"]')]); return readFileSync(await d.path()).toString(); };
  let svg = await svgOf();
  check(svg.includes('2.00 [1.35, 2.96]') && svg.includes('1.20 [0.67, 2.16]'), 'forest-plot: OR 2 with SE 0.2 gives 2.00 [1.35, 2.96]; OR 1.2 with SE 0.3 gives [0.67, 2.16]');
  // Differences: line at 0, no log
  await page.selectOption('.fp-mode', 'diff'); await page.fill('.fp-data', 'Study\tMD\tLower\tUpper\nA\t-1.5\t-2.5\t-0.5\nB\t0.4\t-0.6\t1.4\nOverall\t-0.6\t-1.2\t0'); await page.waitForTimeout(500);
  svg = await svgOf();
  check(svg.includes('−1.50 [−2.50, −0.50]') && svg.includes('<polygon') && svg.includes('Mean difference'), 'forest-plot: differences keep their minus signs, pooled row is a diamond, axis label switches');
  // Log ratios shown as ratios: ln 2 = 0.6931 -> 2.00
  await page.selectOption('.fp-mode', 'logratio'); await page.fill('.fp-data', 'Study\tlnOR\tLower\tUpper\nA\t0.6931\t0.3\t1.1'); await page.waitForTimeout(500);
  svg = await svgOf();
  check(svg.includes('2.00 [1.35, 3.00]'), 'forest-plot: ln OR 0.6931 shown as 2.00 [1.35, 3.00]');
  // Edge: ratio of zero, no interval, empty
  await page.selectOption('.fp-mode', 'ratio'); await page.fill('.fp-data', 'Study\tOR\tLower\tUpper\nA\t0\t0\t1\nB\t1.5\t1.0\t2.2'); await page.waitForTimeout(500);
  check((await txt('.fp-err')).includes('above zero') && (await txt('.fp-sum')).includes('1 study'), 'forest-plot: a ratio of 0 is named in a friendly message and the other row still draws');
  await page.fill('.fp-data', 'Study\tOR\nA\t1.5'); await page.waitForTimeout(500);
  check((await txt('.fp-err')).includes('needs a lower and upper limit, or a standard error') && !(await page.textContent('.fp')).includes('NaN'), 'forest-plot: a row without an interval says what is missing');
  await page.fill('.fp-data', ''); await page.waitForTimeout(400);
  check(await page.isHidden('.fp-out') && !(await page.textContent('.fp')).includes('NaN'), 'forest-plot: empty box hides the figure, no NaN');
  // Downloads
  await page.fill('.fp-data', 'Study\tn\tOR\tLower\tUpper\tWeight\nA\t50\t0.8\t0.5\t1.3\t40\nB\t70\t0.6\t0.4\t0.9\t60\nOverall\t120\t0.68\t0.5\t0.92\t'); await page.waitForTimeout(500);
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fp .dl [data-f="pdf"]')]);
  check(readFileSync(await d.path()).slice(0, 5).toString() === '%PDF-', 'forest-plot: PDF download');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.fp .dl [data-f="300"]')]);
  const png = readFileSync(await d2.path());
  check(png.slice(1, 4).toString() === 'PNG' && png.includes(Buffer.from('pHYs')), 'forest-plot: 300 dpi PNG with its dpi recorded');
  void readText;
};
