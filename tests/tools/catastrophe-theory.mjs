// #T1374 Catastrophe theory
export const path = '/science/catastrophe-theory/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/catastrophe-theory/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.ct ${s}`)).trim();
  const ex = async (label, wait = 900) => { await page.selectOption('.ct .ct-ex', { label }); await page.waitForTimeout(wait); };
  // default cusp a = -2, b = 0.5: inside the cusp (4a^3 + 27b^2 = -25.25), three equilibria, two minima
  check((await txt('.ct-facts')).includes('Equilibria3') && (await txt('.ct-facts')).includes('25.25'), 'catastrophe-theory: cusp default has 3 equilibria and 4a^3+27b^2 = -25.25');
  check((await txt('.ct-verdict')).includes('stable states coexist'), 'catastrophe-theory: two minima reported');
  await page.screenshot({ path: OUT + 'ct-cusp.png' });
  // hysteresis demo: logs a jump near b = 2 within a few seconds
  await ex('Cusp hysteresis: sweep b and watch the jump', 5000);
  const log1 = await page.evaluate(() => window.__ct.log.join(' | '));
  check(/Jump at b = (2|1\.9|2\.0)/.test(log1), 'catastrophe-theory: hysteresis jump logged near b = 2 (' + log1 + ')');
  await page.click('.ct .ct-sweep'); // stop
  // noisy convention: jump near b = 0
  await ex('Convention: a noisy system jumps at b = 0, not at the fold', 5000);
  const log2 = await page.evaluate(() => window.__ct.log.join(' | '));
  check(/Jump at b = -?0/.test(log2) || /Jump at b = -?0\.0/.test(log2), 'catastrophe-theory: Maxwell jump at b = 0 (' + log2 + ')');
  await page.click('.ct .ct-sweep');
  // no jump for a > 0
  await ex('Not a catastrophe: cusp with a > 0 never jumps', 4500);
  check((await page.evaluate(() => window.__ct.log.length)) === 0, 'catastrophe-theory: a > 0 shows no jump');
  await page.click('.ct .ct-sweep');
  // flat cusp point
  await ex('Broken: at the cusp point the minimum is flat');
  check((await txt('.ct-verdict')).includes('V″ = 0'), 'catastrophe-theory: degenerate point flagged: ' + await txt('.ct-verdict'));
  // swallowtail pocket: default (a=-2.5, b=0, c=0.8) -> count
  await ex('Swallowtail (A4): a pocket with four equilibria');
  check((await txt('.ct-facts')).includes('Equilibria'), 'catastrophe-theory: swallowtail shows equilibria');
  await ex('Swallowtail with a > 0: the pocket is gone');
  const n = Number((await txt('.ct-facts')).match(/Equilibria(\d)/)?.[1]);
  check(n <= 2, 'catastrophe-theory: a > 0 swallowtail has at most 2 equilibria (' + n + ')');
  // butterfly: 5 equilibria at (-5, 0, 4, 0)
  await ex('Butterfly (A5): a pocket with five equilibria');
  await page.fill('.ct .ct-par input[data-i="2"]', '4'); await page.dispatchEvent('.ct .ct-par input[data-i="2"]', 'input'); await page.waitForTimeout(400);
  check((await txt('.ct-facts')).includes('Equilibria5'), 'catastrophe-theory: butterfly has 5 equilibria at (-5,0,4,0)');
  // Zeeman
  await ex('Zeeman’s catastrophe machine', 1500);
  check((await txt('.ct-facts')).includes('Resting angles2'), 'catastrophe-theory: Zeeman hand at (-1.5, 0.2) has two resting angles');
  await page.screenshot({ path: OUT + 'ct-zeeman.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ct .ct-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'catastrophe-theory: CSV download');
};
