// #T1674 Relic abundance
export const path = '/science/relic-abundance/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/relic-abundance/`); await page.waitForSelector('.rla .ra-big:not(:empty)', { timeout: 60000 });
  const t = (c) => page.textContent('.rla ' + c), settle = () => page.waitForTimeout(1500);
  check((await t('.ra-big')).startsWith('Ω h² = 0.11') && (await t('.ra-pills')).includes('target'), 'relic: canonical WIMP gives Omega h^2 = 0.11 (' + (await t('.ra-big')) + ')');
  check((await t('.ra-facts')).includes('Kolb-Turner') && (await t('.ra-facts')).includes('2.01') && await page.isVisible('.rla .ra-f1'), 'relic: facts show the required a (about 2.0e-26) and the plot');
  await page.selectOption('.rla .ra-pre', 'over'); await settle();
  check((await t('.ra-big')).startsWith('Ω h² = 0.2') && (await t('.ra-pills')).includes('too much'), 'relic: too little annihilation gives too much dark matter (' + (await t('.ra-big')) + ')');
  await page.click('.rla .ra-solvea'); await settle();
  check((await t('.ra-pills')).includes('matches'), 'relic: set a to the required value matches the target');
  await page.selectOption('.rla .ra-pre', 'pwave'); await settle();
  check((await t('.ra-facts')).includes('Required b'), 'relic: p-wave example shows required b');
  await page.fill('.rla .ra-a', '0'); await page.fill('.rla .ra-b', '0'); await settle();
  check((await t('.ra-err')).includes('non-zero cross section'), 'relic: zero cross section gives a friendly message');
  await page.fill('.rla .ra-m', 'abc'); await settle();
  check((await t('.ra-err')).includes('must be numbers'), 'relic: bad mass message');
  await page.selectOption('.rla .ra-pre', 'canon'); await settle();
  await page.click('.rla .ra-curves'); await page.waitForFunction(() => !document.querySelector('.rla .ra-cout').hidden, null, { timeout: 90000 });
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rla .ra-csvc')]); const f = OUT + 'ra-c.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 34 && r[0].startsWith('mass_GeV'), 'relic: curves CSV (' + r.length + ' rows)'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rla .ra-csvy')]); const f = OUT + 'ra-y.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('x,Y,Y_eq'), 'relic: Y(x) CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rla .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'relic-abundance.pdf', 'relic: PDF report'); }
};
