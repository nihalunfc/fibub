// #T1449 Corona onset
export const path = '/science/corona-onset/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.co ';
  await page.goto(`${BASE}/science/corona-onset/`); await page.waitForTimeout(600);
  const big = () => page.textContent(R + '.co-big'), facts = () => page.textContent(R + '.co-facts');

  // Default: a 1 mm radius wire in a 15 cm cylinder at Peek's reference conditions.
  check((await big()) === 'Corona starts at about 30.66 kV peak', `corona: wire-in-cylinder worked example (${await big()})`);
  { const t = await facts(); check(t.includes('61.193') && t.includes('21.68 kV RMS') && t.includes('Relative air density'), 'corona: δ, E0 and the RMS onset'); }
  check((await page.textContent(R + '.co-pill')).includes('53.3 % below onset'), `corona: margin against 20 kV peak (${await page.textContent(R + '.co-pill')})`);
  check(await page.isVisible(R + '.co-fig'), 'corona: chart of onset against radius');
  check((await page.textContent(R + '.co-tab')).includes('Radius (mm)'), 'corona: radius table');
  check((await page.textContent(R + '.co-warn')).includes('Nothing here is outside'), 'corona: no warning for a clean wire in a wide tube');

  // The far electrode moves the voltage but not the gradient.
  await page.fill(R + '.co-R', '30'); await page.waitForTimeout(150);
  check((await big()) === 'Corona starts at about 34.90 kV peak' && (await facts()).includes('61.193'), `corona: doubling R adds E0 r ln2 and leaves E0 alone (${await big()})`);
  await page.fill(R + '.co-R', '15'); await page.waitForTimeout(150);

  // Altitude: the pressure follows the standard atmosphere and the onset drops.
  await page.fill(R + '.co-alt', '2000'); await page.waitForTimeout(150);
  check((await page.inputValue(R + '.co-p')) === '79.495' && (await big()) === 'Corona starts at about 25.59 kV peak', `corona: 2000 m lowers the onset (${await big()}, ${await page.inputValue(R + '.co-p')})`);
  await page.fill(R + '.co-alt', ''); await page.fill(R + '.co-p', '101.325'); await page.waitForTimeout(150);

  // Surface condition multiplies E0 one for one.
  await page.selectOption(R + '.co-mpre', 'stranded7'); await page.waitForTimeout(150);
  check((await page.inputValue(R + '.co-m')) === '0.83' && (await big()) === 'Corona starts at about 25.45 kV peak', `corona: m = 0.83 scales the onset (${await big()})`);
  await page.fill(R + '.co-m', '0.9'); await page.waitForTimeout(150);
  check((await page.inputValue(R + '.co-mpre')) === 'own', 'corona: typing m switches to your own value');
  await page.selectOption(R + '.co-mpre', 'polished'); await page.waitForTimeout(150);

  // RMS display and an RMS duty.
  await page.selectOption(R + '.co-show', 'rms'); await page.waitForTimeout(150);
  check((await big()) === 'Corona starts at about 21.68 kV RMS', `corona: RMS display (${await big()})`);
  await page.selectOption(R + '.co-opk', 'rms'); await page.fill(R + '.co-op', '25'); await page.waitForTimeout(150);
  check((await page.textContent(R + '.co-pill')).includes('In corona'), `corona: 25 kV RMS is above onset (${await page.textContent(R + '.co-pill')})`);
  await page.selectOption(R + '.co-show', 'peak'); await page.selectOption(R + '.co-opk', 'peak'); await page.fill(R + '.co-op', '20'); await page.waitForTimeout(150);

  // Overhead line, bundled, three phase.
  await page.selectOption(R + '.co-geom', 'line'); await page.fill(R + '.co-r', '1'); await page.fill(R + '.co-D', '300'); await page.fill(R + '.co-m', '0.82'); await page.selectOption(R + '.co-ph', '3'); await page.waitForTimeout(200);
  check(await page.isVisible(R + '.co-lD') && await page.isHidden(R + '.co-lR'), 'corona: the line arrangement shows the spacing and hides the outer radius');
  check((await big()) === 'Corona starts at about 189.6 kV peak' && (await facts()).includes('Line to line'), `corona: overhead line to-neutral onset (${await big()})`);
  await page.selectOption(R + '.co-n', '4'); await page.fill(R + '.co-s', '40'); await page.waitForTimeout(200);
  { const t = await facts(); check(t.includes('Bundle equivalent radius') && t.includes('17.3') && (await big()) === 'Corona starts at about 379.1 kV peak', `corona: a quad bundle raises the onset (${await big()})`); }
  check(await page.isVisible(R + '.co-ls'), 'corona: the bundle spacing box appears for a bundle');

  // Concentric spheres use the sphere fit.
  await page.selectOption(R + '.co-geom', 'spheres'); await page.fill(R + '.co-r', '1'); await page.fill(R + '.co-R', '5'); await page.fill(R + '.co-m', '1'); await page.waitForTimeout(200);
  check((await facts()).includes("Peek's sphere fit") && (await big()) === 'Corona starts at about 33.51 kV peak', `corona: concentric spheres, 27.2(1+0.54) × 1 × 0.8 (${await big()})`);

  // Sphere above a plane: the image series.
  await page.selectOption(R + '.co-geom', 'sphere-plane'); await page.fill(R + '.co-d', '1'); await page.waitForTimeout(200);
  check((await facts()).includes('bispherical image series') && (await facts()).includes('1.3412'), 'corona: sphere-plane enhancement from the image series');
  const spl = await big();
  await page.fill(R + '.co-d', '0.3'); await page.waitForTimeout(200);
  check(parseFloat((await big()).replace(/[^0-9.]/g, '')) < parseFloat(spl.replace(/[^0-9.]/g, '')), 'corona: a nearer plane lowers the onset');
  check((await page.textContent(R + '.co-warn')).length > 20, 'corona: validity notes are listed');

  // Humidity, downloads and the error messages.
  await page.selectOption(R + '.co-geom', 'coax'); await page.fill(R + '.co-r', '0.1'); await page.fill(R + '.co-R', '15'); await page.waitForTimeout(200);
  await page.fill(R + '.co-rh', '80'); await page.waitForTimeout(200);
  check((await facts()).includes('Humidity correction'), 'corona: humidity correction shown when a relative humidity is given');
  await page.fill(R + '.co-rh', ''); await page.waitForTimeout(150);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.co-csv')]); const f = OUT + 'corona.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0] === 'radius_mm,E0_kV_per_cm,onset_peak_kV,onset_rms_kV' && rows.length > 40, 'corona: radius CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=docx]')]); check(d.suggestedFilename() === 'corona-onset.docx', 'corona: Word download'); }
  await page.fill(R + '.co-R', '0.05'); await page.waitForTimeout(150);
  check((await page.textContent(R + '.co-err')).includes('outer radius') && await page.isHidden(R + '.co-out'), 'corona: outer radius must be larger message');
  await page.fill(R + '.co-R', '15'); await page.fill(R + '.co-m', '3'); await page.waitForTimeout(150);
  check((await page.textContent(R + '.co-err')).includes('m must be'), 'corona: bad m message');
  await page.fill(R + '.co-m', '1'); await page.fill(R + '.co-r', '-1'); await page.waitForTimeout(150);
  check((await page.textContent(R + '.co-err')).includes('conductor radius'), 'corona: bad radius message');
};
