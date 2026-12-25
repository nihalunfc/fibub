// #T1657 Beam optics
export const path = '/science/beam-optics/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/beam-optics/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.bo ' + c);
  const f = await t('.bo-facts');
  check(/90\.00\d°/.test(f) && /17\.722 m/.test(f) && /3\.109\d? m|3\.110 m/.test(f) && /ξx = [-−]0\.318/.test(f), `beam-optics: the FODO cell shows 90 degrees, beta max 17.72 m, beta min 3.11 m and chromaticity -0.318 (${f.slice(0, 160)})`);
  check(await page.isVisible('.bo .bo-f1') && await page.isVisible('.bo .bo-f3') && await page.isVisible('.bo .bo-f4') && (await t('.bo-tab')).includes('QF1'), 'beam-optics: figures and the element table show');
  await page.selectOption('.bo .bo-pre', 'arc'); await page.waitForTimeout(900);
  const f2 = await t('.bo-facts');
  check(/181\.18\d* m/.test(f2) && /2\.2098|2\.21 m/.test(f2) && /Momentum compaction/.test(f2) && /4\.4416e-4|0\.00044416/.test(f2) && await page.isVisible('.bo .bo-f2'), `beam-optics: the arc cell gives beta 181.18 m, D 2.21 m, alpha_c 4.44e-4 (${f2.slice(0, 120)})`);
  await page.selectOption('.bo .bo-pre', 'arc-sext'); await page.waitForTimeout(900);
  { const m = /ξx = ([-−]?[0-9.]+)(?: × 10([⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+))?/.exec(await t('.bo-facts')); check(m && (m[2] || Math.abs(parseFloat(m[1].replace('−', '-'))) < 1e-3), `beam-optics: with sextupoles the chromaticity is about zero (${m && m[0]})`); }
  await page.selectOption('.bo .bo-pre', 'line'); await page.waitForTimeout(900);
  check((await t('.bo-facts')).includes('10.446') && !(await page.isHidden('.bo .bo-given')), 'beam-optics: the transfer line example ends at beta 10.446 m');
  await page.selectOption('.bo .bo-pre', 'fodo'); await page.waitForTimeout(600);
  await page.fill('.bo .bo-text', 'Q 0.5 3 QF\nD 8 O\nQ 0.5 -3 QD\nD 8 O'); await page.waitForTimeout(900);
  { const e = await t('.bo-err'); check(/not stable in the horizontal/.test(e) && !e.includes('NaN'), 'beam-optics: an unstable cell gives a plain message'); }
  await page.fill('.bo .bo-text', 'Q 0.5 abc'); await page.waitForTimeout(900);
  check(/needs a strength|Line 1/.test(await t('.bo-err')), 'beam-optics: a bad line gives a plain message');
  await page.fill('.bo .bo-text', 'T 0 0.1666667 QF\nD 5 O1\nT 0 -0.1666667 QD\nD 5 O2'); await page.waitForTimeout(900);
  check(/49\.2[45]\d*°/.test(await t('.bo-facts')) && /18\.70\d* m/.test(await t('.bo-facts')), 'beam-optics: own thin-lens lines give 49.25 degrees and beta 18.70 m');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bo .bo-csv')]); const p = OUT + 'bo.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0].startsWith('s_m,element_index,beta_x_m') && r.length > 10, 'beam-optics: CSV download'); }
};
