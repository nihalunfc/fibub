// #T1373 Aperiodic tilings
export const path = '/science/aperiodic-tilings/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/aperiodic-tilings/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.at ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.at .at-ex', { label }); await page.waitForTimeout(1200); };
  // default Penrose pentagrid: valid, ratio near the golden ratio
  check((await txt('.at-facts')).includes('all add to 360'), 'aperiodic-tilings: pentagrid corners all add to 360 degrees');
  const n = await page.evaluate(() => window.__at.D.polys.length);
  check(n > 200, 'aperiodic-tilings: tiles drawn (' + n + ')');
  const ratio = Number((await txt('.at-facts')).match(/Thick : thin([0-9.]+)/)?.[1]);
  check(ratio > 1.4 && ratio < 1.85, 'aperiodic-tilings: thick : thin near the golden ratio (' + ratio + ')');
  // inflation: 5 steps = 890 triangles, ratio 550/340
  await ex('Penrose tiling by inflation');
  check((await txt('.at-facts')).includes('890'), 'aperiodic-tilings: 5 inflations give 890 triangles');
  check((await txt('.at-facts')).includes('1.618') || (await txt('.at-facts')).includes('1.617'), 'aperiodic-tilings: inflation ratio near 1.618');
  // Ammann-Beenker
  await ex('Ammann–Beenker tiling (squares and rhombi)');
  const abr = Number((await txt('.at-facts')).match(/Rhombi : squares([0-9.]+)/)?.[1]);
  check(abr > 1.25 && abr < 1.6, 'aperiodic-tilings: rhombi : squares near sqrt 2 (' + abr + ')');
  // hat
  await ex('The hat monotile (2023)');
  check((await txt('.at-facts')).includes('13') && (await txt('.at-facts')).includes('13.8564'), 'aperiodic-tilings: hat has 13 sides and area 13.8564');
  const hats = await page.evaluate(() => window.__at.D.polys.length);
  check(hats > 30, 'aperiodic-tilings: hat patch of ' + hats);
  // broken
  await ex('Broken: all offsets 0 (lines meet in one point)');
  check((await txt('.at-verdict')).includes('singular') || (await txt('.at-facts')).includes('do not add'), 'aperiodic-tilings: zero offsets flagged: ' + await txt('.at-verdict'));
  await ex('Broken: hats without reflections');
  await page.fill('.at .at-par input', '6'); await page.dispatchEvent('.at .at-par input', 'input'); await page.waitForTimeout(800);
  check((await txt('.at-verdict')).includes('No cover'), 'aperiodic-tilings: no cover without reflections: ' + await txt('.at-verdict'));
  await ex('Not quasi-periodic: a rational approximant is periodic');
  check((await txt('.at-verdict')).includes('repeats'), 'aperiodic-tilings: rational approximant flagged periodic');
  await ex('Fibonacci chain (1D quasicrystal)');
  check((await txt('.at-verdict')).includes('Never repeats'), 'aperiodic-tilings: golden chain never repeats');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.at .at-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'aperiodic-tilings: PNG download');
};
