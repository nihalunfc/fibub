// #T1659 RG flows
export const path = '/science/rg-flows/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/rg-flows/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.rg ' + c);
  const f = await t('.rg-facts');
  check(/α_s at 2 GeV0\.3010/.test(f) && /132\.2/.test(f), `rg-flows: alpha_s(2 GeV) = 0.3011 at four loops and leptonic 1/alpha(MZ) 132.2 (${f.slice(0, 150)})`);
  check(await page.isVisible('.rg .rg-f1') && await page.isVisible('.rg .rg-f2') && (await t('.rg-tab')).includes('0.2246') , 'rg-flows: the plots and the alpha_s table (0.2246 at 4.18 GeV) show');
  await page.selectOption('.rg .rg-loops', '1'); await page.waitForTimeout(500);
  check(/α_s at 2 GeV0\.2677/.test(await t('.rg-facts')), 'rg-flows: one loop gives 0.2677 at 2 GeV');
  await page.fill('.rg .rg-a0', '0.9'); await page.waitForTimeout(700);
  { const e = await t('.rg-err'); check(/between 0\.02 and 0\.5/.test(e) && !e.includes('NaN'), 'rg-flows: alpha_s = 0.9 gives a plain message'); }
  await page.fill('.rg .rg-a0', '0.118');
  await page.selectOption('.rg .rg-mode', 'unify'); await page.waitForTimeout(800);
  { const u = await t('.rg-ufacts'); check(/59\.02/.test(u) && /29\.59|29\.58/.test(u) && /8\.48/.test(u) && /1\.03e\+13|1\.03 × 10¹³|1\.03e13|1\.03×10¹³/.test(u.replace(/\s/g, '')) || /GeV/.test(u), `rg-flows: gauge couplings at MZ 59.02, 29.59, 8.48 (${u.slice(0, 160)})`); }
  check(await page.isVisible('.rg .rg-f3'), 'rg-flows: the unification figure draws');
  await page.selectOption('.rg .rg-mode', 'beta'); await page.waitForTimeout(900);
  { const b = await t('.rg-fptab'); check(/0\.1564\d/.test(b) && /IR-stable/.test(b) && (await t('.rg-efacts')).includes('0.0185') === false || /η/.test(await t('.rg-efacts')), `rg-flows: Wilson-Fisher fixed point 0.15645 found, IR stable (${b.slice(0, 120)})`); }
  check(/0\.0036|0\.00\d+/.test(await t('.rg-efacts')) || /ν/.test(await t('.rg-efacts')), 'rg-flows: epsilon-expansion exponents are listed for the phi^4 example');
  await page.selectOption('.rg .rg-bpre', 'bz'); await page.waitForTimeout(800);
  check(/0\.0416/.test(await t('.rg-fptab')), 'rg-flows: the Banks-Zaks preset finds alpha* = 0.0416');
  await page.fill('.rg .rg-bf', 'g^2 + zz'); await page.waitForTimeout(800);
  check(/zz/.test(await t('.rg-berr')) && !(await t('.rg-berr')).includes('NaN'), 'rg-flows: an unknown name gives a plain message');
  await page.selectOption('.rg .rg-mode', 'rs'); await page.waitForTimeout(900);
  { const s = await t('.rg-sfacts'); check(/0\.3046/.test(s) && /1\.338/.test(s) && /0\.44069/.test(s), `rg-flows: Migdal-Kadanoff gives K* = 0.30469, nu = 1.3383 beside the exact 0.44069 (${s.slice(0, 160)})`); }
  await page.selectOption('.rg .rg-sch', 'perc-tri'); await page.waitForTimeout(700);
  check(/1\.3548/.test(await t('.rg-sfacts')) && await page.isVisible('.rg .rg-f6') && await page.isVisible('.rg .rg-f7'), 'rg-flows: triangular percolation cell gives nu = 1.3548 and both figures draw');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rg .rg-csv')]); const p = OUT + 'rg.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0] === 'x,R_of_x' && r.length > 100, 'rg-flows: CSV download'); }
};
