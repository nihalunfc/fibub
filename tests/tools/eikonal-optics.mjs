// #T1396 Ray optics paths
export const path = '/science/eikonal-optics/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/eikonal-optics/`); await page.waitForTimeout(1500);
  const t = async (s) => (await page.innerText(`.eo ${s}`)).replace(/\s+/g, ' ');
  const ex = async (label) => { await page.selectOption('.eo .eo-ex', { label }); await page.waitForTimeout(1500); };
  check((await t('.eo-facts')).includes('Rays traced 15') && (await t('.eo-status')).includes('All rays traced'), 'eikonal-optics: uniform glass traces 15 rays');
  check((await t('.eo-facts')).includes('Crossings of neighbouring rays 0'), 'eikonal-optics: no crossings in uniform glass');
  await ex('Maxwell fish-eye'); await page.check('.eo .eo-fermat'); await page.waitForTimeout(2500);
  check((await t('.eo-fres')).includes('3.142') && (await t('.eo-fres')).includes('same optical length'), 'eikonal-optics: fish-eye rays from A to the image all have optical length pi = 3.142');
  await page.uncheck('.eo .eo-fermat');
  await ex('Hot-road mirage'); await page.check('.eo .eo-fermat'); await page.waitForTimeout(3500);
  check((await t('.eo-fres')).includes('2 of them'), 'eikonal-optics: mirage has two true rays between the same points');
  await page.uncheck('.eo .eo-fermat');
  await ex('Broken: a glass ball makes a caustic');
  const n = await page.evaluate(() => window.__eo.cross.length);
  check(n > 5, 'eikonal-optics: glass ball rays cross (' + n + ' crossings)');
  await ex('Black-hole-like: n = 1/(1 − 1/r)');
  check((await t('.eo-status')).includes('stopped'), 'eikonal-optics: black-hole-like n swallows some rays');
  await ex('Luneburg lens'); await page.check('.eo .eo-wave'); await page.waitForTimeout(1500);
  check((await t('.eo-facts')).includes('Wavefront check'), 'eikonal-optics: wavefront check is shown');
  await page.fill('.eo .eo-n', 'q+1'); await page.waitForTimeout(700);
  check((await t('.eo-err')).includes('"q"') && !(await page.textContent('.eo')).includes('NaN'), 'eikonal-optics: unknown letter gives a friendly message, no NaN');
};
