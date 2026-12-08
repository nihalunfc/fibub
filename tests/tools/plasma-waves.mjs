// #T1501 Plasma waves
export const path = '/science/plasma-waves/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/plasma-waves/`); await page.waitForTimeout(2500);
  const t = (c) => page.textContent('.pw ' + c);
  const ch = await t('.pw-chtab');
  check(/upper hybrid/.test(ch) && /R cutoff/.test(ch) && /L cutoff/.test(ch) && /8\.979/.test(await t('.pw-facts')), 'plasma-waves: ionosphere shows the cutoffs, the hybrid resonance and fpe 8.979 MHz');
  const here = await t('.pw-here');
  check(/0\.4657/.test(here) && /0\.3973/.test(here), `plasma-waves: 12 MHz at 60 degrees gives n2 0.4657 and 0.3973 (${here.slice(0, 120)})`);
  check(await page.isVisible('.pw .pw-f1') && await page.isVisible('.pw .pw-f3') && await page.isVisible('.pw .pw-f4'), 'plasma-waves: the dispersion, CMA and wave-normal figures draw');
  await page.fill('.pw .pw-f', '4e6'); await page.waitForTimeout(700);
  check(/evanescent/.test(await t('.pw-here')), 'plasma-waves: 4 MHz is below the cutoffs and says evanescent');
  check(/1\.4157|1\.4156/.test(await (async () => { await page.fill('.pw .pw-kl', '0.5'); await page.waitForTimeout(700); return t('.pw-warm'); })()), 'plasma-waves: Langmuir wave at k lD 0.5 has w/wp 1.4157');
  await page.selectOption('.pw .pw-pre', 'tok'); await page.waitForTimeout(1200);
  check(/Alfvén speed/.test(await t('.pw-facts')) && /ion-ion|cyclotron/.test(await t('.pw-chtab')), 'plasma-waves: the tokamak example shows the Alfven speed');
  await page.fill('.pw .pw-b', '0'); await page.waitForTimeout(700);
  { const e = await t('.pw-err'); check(/above 0 tesla/.test(e) && !e.includes('NaN'), 'plasma-waves: B = 0 gives a plain message'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pw .pw-csv')]); const p = OUT + 'pw.csv'; await d.saveAs(p); const r = readFileSync(p, 'utf8').trim().split('\n'); check(r[0].startsWith('f_Hz,R,L,P,S,D') && r.length > 100, 'plasma-waves: CSV download'); }
};
