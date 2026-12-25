// #T1318 Beam propagation
export const path = '/science/beam-propagation/';
export default async ({ page, check, BASE, OUT, readFileSync, writeFileSync }) => {
  await page.goto(`${BASE}/science/beam-propagation/`); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.bp ' + c), done = () => page.waitForFunction(() => document.querySelector('.bp .bp-status')?.textContent === 'Done.', null, { timeout: 90000 });
  await done();
  check((await t('.bp-facts')).includes('Power left') && (await t('.bp-facts')).includes('0.0486'), 'bp: Airy example runs; power left is the aperture area share (0.0487)');
  check(await page.isVisible('.bp .bp-ci') && await page.isVisible('.bp .bp-sec'), 'bp: intensity image and cross-section show');
  await page.selectOption('.bp .bp-ex', 'gauss'); await page.waitForFunction(() => document.querySelector('.bp .bp-note')?.textContent?.includes('Rayleigh'), null, { timeout: 20000 }); await done();
  check((await t('.bp-facts')).includes('1.414'), 'bp: Gaussian beam radius after one Rayleigh length is 1.414 mm');
  await page.click('.bp .bp-mgo'); await page.waitForFunction(() => document.querySelector('.bp .bp-mfacts')?.textContent?.includes('M²'), null, { timeout: 60000 });
  { const m = await t('.bp-mfacts'); const v = parseFloat(m.replace(/.*M² in x/s, '')); check(Math.abs(v - 1) < 0.02, `bp: M² of a Gaussian beam is 1 (got ${v})`); }
  await page.selectOption('.bp .bp-ex', 'comaa'); await page.waitForFunction(() => document.querySelector('.bp .bp-note')?.textContent?.includes('coma'), null, { timeout: 20000 }); await done();
  await page.click('.bp .bp-pgo'); await page.waitForFunction(() => !document.querySelector('.bp .bp-pup')?.hidden, null, { timeout: 60000 });
  { const s = await t('.bp-pfacts'); const v = parseFloat(s.replace(/.*Strehl ratio/s, '')); check(v > 0.1 && v < 0.5, `bp: Strehl ratio of 0.2 waves RMS coma is reported (${v})`); }
  await page.selectOption('.bp .bp-ex', 'airy'); await page.waitForFunction(() => document.querySelector('.bp .bp-note')?.textContent?.includes('Airy'), null, { timeout: 20000 }); await done();
  await page.click('.bp .bp-zgo'); await page.waitForFunction(() => !document.querySelector('.bp .bp-zc')?.hidden, null, { timeout: 60000 });
  check((await t('.bp-zcap')).includes('Brightest point'), 'bp: z-scan side view');
  await page.fill('.bp .bp-win', '-3'); await page.waitForTimeout(1200);
  check((await t('.bp-err')).includes('Window width'), 'bp: a negative window gives a friendly message');
  await page.fill('.bp .bp-win', '8');
  await page.selectOption('.bp .bp-add', 'circ'); await page.waitForTimeout(300); await page.fill('.bp .bp-row:last-child input >> nth=0', 'abc').catch(() => {}); await page.waitForTimeout(1200);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bp .bp-csv')]); const f = OUT + 'bp.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('x_mm,intensity_relative'), 'bp: CSV of the cross-section'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.bp .bp-png')]); check((await d.suggestedFilename()) === 'beam-intensity.png', 'bp: PNG download'); }
};
