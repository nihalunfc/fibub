// #T1771 Rheology analyser
export const path = '/science/rheology-analyser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/rheology-analyser/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.rh ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  check((await t('.rh-fverdict')).startsWith('Best by AICc: Carreau-Yasuda (η∞ = 0)') && (await t('.rh-ftab')).includes('12.03') && (await page.locator('.rh .rh-ftab tbody tr').count()) === 7, 'rheology: example flow curve, Carreau-Yasuda best, 7 models ranked, η0 = 12.03');
  await page.check('.rh .rh-inf'); await wait(); check((await t('.rh-ftab')).includes('Cross') && (await page.locator('.rh .rh-ftab tbody tr').count()) === 7, 'rheology: η∞ switch refits Cross and Carreau-Yasuda');
  await page.uncheck('.rh .rh-inf'); await page.fill('.rh .rh-fin', '0\t5\n1\t4\n2\t3\n3\t3'); await wait(); check((await t('.rh-ferr')).includes('must be above 0'), 'rheology: a zero shear rate is explained');
  await page.fill('.rh .rh-fin', 'hello'); await wait(); check((await t('.rh-ferr')).includes('could not find rows of numbers'), 'rheology: text without numbers gives a friendly message');
  await page.click('.rh .rh-fex'); await wait();
  await page.click('.rh .rh-mode button[data-m=osc]'); await wait(600);
  { const f = await t('.rh-ofacts'); check(f.includes('2.026 rad/s') && f.includes('8165'), "rheology: crossover 2.026 rad/s and Maxwell G = 8165 Pa"); }
  await page.selectOption('.rh .rh-ou', 'hz'); await wait(); check((await t('.rh-ofacts')).includes('12.73 rad/s') || (await t('.rh-ofacts')).includes('12.7'), 'rheology: choosing Hz rescales the crossover');
  await page.click('.rh .rh-mode button[data-m=tts]'); await wait(600);
  { const f = await t('.rh-tfacts'); check(f.includes('8.007') && f.includes('285.3'), 'rheology: WLF C1 = 8.007 and Arrhenius 285.3 kJ/mol'); }
  check((await page.locator('.rh .rh-ttab tbody tr').count()) === 5, 'rheology: five shift factors');
  await page.click('.rh .rh-mode button[data-m=creep]'); await wait(600);
  check((await t('.rh-cverdict')).startsWith('Best by AICc: Burgers'), 'rheology: Burgers is the best creep model');
  await page.fill('.rh .rh-cstress', '0'); await wait(); check((await t('.rh-cerr')).includes('applied stress'), 'rheology: missing stress is explained');
  await page.fill('.rh .rh-cstress', '10'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rh .rh-ccsv')]); const f = OUT + 'rh.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 9 && r[0].includes('akaike_weight'), 'rheology: creep results CSV has 8 parameter rows'); }
};
