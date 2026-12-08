// #T1820 Small-angle scattering
export const path = '/science/small-angle-scattering/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/small-angle-scattering/`); await page.waitForTimeout(3000);
  const t = (c) => page.textContent('.sasc ' + c), wait = (n = 600) => page.waitForTimeout(n);
  await page.waitForFunction(() => /Fit finished/.test(document.querySelector('.sasc .sa-status')?.textContent || ''), null, { timeout: 30000 });
  check((await t('.sa-parse')).startsWith('70 usable points'), 'sas: example data read');
  { const tab = await t('.sa-tab'); const m = tab.match(/Radius \(Å\)\s*([\d.]+)/); check(m && Math.abs(+m[1] - 50.2) < 1.2 && (await t('.sa-big')).includes('χ²/dof'), `sas: example fit finds the 50 Å radius (${m && m[1]})`); }
  check((await t('.sa-gfacts')).includes('Guinier Rg') && await page.isVisible('.sasc .sa-fig1') && await page.isVisible('.sasc .sa-fig2'), 'sas: Guinier result and both figures');
  await page.selectOption('.sasc .sa-m', 'cylinder'); await wait();
  check((await t('.sa-tab')).includes('Length (Å)') && (await t('.sa-facts')).includes('Particle volume'), 'sas: cylinder model shows its parameters');
  await page.click('.sasc .sa-hs'); await wait();
  check(await page.isVisible('.sasc .sa-rhs') && (await t('.sa-big')).includes('χ²/dof'), 'sas: hard-sphere option');
  await page.click('.sasc .sa-hs'); await page.selectOption('.sasc .sa-m', 'sphere'); await page.fill('.sasc [data-p="radius"]', '-5'); await wait();
  check((await t('.sa-err')).includes('Radius must be between'), 'sas: out-of-range value gives a message');
  await page.click('.sasc .sa-reset'); await wait();
  await page.fill('.sasc .sa-in', 'q I\n0.01 5\n0.02 abc'); await wait();
  check((await t('.sa-parse')).includes('1 usable'), 'sas: bad row skipped');
  writeFileSync(OUT + 'sas-in.dat', '# test\nq\tI\tdI\n0.01\t100\t5\n0.02\t80\t4\n0.04\t30\t2\n0.08\t4\t0.5\n0.12\t1\t0.2\n');
  await page.setInputFiles('.sasc .dfb-in', OUT + 'sas-in.dat'); await wait(900);
  check((await t('.sa-parse')).startsWith('5 usable points'), 'sas: open a data file');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.sasc .sa-csv')]); const f = OUT + 'sas.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('q_per_A,I_data_per_cm'), 'sas: CSV download'); }
};
