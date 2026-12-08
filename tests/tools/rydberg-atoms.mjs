// #T2030 Rydberg atoms
export const path = '/science/rydberg-atoms/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/rydberg-atoms/`);
  const t = (c) => page.textContent('.rya ' + c);
  await page.waitForFunction(() => document.querySelector('.rya .ry-stat')?.textContent === 'Ready' && document.querySelector('.rya .ry-cfacts')?.children.length > 0, null, { timeout: 120000 });
  check((await t('.ry-big')).includes('Rubidium-87 50S1/2') && (await t('.ry-big')).includes('−0.0061937') || (await t('.ry-big')).includes('-0.0061937'), 'rydberg: Rb 50S energy -0.0061937 eV shows');
  check((await t('.ry-lfacts')).includes('128.7') && (await t('.ry-lfacts')).includes('62.5'), 'rydberg: Rb 50S lifetimes 128.7 us (0 K) and 62.5 us (300 K)');
  check((await t('.ry-tfacts')).includes('30.79') && (await t('.ry-tfacts')).includes('2510.98'), 'rydberg: 50S to 50P3/2 is 30.8 GHz with radial integral 2511 a0');
  await page.selectOption('.rya .ry-pre', 'rb70s');
  await page.waitForFunction(() => /862\.7/.test(document.querySelector('.rya .ry-cfacts')?.textContent ?? ''), null, { timeout: 120000 });
  check((await t('.ry-cfacts')).includes('9.75') || (await t('.ry-cfacts')).includes('9.76'), 'rydberg: Rb 70S C6 -863 GHz um^6 and blockade radius 9.76 um at 1 MHz');
  await page.fill('.rya .ry-n', '2'); await page.selectOption('.rya .ry-l', '2'); await page.waitForTimeout(1500);
  check((await t('.ry-err')).includes('l must be below n'), 'rydberg: 2D gives a friendly message');
  await page.selectOption('.rya .ry-pre', 'rbd');
  await page.waitForFunction(() => document.querySelector('.rya .ry-stat')?.textContent === 'Ready' && document.querySelector('.rya .ry-tfacts')?.textContent.includes('780'), null, { timeout: 120000 });
  check((await t('.ry-tfacts')).includes('780.2'), 'rydberg: Rb 5S to 5P3/2 is 780.2 nm');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rya .ry-csv1')]); const f = OUT + 'ry.csv'; await d.saveAs(f);
  check(readFileSync(f, 'utf8').startsWith('r_a0,'), 'rydberg: wavefunction CSV download');
};
