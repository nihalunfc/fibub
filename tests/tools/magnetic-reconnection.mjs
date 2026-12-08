// #T2217 Magnetic reconnection
export const path = '/science/magnetic-reconnection/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/magnetic-reconnection/`); await page.waitForTimeout(2000);
  const t = (c) => page.textContent('.mr ' + c), wait = () => page.waitForTimeout(600);
  { const b = (await t('.mr-big')).toLowerCase(), f = await t('.mr-facts'); check(b.includes('collisionless') && /Lundquist number S3\.059 × 10¹³/.test(f), 'magnetic-reconnection: flare preset gives S = 3.06e13 in the collisionless regime'); }
  check(/0\.00369[89]/.test(await t('.mr-tbig')), 'magnetic-reconnection: tearing at S = 1e4, ka = 0.5 gives gamma tau_A = 0.003698 (scipy 0.003698)');
  await page.selectOption('.mr .mr-pre', 'mrx'); await wait();
  check((await t('.mr-big')).toLowerCase().includes('hall'), 'magnetic-reconnection: laboratory preset is in the Hall regime');
  await page.fill('.mr .mr-n', '0'); await wait();
  check((await t('.mr-err')).includes('density must be above 0'), 'magnetic-reconnection: friendly message for zero density');
  await page.fill('.mr .mr-ka', '1.5'); await page.waitForTimeout(1500);
  check((await t('.mr-tbig')).startsWith('Stable'), 'magnetic-reconnection: ka > 1 is stable');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.mr .mr-dcsv')]); const f = OUT + 'mr.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 20 && r[0].startsWith('ka,'), 'magnetic-reconnection: dispersion CSV downloads'); }
  await page.fill('.mr .mr-rT', '30'); await page.click('.mr .mr-run'); await page.waitForSelector('.mr .mr-rcsv:not([hidden])', { timeout: 90000 });
  check((await t('.mr-rbig')).includes('Reconnected flux') || (await t('.mr-rbig')).includes('reconnected flux'), 'magnetic-reconnection: a short 2D run finishes and reports the reconnected flux');
};
