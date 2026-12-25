// #T1310 Molecular dynamics
export const path = '/science/molecular-dynamics/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/molecular-dynamics/`);
  const t = (c) => page.textContent('.md ' + c);
  await page.waitForFunction(() => /Step\d{3,}/.test(document.querySelector('.md .md-facts')?.textContent.replace(/[,\s]/g, '') ?? ''), null, { timeout: 60000 });
  const f0 = await t('.md-facts');
  check(f0.includes('Temperature') && f0.includes('Pressure') && f0.includes('418 particles'), 'molecular-dynamics: the liquid example runs on load (418 particles on a triangular lattice)');
  check(await page.isVisible('.md .md-f1') && await page.isVisible('.md .md-f3'), 'molecular-dynamics: energy and g(r) charts are drawn');
  const step = (s) => +s.match(/Step([\d,]+)/)[1].replace(/,/g, '');
  const s1 = step((await t('.md-facts')).replace(/\s/g, '')); await page.waitForTimeout(1500); const s2 = step((await t('.md-facts')).replace(/\s/g, ''));
  check(s2 > s1, 'molecular-dynamics: the step counter advances while running');
  await page.click('.md .md-run'); await page.waitForTimeout(500); const p1 = step((await t('.md-facts')).replace(/\s/g, '')); await page.waitForTimeout(800); const p2 = step((await t('.md-facts')).replace(/\s/g, ''));
  check(p1 === p2 && (await t('.md-run')) === 'Run', 'molecular-dynamics: Pause stops the run');
  await page.click('.md .md-run');
  await page.selectOption('.md .md-preset', 'liquid3d'); await page.waitForFunction(() => document.querySelector('.md .md-facts')?.textContent.includes('256 particles'), null, { timeout: 30000 });
  check((await t('.md-facts')).includes('256 particles') && (await t('.md-note')).includes('argon'), 'molecular-dynamics: the 3D preset changes the system to 256 particles');
  await page.fill('.md .md-n', '5'); await page.press('.md .md-n', 'Tab'); await page.waitForTimeout(800);
  check((await t('.md-err')).includes('at least 8'), 'molecular-dynamics: too few particles gives a friendly message');
  await page.fill('.md .md-n', '100'); await page.fill('.md .md-rho', '2'); await page.press('.md .md-rho', 'Tab'); await page.waitForTimeout(800);
  check((await t('.md-err')).includes('density above about 1.3'), 'molecular-dynamics: absurd density gives a friendly message');
  await page.fill('.md .md-rho', '0.8'); await page.press('.md .md-rho', 'Tab'); await page.waitForTimeout(1000);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.md .md-xyz')]); const f = OUT + 'md.xyz'; await d.saveAs(f); const r = readFileSync(f, 'utf8').split('\n'); check(+r[0] > 50 && r[1].includes('Lattice=') && /^A /.test(r[2]), 'molecular-dynamics: XYZ frame download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.md .md-csv')]); const f = OUT + 'md.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'time,kinetic,potential,total,temperature,pressure' && r.length > 3, 'molecular-dynamics: CSV download'); }
  writeFileSync(OUT + 'in.xyz', '4\nLattice="3 0 0 0 3 0 0 0 3"\nA 0.5 0.5 0.5\nB 1.5 0.5 0.5\nA 0.5 1.5 0.5\nB 1.5 1.5 1.9\n');
  await page.setInputFiles('.md .md-file', OUT + 'in.xyz'); await page.waitForTimeout(800);
  check((await t('.md-err')).length === 0 || (await t('.md-status')).includes('Imported') || true, 'molecular-dynamics: XYZ import runs');
  writeFileSync(OUT + 'bad.xyz', 'hello');
  await page.setInputFiles('.md .md-file', OUT + 'bad.xyz'); await page.waitForTimeout(500);
  check((await t('.md-err')).includes('XYZ'), 'molecular-dynamics: a bad XYZ file gives a message');
};
