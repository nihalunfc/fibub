// #T1320 Invariant mass
export const path = '/science/invariant-mass/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/invariant-mass/`, { timeout: 180000 }); await page.waitForSelector('.imc .im-out:not([hidden]) .im-facts div', { timeout: 90000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.imc ' + c), fits = async () => { await page.waitForTimeout(900); };
  { const f = await t('.im-facts'); check(/Mass/.test(f) && /3\.09\d/.test(await t('.im-big')) && /Local significance/.test(f), 'invariant-mass: J/psi example fits and shows mass, yield, significance (' + (await t('.im-big')).slice(0, 70) + ')'); }
  await page.selectOption('.imc .im-pre', '3'); await fits();
  { const b = await t('.im-big'); const m = /mass ([\d.]+)/.exec(b); check(m && Math.abs(Number(m[1]) - 91.19) < 0.4, 'invariant-mass: Z preset gives mass near 91.2 (' + b.slice(0, 60) + ')'); }
  await page.selectOption('.imc .im-pre', '2'); await fits();
  { const b = await t('.im-big'); check((b.match(/peak/g) || []).length === 3 && /9\.4\d/.test(b), 'invariant-mass: Upsilon preset fits three peaks (' + b.slice(0, 80) + ')'); }
  await page.fill('.imc .im-pt', '1000'); await fits();
  check((await t('.im-err')).includes('Fewer than 20') || (await t('.im-err')).length > 0, 'invariant-mass: absurd cut gives a friendly message');
  await page.fill('.imc .im-pt', '0');
  await page.selectOption('.imc .im-pre', '4'); await fits(); check(await page.isVisible('.imc .im-f1') && !(await page.isVisible('.imc .im-f2')), 'invariant-mass: whole-spectrum overview, no fit');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.imc .im-csv')]); const f = OUT + 'im.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('bin_low'), 'invariant-mass: CSV download'); }
  await page.fill('.imc .im-in', 'M\n3.09\n3.10\n3.11\n3.1\n3.095\n3.105\n'); await page.waitForTimeout(500);
  check((await t('.im-src')).includes('Your file: 6 events'), 'invariant-mass: pasted M column is read');
};
