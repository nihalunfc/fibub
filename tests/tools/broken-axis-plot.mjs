// #T1704 Broken axis plot
export const path = '/science/broken-axis-plot/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/broken-axis-plot/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.bx ' + c);
  check(await page.isVisible('.bx .bx-fig') && (await t('.bx-tab')).includes('Toxin') && (await t('.bx-tab')).includes('10.92'), 'bax: example bar chart and means show');
  check((await page.inputValue('.bx .bx-segs [data-k=lo]')) === '0' && (await page.$$('.bx .bx-seg')).length === 2, 'bax: a break is suggested for the tall group (2 segments)');
  await page.selectOption('.bx .bx-nb', '0'); await page.waitForTimeout(400);
  check((await page.$$('.bx .bx-seg')).length === 1 && await page.isVisible('.bx .bx-fig'), 'bax: no break gives one segment');
  await page.selectOption('.bx .bx-nb', '1'); await page.waitForTimeout(300);
  await page.fill('.bx .bx-seg:nth-child(1) [data-k=hi]', '30'); await page.fill('.bx .bx-seg:nth-child(2) [data-k=lo]', '29'); await page.waitForTimeout(500);
  check((await t('.bx-err2')).includes('overlap'), 'bax: overlapping segments give a friendly message');
  await page.fill('.bx .bx-seg:nth-child(2) [data-k=lo]', '250'); await page.fill('.bx .bx-seg:nth-child(2) [data-k=hi]', '280'); await page.waitForTimeout(500);
  check((await t('.bx-hidden')).includes('not drawn'), 'bax: values outside the segments are counted as not drawn');
  await page.selectOption('.bx .bx-kind', 'km'); await page.waitForTimeout(800);
  check((await t('.bx-tab')).includes('Control') && (await t('.bx-say')).includes('Log-rank test: chi-square 6.932'), 'bax: Kaplan-Meier example and log-rank (chi-square 6.932)');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bx .dl button[data-f=svg]')]); const f = OUT + 'bax.svg'; await d.saveAs(f); const s = readFileSync(f, 'utf8'); check(s.includes('<svg') && s.includes('Number at risk'), 'bax: SVG download with number-at-risk table'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bx .dl button[data-f="300"]')]); check((await d.suggestedFilename()) === 'broken-axis-plot-300dpi.png', 'bax: PNG 300 dpi download'); }
  await page.fill('.bx .bx-data', 'a'); await page.waitForTimeout(500);
  check((await t('.bx-err')).length > 5, 'bax: bad survival data gives a message');
};
