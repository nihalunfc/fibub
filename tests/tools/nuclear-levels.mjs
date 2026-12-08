// #T1388 Nuclear levels
export const path = '/science/nuclear-levels/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nuclear-levels/`); await page.waitForTimeout(1500);
  const t = (c) => page.textContent('.nlv ' + c);
  let f = await t('.nl-facts');
  check(/2, 8, 20, 28, 50, 82, 126/.test(f) && f.includes('3p1/2') && f.includes('3s1/2'), `nuclear-levels: lead-208 shows the seven magic numbers and the last filled levels (${f.slice(0, 100)})`);
  check(/2, 8, 20, 34, 40/.test(f), 'nuclear-levels: without spin-orbit the oscillator-like numbers appear');
  check((await page.isVisible('.nlv .nl-f1')) && (await page.isVisible('.nlv .nl-f3')) && (await t('.nl-sfacts')).includes('1634'), 'nuclear-levels: level diagram, chart and mass formula B = 1634 MeV show');
  await page.selectOption('.nlv .nl-pre', '48,20,28'); await page.waitForTimeout(1200);
  f = await t('.nl-facts'); check(/2, 6, 8, 14, 20, 28|2, 8, 14, 20, 28|20, 28/.test(f) && f.includes('1f7/2'), `nuclear-levels: calcium-48 fills up to 1f7/2 (${f.slice(0, 120)})`);
  await page.selectOption('.nlv .nl-show', 'cmp-n'); await page.waitForTimeout(400);
  check(await page.isVisible('.nlv .nl-f1'), 'nuclear-levels: comparison with the oscillator draws');
  await page.fill('.nlv .nl-z', '0'); await page.waitForTimeout(800);
  check((await t('.nl-err')).includes('whole numbers') && !(await t('.nl-err')).includes('NaN'), 'nuclear-levels: Z = 0 gives a plain message');
  await page.fill('.nlv .nl-z', '20'); await page.fill('.nlv .nl-n', '120'); await page.waitForTimeout(1500);
  check((await t('.nl-facts')).includes('drip line'), 'nuclear-levels: too many neutrons are reported as beyond the drip line');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nlv .nl-csv')]); const p = OUT + 'nl.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0].startsWith('species,spin_orbit,level') && r.length > 50, 'nuclear-levels: CSV download'); }
};
