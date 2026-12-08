// #T2021 Nuclear burning
export const path = '/science/nuclear-burning/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nuclear-burning/`); await page.waitForTimeout(800);
  const t = (c) => page.textContent('.nbn ' + c);
  check((await t('.nb-gbig')).includes('Gamow peak at 5.89') && (await t('.nb-gtable')).includes('REACLIB fit'), 'nuclear-burning: p+p at 15 MK has its Gamow peak at 5.89 keV and shows the REACLIB comparison');
  check(await page.isVisible('.nbn .nb-gf') && (await t('.nb-ebig')).includes('Total energy generation 1') , 'nuclear-burning: the Sun-centre energy generation shows at load (about 16 erg/g/s)');
  check((await t('.nb-etable')).includes('equilibrium 12C/13C') && (await t('.nb-etable')).includes('CN equals pp at'), 'nuclear-burning: CN equilibrium and crossover rows');
  await page.selectOption('.nbn .nb-pre', 'n14p'); await page.waitForTimeout(300);
  check((await t('.nb-gtable')).includes('ν from the numerical rate') && (await t('.nb-gbig')).includes('rate N_A'), 'nuclear-burning: 14N(p,g) preset gives a rate');
  await page.selectOption('.nbn .nb-rx', 'o15b'); await page.waitForTimeout(300);
  check((await t('.nb-rtable')).includes('Mean life / half-life'), 'nuclear-burning: a decay shows its half-life');
  await page.selectOption('.nbn .nb-ep', 'he'); await page.waitForTimeout(400);
  check((await t('.nb-ebig')).includes('triple alpha') && (await t('.nb-etable')).includes('Triple alpha'), 'nuclear-burning: helium core preset shows triple alpha');
  await page.fill('.nbn .nb-X', '0.9'); await page.waitForTimeout(300);
  check((await t('.nb-eerr')).includes('add up to at most 1'), 'nuclear-burning: fractions above 1 give a friendly message');
  await page.fill('.nbn .nb-z1', '99'); await page.waitForTimeout(200);
  check((await t('.nb-gerr')).includes('charges from 1 to 40'), 'nuclear-burning: bad charge gives a friendly message');
  await page.selectOption('.nbn .nb-ep', 'sun'); await page.waitForTimeout(300);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nbn .nb-csv')]); const f = OUT + 'nb.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 91 && r[0] === 'T_MK,eps_pp,eps_CN,eps_3alpha', 'nuclear-burning: CSV download'); }
};
