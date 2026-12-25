// #T2226 Rebuild data from a KM curve
export const path = '/science/km-curve-reconstruction/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.kmr ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(1200);
  // The example's true data give HR 0.625; the rebuilt patients give 0.630 (checked against the simulated records).
  check((await txt('.kmr-big')).startsWith('HR 0.630 (95 % CI'), 'km rebuild: hazard ratio from rebuilt arms');
  { const t = await txt('.kmr-tab'); check(t.includes('Control250166') && t.includes('Treatment250124') && t.includes('20.5') && t.includes('29.8'), 'km rebuild: people, events and medians'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.kmr-csv')]); const f = OUT + 'ipd.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows.length === 501 && rows[0] === 'arm,time,event', 'km rebuild: 500 patient rows'); }
  // One arm in two-row risk-table form.
  await page.click(R + '.kmr-clear');
  const a = page.locator(R + '.kmr-arm').first();
  await a.locator('.kmr-pts').fill('0 100\n2 100\n2 90\n5 90\n5 80\n8 80\n8 70\n10 70');
  await a.locator('.kmr-risk').fill('0 5 10\n10 8 5'); await page.waitForTimeout(800);
  check((await txt('.kmr-big')) === '10 patients rebuilt' && (await txt('.kmr-tab')).includes('Control103'), 'km rebuild: small arm, 3 events from 3 drops of 10 %');
  await a.locator('.kmr-risk').fill('5 8'); await page.waitForTimeout(800);
  check((await txt('.kmr-err')).includes('start at time 0'), 'km rebuild: risk table must start at 0');
};
