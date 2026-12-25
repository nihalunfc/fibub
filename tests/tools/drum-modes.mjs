// #T1377 Drum modes
export const path = '/science/drum-modes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/drum-modes/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const lam = () => page.evaluate(() => window.__dm.eig?.values.slice(0, 3));
  const pick = async (label) => { await page.selectOption('.dm-ex', { label }); await page.waitForTimeout(2500); };
  // circle: j01^2 = 5.7832 and a double j11^2 = 14.682
  let v = await lam(); check(Math.abs(v[0] - 5.783186) < 0.02 && Math.abs(v[1] - 14.682) < 0.06 && Math.abs(v[1] - v[2]) < 0.05, 'drum-modes: circle lambda1 = 5.783 and a pair at 14.68 (' + v + ')');
  check((await txt('.dm-tb')).includes('5.78319'), 'drum-modes: table shows the exact Bessel value');
  // square
  await page.selectOption('.dm-shape', { label: 'Square' }); await page.waitForTimeout(2000); v = await lam();
  check(Math.abs(v[0] - 19.7392) < 0.05 && Math.abs(v[1] - 49.348) < 0.15, 'drum-modes: square pi^2 x 2 = 19.739 and 5 pi^2 = 49.35 (' + v + ')');
  // L-shape
  await pick('L-shape: the first eigenvalue is 9.6397'); v = await lam();
  check(Math.abs(v[0] - 9.6397) < 0.03 && (await txt('.dm-tabnote')).includes('Extrapolated'), 'drum-modes: L-shape lambda1 near 9.64 (' + v[0] + ')');
  // isospectral
  await pick('Isospectral drum A (you cannot hear the shape)'); const a = await page.evaluate(() => window.__dm.eig.values.join(','));
  await pick('Isospectral drum B'); const b = await page.evaluate(() => window.__dm.eig.values.join(','));
  const A = a.split(',').map(Number), B = b.split(',').map(Number);
  check(A.length > 8 && A.every((x, i) => Math.abs(x - B[i]) < 1e-6 * x), 'drum-modes: drums A and B have the same eigenvalues');
  // broken coarse circle: difference column shows an error above 1 percent
  await pick('Broken: a circle drawn as a staircase on a coarse grid');
  check((await txt('.dm-why')).includes('Broken') && /-?\d+(\.\d+)? %/.test(await txt('.dm-tb tr')), 'drum-modes: coarse circle case explained');
  const ratio = await page.evaluate(() => window.__dm.eig.values[0] / 5.783185962946784);
  check(Math.abs(ratio - 1) > 0.01, 'drum-modes: staircase circle at 14 cells per unit is visibly off (ratio ' + ratio + ')');
  // drawn shape in two pieces: doubled eigenvalues
  await pick('Broken: a drawn shape in two pieces gives pairs of equal eigenvalues'); v = await lam();
  check(Math.abs(v[0] - v[1]) < 1e-6 * v[0], 'drum-modes: two separate pieces give a double eigenvalue (' + v + ')');
  check(!(await txt('.dm')).includes('NaN'), 'drum-modes: no NaN on the page');
  // empty drawn shape: friendly message
  await page.click('.dm-pclear'); await page.waitForTimeout(800);
  check((await txt('.dm-status')).includes('too small or empty'), 'drum-modes: empty drawing gives a friendly message');
};
