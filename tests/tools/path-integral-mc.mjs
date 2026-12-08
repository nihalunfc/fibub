// #T1397 Path integral MC
export const path = '/science/path-integral-mc/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/path-integral-mc/`);
  const t = (c) => page.textContent('.pim ' + c), done = () => page.waitForFunction(() => /^Done/.test(document.querySelector('.pim .pi-status')?.textContent ?? ''), null, { timeout: 120000 });
  await done();
  check((await t('.pi-big')).includes('exact 0.6565') && (await t('.pi-facts')).includes('Exact energy'), 'pimc: default harmonic run shows energies and the exact 0.6565');
  { const m = (await t('.pi-big')).match(/⟨E⟩ = ([\d.]+) ± ([\d.]+) \(virial\)/); check(m && Math.abs(Number(m[1]) - 0.6565) < 4 * Number(m[2]) + 0.01, 'pimc: virial energy within error of the exact value (' + (m && m[1]) + ')'); }
  check(await page.isVisible('.pim .pi-f1') && await page.isVisible('.pim .pi-f2'), 'pimc: density and correlation plots show');
  await page.selectOption('.pim .pi-pre', 'dw'); await page.waitForTimeout(300); await done();
  check((await t('.pi-gap')).includes('gap Δ =') && (await t('.pi-gap')).includes('exact E₁ − E₀ = 0.6918'), 'pimc: double well gap fit and the exact 0.6918');
  await page.fill('.pim .pi-T', '-1'); await page.click('.pim .pi-run'); await page.waitForTimeout(300);
  check((await t('.pi-err')).includes('above 0'), 'pimc: negative temperature gives a friendly message');
  await page.selectOption('.pim .pi-pre', 'custom'); await page.fill('.pim .pi-expr', 'x^2 + z'); await page.click('.pim .pi-run'); await page.waitForSelector('.pim .pi-err:not([hidden])', { timeout: 20000 });
  check((await t('.pi-err')).includes('"z" is not known'), 'pimc: bad potential message');
  await page.selectOption('.pim .pi-pre', 'sho'); await page.waitForTimeout(300); await done();
  await page.selectOption('.pim .pi-task', 'scan'); await page.fill('.pim .pi-Ps', '8, 16, 32'); await page.fill('.pim .pi-sw', '8000'); await page.click('.pim .pi-run'); await done();
  check((await t('.pi-big')).startsWith('τ → 0 extrapolation') && (await t('.pi-table')).includes('32'), 'pimc: time-step scan extrapolates');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pim .pi-csv')]); const f = OUT + 'pimc.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].startsWith('P,tau,E_thermo') && r.length >= 6, 'pimc: CSV download'); }
};
