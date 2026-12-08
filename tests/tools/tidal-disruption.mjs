// #T2216 Tidal disruption
export const path = '/science/tidal-disruption/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/tidal-disruption/`); await page.waitForTimeout(1200);
  const t = (c) => page.textContent('.td ' + c), wait = () => page.waitForTimeout(400);
  { const b = await t('.td-big'), f = await t('.td-facts'); check(b.includes('Partial disruption') && b.includes('0.371 M☉/yr') && f.includes('40.95 days') && f.includes('23.56 r_s'), 'tidal-disruption: default Sun-like star shows t_min 40.95 d, r_t = 23.56 r_s and the GRR13 peak 0.371 Msun/yr'); }
  await page.selectOption('.td .td-pre', 'full'); await wait();
  check((await t('.td-big')).startsWith('Full disruption') && (await t('.td-facts')).includes('whole star'), 'tidal-disruption: beta = 2 preset destroys the whole star');
  await page.fill('.td .td-mbh', '1e9'); await wait();
  check((await t('.td-big')).startsWith('Swallowed whole'), 'tidal-disruption: a 1e9 Msun hole swallows the star whole');
  await page.fill('.td .td-mbh', '-5'); await wait();
  check((await t('.td-err')).includes('between 1 and 10¹¹') && !(await page.isVisible('.td .td-out')), 'tidal-disruption: friendly message for a negative mass');
  await page.selectOption('.td .td-pre', 'sun'); await wait();
  await page.fill('.td .td-tobs', '39.2'); await wait();
  { const s = await t('.td-inv'); check(/M_BH ≈ (99\d{4}|100\d{4}|1\.0[0-2] × 10⁶) /.test(s), `tidal-disruption: peak time 39.2 d gives back about 1e6 Msun (${s})`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.td .td-csv')]); const f = OUT + 'td.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 100 && r[0].startsWith('days_after_pericentre'), 'tidal-disruption: fallback CSV downloads'); }
};
