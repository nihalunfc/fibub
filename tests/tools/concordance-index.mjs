// #T2223 C-index calculator
export const path = '/science/concordance-index/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.ci ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(600);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  // 8 people, 4 events: 16 concordant of 19 comparable pairs (worked by hand in the guide).
  check((await txt('.ci-big')) === 'C = 0.842', 'c-index: worked example 16/19');
  { const f = await txt('.ci-facts'); check(f.includes('Comparable pairs19') && f.includes('Concordant16') && f.includes('Discordant3') && f.includes('0.684'), 'c-index: pair counts and Somers D'); }
  await page.selectOption(R + '.ci-dir', 'time'); await page.waitForTimeout(300);
  check((await txt('.ci-big')) === 'C = 0.158', 'c-index: flipping the direction gives 1 − C');
  await page.selectOption(R + '.ci-dir', 'risk');
  await page.click(R + '.ci-sim'); await page.waitForTimeout(1500);
  check(await page.isVisible(R + '.ci-cmp') && (await txt('.ci-facts2')).includes('first score ranks better'), 'c-index: noisy second score is worse, paired bootstrap');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.ci-csv')]); const f = OUT + 'c-index.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('Measure,Value'), 'c-index: CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl button[data-f=pdf]')]); const f = OUT + 'ci.pdf'; await d.saveAs(f); check(readFileSync(f).subarray(0, 4).toString() === '%PDF', 'c-index: PDF report'); }
  await page.fill(R + '.ci-data', 'time event score\n3 0 1\n5 0 2'); await page.waitForTimeout(500);
  check((await txt('.ci-err')).includes('no events'), 'c-index: no events message');
};
