// #T1772 Sorption isotherm
export const path = '/science/sorption-isotherm/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/sorption-isotherm/`); await page.waitForSelector('.si .si-out:not([hidden]) .si-tab tbody tr', { timeout: 120000 });
  const t = (c) => page.textContent('.si ' + c);
  check((await t('.si-big')).includes('294.2') , 'sorption-isotherm: default example gives BET area 294.2 m2/g (' + (await t('.si-big')) + ')');
  const tab = await t('.si-tab');
  check(tab.includes('0.005 to 0.35') && tab.includes('76.65') && (await t('.si-crit')).includes('passes'), 'sorption-isotherm: Rouquerol range 0.005 to 0.35, C = 76.65, all checks pass');
  check(tab.includes('BJH peak pore diameter') && tab.includes('5.67') && tab.includes('t-plot external area') && tab.includes('315'), 'sorption-isotherm: BJH peak 5.67 nm and t-plot external area 315 m2/g listed');
  check(await page.$eval('.si .si-fig', (c) => c.width > 0), 'sorption-isotherm: plot drawn');
  await page.click('.si .si-opts summary'); await page.check('.si .si-bman'); await page.waitForTimeout(900);
  check((await t('.si-big')).includes('296.2'), 'sorption-isotherm: manual BET range 0.05 to 0.30 gives 296.2 m2/g');
  await page.fill('.si .si-data', '0.1 5\n0.2 6'); await page.waitForTimeout(900);
  check((await t('.si-err')).includes('at least 5'), 'sorption-isotherm: too few points gives a friendly message');
  await page.click('.si .si-ex'); await page.waitForTimeout(900);
  await page.click('.si .si-mode[data-mode="liq"]'); await page.waitForTimeout(1200);
  check((await t('.si-big')).includes('Best fit') && (await t('.si-tab')).includes('Sips') && (await t('.si-tab')).includes('Langmuir'), 'sorption-isotherm: liquid-phase mode ranks the models (' + (await t('.si-big')) + ')');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.si .si-csv')]); const f = OUT + 'si.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('Langmuir'), 'sorption-isotherm: CSV download'); }
};
