// #T1651 Hartree-Fock
export const path = '/science/hartree-fock/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/hartree-fock/`, { timeout: 180000 });
  const t = async (c) => (await page.textContent('.hfx ' + c)).replace(/−/g, '-');
  await page.waitForFunction(() => document.querySelector('.hfx .hf-out:not([hidden]) .hf-big')?.textContent.includes('hartree'), null, { timeout: 90000 });
  check((await t('.hf-big')).includes('H2O') && (await t('.hf-facts')).includes('Hartree-Fock energy-74.9629') && (await t('.hf-facts')).includes('Dipole moment1.7'), 'hartree-fock: default water gives E = -74.9629 hartree and a dipole near 1.7 D');
  await page.selectOption('.hfx .hf-pre', '0');
  await page.waitForFunction(() => document.querySelector('.hfx .hf-big')?.textContent.includes('H2:'), null, { timeout: 60000 });
  check((await t('.hf-facts')).includes('MP2 correlation energy-0.0131'), 'hartree-fock: H2 gives MP2 correlation -0.0131 hartree');
  await page.selectOption('.hfx .hf-pre', '8');
  await page.waitForFunction(() => document.querySelector('.hfx .hf-big')?.textContent.includes('O2:'), null, { timeout: 60000 });
  check((await t('.hf-facts')).includes('Hartree-Fock energy-147.6339') && (await t('.hf-facts')).includes('<S²>2.00'), 'hartree-fock: triplet O2 by UHF gives -147.63 hartree and <S2> near 2');
  await page.fill('.hfx .hf-xyz', 'Xx 0 0 0'); await page.waitForTimeout(1500);
  check((await t('.hf-err')).includes('not an element'), 'hartree-fock: unknown element gives a friendly message');
  await page.selectOption('.hfx .hf-pre', '0'); await page.waitForFunction(() => document.querySelector('.hfx .hf-big')?.textContent.includes('H2:'), null, { timeout: 60000 });
  await page.fill('.hfx .hf-mu', '2'); await page.waitForTimeout(1500);
  check((await t('.hf-err')).includes('cannot have spin multiplicity'), 'hartree-fock: impossible multiplicity gives a friendly message');
  await page.fill('.hfx .hf-mu', '1'); await page.waitForTimeout(1500);
  await page.fill('.hfx .sc-n', '8'); await page.fill('.hfx .sc-a', '0.5'); await page.fill('.hfx .sc-b', '1.2'); await page.click('.hfx .sc-run'); await page.waitForSelector('.hfx .sc-out:not([hidden])', { timeout: 90000 });
  check((await t('.sc-min')).includes('minimum near 0.7'), 'hartree-fock: H2 bond scan finds the minimum near 0.71 A');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.hfx .sc-csv')]); const f = OUT + 'hf.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('distance_angstrom'), 'hartree-fock: scan CSV download'); }
  // full CI and the H2 dissociation curve
  await page.selectOption('.hfx .hf-pre', '0'); await page.waitForFunction(() => document.querySelector('.hfx .hf-big')?.textContent.includes('FCI'), null, { timeout: 60000 });
  check((await t('.hf-facts')).includes('FCI correlation energy-0.020') && (await t('.hf-big')).includes('-1.1372'), 'hartree-fock: H2 with full CI gives E = -1.1372 and a correlation energy of -0.0205');
  await page.selectOption('.hfx .hf-pre', '1'); await page.waitForFunction(() => document.querySelector('.hfx .hf-big')?.textContent.includes('H2:'), null, { timeout: 60000 });
  await page.fill('.hfx .sc-n', '10'); await page.fill('.hfx .sc-a', '0.5'); await page.fill('.hfx .sc-b', '4'); await page.click('.hfx .sc-run'); await page.waitForFunction(() => document.querySelector('.hfx .sc-min')?.textContent.includes('FCI'), null, { timeout: 90000 });
  check(/FCI: 0\.7\d\d/.test(await t('.sc-min')), 'hartree-fock: the H2 scan draws an FCI curve with its minimum near 0.74 A (' + (await t('.sc-min')).slice(0, 160) + ')');
  await page.selectOption('.hfx .hf-pre', '3'); await page.selectOption('.hfx .hf-ci', 'fci'); await page.waitForFunction(() => document.querySelector('.hfx .hf-facts')?.textContent.includes('441 determinants'), null, { timeout: 90000 });
  check((await t('.hf-facts')).includes('441 determinants') && (await t('.hf-facts')).includes('MP2 share'), 'hartree-fock: water full CI uses 441 determinants and shows how much MP2 recovers');
  await page.fill('.hfx .hf-xyz', 'C 0 0 0\nC 0 0 1.2\nH 0 0 -1.06\nH 0 0 2.26'); await page.waitForFunction(() => document.querySelector('.hfx .hf-facts')?.textContent.includes('not run'), null, { timeout: 90000 });
  check((await t('.hf-facts')).includes('limited to 10 active'), 'hartree-fock: a molecule too big for full CI gets a plain reason, not an error');
};
