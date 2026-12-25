// #T1372 Minimal surfaces
export const path = '/science/minimal-surfaces/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/minimal-surfaces/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.ms ${s}`)).trim();
  const ex = async (label, wait = 900) => { await page.selectOption('.ms .ms-ex', { label }); await page.waitForTimeout(wait); };
  // default: catenoid-helicoid morph at 90 degrees: mean curvature is 0 and the verdict says minimal
  check((await txt('.ms-verdict')).includes('minimal surface'), 'minimal-surfaces: default morph is reported as a minimal surface');
  const nPoly = await page.evaluate(() => window.__ms.surf.polys.length);
  check(nPoly > 3000, 'minimal-surfaces: mesh drawn (' + nPoly + ' faces)');
  const hmax = await page.evaluate(() => Math.max(...Array.from(window.__ms.surf.H).filter(Number.isFinite)));
  check(hmax < 1e-4, 'minimal-surfaces: largest mean curvature on the morph is ~0 (' + hmax + ')');
  await page.screenshot({ path: OUT + 'ms-morph.png', fullPage: false });
  // slider to helicoid: area stays the same
  const area = async () => (await page.textContent('.ms .ms-facts')).match(/Area of the sheet([0-9.]+)/)?.[1];
  const a1 = await area();
  await page.fill('.ms .ms-par input', '0'); await page.dispatchEvent('.ms .ms-par input', 'input'); await page.waitForTimeout(500);
  check((await area()) !== undefined && Math.abs(Number(await area()) - Number(a1)) < 1e-3 * Number(a1), 'minimal-surfaces: helicoid has the same area as the catenoid (' + a1 + ' vs ' + await area() + ')');
  // Scherk tower from Weierstrass data
  await ex('Scherk’s tower (the singly periodic one)', 1500);
  check((await page.inputValue('.ms .ms-f')) === '4/(1-z^4)', 'minimal-surfaces: Weierstrass data shown');
  check((await txt('.ms-verdict')).includes('minimal'), 'minimal-surfaces: tower verdict: ' + await txt('.ms-verdict'));
  // typed data with an error gives a friendly message
  await ex('Your own data f(z), g(z)', 1200);
  await page.fill('.ms .ms-f', 'foo+1'); await page.waitForTimeout(700);
  check((await txt('.ms-err')).includes('"foo"') && !(await page.textContent('.ms')).includes('NaN'), 'minimal-surfaces: unknown letter gives friendly message, no NaN');
  await page.fill('.ms .ms-f', 'z'); await page.fill('.ms .ms-g', 'z'); await page.waitForTimeout(900);
  check((await page.evaluate(() => window.__ms.surf?.polys.length ?? 0)) > 100, 'minimal-surfaces: typed f = z, g = z is drawn');
  // Soap film relaxes to the catenoid
  await ex('Soap film between two rings', 6000);
  const hz = await page.evaluate(() => window.__ms.iters);
  check(hz >= 100, 'minimal-surfaces: film relaxed ' + hz + ' steps');
  const areaF = Number((await page.textContent('.ms .ms-facts')).match(/Area of the film([0-9.]+)/)?.[1]);
  check(Math.abs(areaF - 5.9918) < 0.03, 'minimal-surfaces: film area near the exact catenoid 5.9918 (' + areaF + ')');
  await page.screenshot({ path: OUT + 'ms-film.png', fullPage: false });
  // Broken: rings too far apart
  await ex('Broken: rings too far apart (no catenoid)', 7000);
  check((await txt('.ms-verdict')).includes('pinched'), 'minimal-surfaces: far rings flagged as pinched: ' + await txt('.ms-verdict'));
  check((await txt('.ms-why')).includes('What goes wrong'), 'minimal-surfaces: broken example explains why');
  // Sphere is not minimal
  await ex('Not minimal: a sphere (H = 1/R)', 800);
  check((await txt('.ms-verdict')).includes('Not minimal'), 'minimal-surfaces: sphere is not minimal');
  // Downloads
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ms .ms-obj')]);
  check(dl.suggestedFilename().endsWith('.obj'), 'minimal-surfaces: OBJ download');
};
