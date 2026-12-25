// #T1945 Photonic circuits
export const path = '/science/photonic-circuits/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/photonic-circuits/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.phc ' + c), go = async () => { await page.click('.phc .pc-run'); await page.waitForTimeout(250); };
  check((await t('.pc-big')).includes('visibility 95%') && (await t('.pc-big')).includes('0.5 to 0.025'), 'photonic: default HOM dip, 95% visibility, coincidences 0.5 to 0.025');
  await page.fill('.phc .pc-R', '0.3'); await page.fill('.phc .pc-vis', '1'); await go();
  check((await t('.pc-facts')).includes('0.16') && (await t('.pc-big')).includes('from 0.58 to 0.16'), 'photonic: R = 0.3 identical photons give (T-R)^2 = 0.16');
  await page.selectOption('.phc .pc-exp', 'mzi'); await go();
  check((await t('.pc-big')).includes('Input |2 0⟩: 3 possible outputs') && await page.isVisible('.phc .pc-f1'), 'photonic: Mach-Zehnder two-photon input has 3 outputs');
  await page.selectOption('.phc .pc-exp', 'bs'); await page.fill('.phc .pc-m', '4'); await page.selectOption('.phc .pc-u', 'dft'); await page.fill('.phc .pc-n', '2'); await go();
  check((await t('.pc-big')).includes('2 photons in 4 modes: 10 outcomes') && (await t('.pc-big')).includes('= 1)'), 'photonic: boson sampling, 10 outcomes summing to 1');
  await page.selectOption('.phc .pc-exp', 'mesh'); await page.fill('.phc .pc-m', '5'); await page.selectOption('.phc .pc-u', 'haar'); await go();
  check((await t('.pc-big')).includes('Clements mesh for 5 modes: 10 Mach-Zehnder') && /differs by \d\.\de-1[5-7]/.test(await t('.pc-big')), 'photonic: Clements mesh of 5 modes rebuilds the unitary');
  await page.selectOption('.phc .pc-mesh', 'reck'); await go(); check((await t('.pc-big')).includes('depth 7'), 'photonic: Reck mesh depth 2N-3 = 7');
  await page.selectOption('.phc .pc-u', 'custom'); await page.fill('.phc .pc-mat', '1 1\n0 1'); await go();
  check((await t('.pc-err')).includes('not unitary'), 'photonic: non-unitary matrix message');
  await page.fill('.phc .pc-mat', '1 q\n0 1'); await go(); check((await t('.pc-err')).includes('not a number'), 'photonic: bad matrix entry message');
  await page.selectOption('.phc .pc-exp', 'hom'); await page.fill('.phc .pc-R', '2'); await go(); check((await t('.pc-err')).includes('between 0 and 1'), 'photonic: bad reflectivity message');
  await page.fill('.phc .pc-R', '0.5'); await go();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.phc .pc-csv')]); const f = OUT + 'pc.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('delay_fs,coincidence'), 'photonic: CSV download'); }
};
