// #T1942 Neutron stars
export const path = '/science/neutron-stars/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/neutron-stars/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.nsd ' + c);
  await page.waitForFunction(() => document.querySelector('.nsd .ns-status')?.textContent === 'Done.', null, { timeout: 60000 });
  check((await t('.ns-big')).startsWith('Maximum mass 2.04') && !(await t('.ns-big')).includes('NaN'), 'neutron-stars: SLy maximum mass 2.048 shows');
  check((await t('.ns-big2')).includes('R = 11.7') && (await t('.ns-big2')).includes('Λ = 29'), 'neutron-stars: 1.4 Msun star R = 11.70 km, Lambda = 296');
  check((await t('.ns-bin')).includes('Λ̃ = 29'), 'neutron-stars: equal-mass binary gives Lambda~ = Lambda = 296');
  await page.selectOption('.nsd .ns-pre', 'fermi'); await page.waitForFunction(() => document.querySelector('.nsd .ns-status')?.textContent === 'Done.' && document.querySelector('.nsd .ns-big')?.textContent.includes('0.71'), null, { timeout: 90000 });
  check((await t('.ns-big')).startsWith('Maximum mass 0.71') && (await t('.ns-big2')).includes('no 1.4'), 'neutron-stars: ideal neutron gas maximum mass 0.71, no 1.4 Msun star');
  await page.selectOption('.nsd .ns-pre', 'pair'); await page.waitForFunction(() => document.querySelector('.nsd .ns-status')?.textContent === 'Done.' && document.querySelector('.nsd .ns-big')?.textContent.includes('2.44'), null, { timeout: 60000 });
  check((await t('.ns-big')).startsWith('Maximum mass 2.44') && (await t('.ns-big2')).includes('R = 11.33') && (await t('.ns-big2')).includes('Λ = 51'), 'neutron-stars: two-power-law MAP model of arXiv:2607.00070 (2.444 Msun, R1.4 = 11.33 km, Lambda 514)');
  await page.selectOption('.nsd .ns-pre', 'poly'); await page.fill('.nsd .ns-G', '0.9'); await page.click('.nsd .ns-run'); await page.waitForTimeout(300);
  check((await t('.ns-err')).includes('Γ should be between'), 'neutron-stars: Gamma below 1.05 gives a friendly message');
  await page.fill('.nsd .ns-G', '2'); await page.fill('.nsd .ns-hi', '1e14'); await page.click('.nsd .ns-run'); await page.waitForTimeout(300);
  check((await t('.ns-err')).includes('Central densities'), 'neutron-stars: bad density range gives a message');
  await page.fill('.nsd .ns-hi', '2e16'); await page.click('.nsd .ns-run'); await page.waitForFunction(() => document.querySelector('.nsd .ns-status')?.textContent === 'Done.', null, { timeout: 60000 });
  check((await t('.ns-big')).startsWith('Maximum mass'), 'neutron-stars: polytrope runs');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nsd .ns-csv')]); const f = OUT + 'ns.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 31 && r[0].startsWith('rho_c_g_cm3'), 'neutron-stars: CSV of the scan'); }
};
