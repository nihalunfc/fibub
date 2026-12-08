// #T1608 Lattice packings
export const path = '/science/lattice-packings/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/lattice-packings/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.lp ${s}`)).trim();
  const ex = async (label) => { await page.selectOption('.lp .lp-ex', { label }); await page.waitForTimeout(500); };
  const D = (f, k = 'Packing density') => Number(f[k].split(' ')[0]);
  const F = () => page.evaluate(() => Object.fromEntries(window.__lp.facts.map((f) => [f.k, f.v + ' ' + (f.s ?? '')])));
  // square lattice
  let f = await F(); check(f['Packing density'].startsWith('0.7854'), 'lattice-packings: square density pi/4 = 0.7854 (' + f['Packing density'] + ')');
  check(await page.evaluate(() => window.__lp.PL.info.kissing === 4), 'lattice-packings: square kissing number 4');
  await ex('Hexagonal packing of circles'); f = await F(); check(f['Packing density'].startsWith('0.9069'), 'lattice-packings: hexagonal density 0.9069 (' + f['Packing density'] + ')');
  check(await page.evaluate(() => window.__lp.PL.info.kissing === 6 && window.__lp.PL.cell.length === 6), 'lattice-packings: hexagonal kissing number 6 and a hexagonal Voronoi cell');
  // typed: a skewed rectangle
  await ex('A lattice from your own two vectors'); const ins = page.locator('.lp .lp-vi'); await ins.nth(0).fill('2'); await ins.nth(1).fill('0'); await ins.nth(2).fill('0'); await ins.nth(3).fill('1'); await page.waitForTimeout(400);
  f = await F(); check(f['Packing density'].startsWith('0.3927') && f['Cell area'].startsWith('2'), 'lattice-packings: 2 x 1 rectangle: circles of radius 0.5 fill pi/8 = 0.3927 (' + f['Packing density'] + ')');
  await ins.nth(0).fill('1'); await ins.nth(1).fill('abc'); await page.waitForTimeout(400); check((await txt('.lp-verdict')).includes('Type four numbers'), 'lattice-packings: friendly message for a bad number');
  // tap
  await ins.nth(1).fill('0'); await ins.nth(2).fill('0'); await ins.nth(3).fill('1'); await page.waitForTimeout(300); await page.locator('.lp .lp-cv').scrollIntoViewIfNeeded(); const bb = await page.locator('.lp .lp-cv').boundingBox(); await page.mouse.click(bb.x + bb.width / 2 + 20, bb.y + bb.height / 2 - 20); await page.waitForTimeout(150); check((await txt('.lp-hover')).includes('Nearest lattice point'), 'lattice-packings: tap reads a lattice point: ' + await txt('.lp-hover'));
  // broken
  await ex('Broken: a basis that is not reduced'); f = await F(); check((await txt('.lp-verdict')).includes('not reduced') && f['Packing density'].startsWith('0.7854'), 'lattice-packings: unreduced basis, same density 0.7854: ' + await txt('.lp-verdict'));
  check(await page.evaluate(() => window.__lp.PL.info.kissing === 4), 'lattice-packings: unreduced basis still has kissing number 4');
  await ex('Broken: two vectors that point the same way'); check((await txt('.lp-verdict')).includes('same line'), 'lattice-packings: parallel vectors flagged: ' + await txt('.lp-verdict'));
  // random
  await ex('Random packing of circles'); f = await F(); const d = Number(f['Density reached'].split(' ')[0]); check(d > 0.45 && d < 0.5672, 'lattice-packings: random packing density ' + d + ' is below the 0.5472 limit (plus edge luck)');
  check(await page.evaluate(() => window.__lp.RND.pts.length > 100), 'lattice-packings: random packing placed circles');
  // cubes
  await ex('Simple cubic spheres'); f = await F(); check(f['Packing density'].startsWith('0.5236') && f['Touching neighbours'].startsWith('6'), 'lattice-packings: SC 0.5236 and 6 neighbours');
  await ex('Body-centred cubic (BCC)'); f = await F(); check(Math.abs(D(f) - 0.680175) < 1e-4 && f['Touching neighbours'].startsWith('8') && f['Spheres per cell'].startsWith('2'), 'lattice-packings: BCC 0.6802, 8 neighbours, 2 per cell');
  await ex('Face-centred cubic (FCC)'); f = await F(); check(Math.abs(D(f) - 0.740480) < 1e-4 && f['Touching neighbours'].startsWith('12') && f['Spheres per cell'].startsWith('4'), 'lattice-packings: FCC 0.7405, 12 neighbours, 4 per cell');
  check(await page.evaluate(() => window.__lp.SP.length === 14), 'lattice-packings: FCC cube shows 8 corners and 6 faces');
  const cb = await page.locator('.lp .lp-cv').boundingBox(); await page.locator('.lp .lp-cv').scrollIntoViewIfNeeded(); const b2 = await page.locator('.lp .lp-cv').boundingBox(); await page.mouse.move(b2.x + b2.width / 2, b2.y + b2.height / 2); await page.mouse.down(); await page.mouse.move(b2.x + b2.width / 2 + 60, b2.y + b2.height / 2 + 20, { steps: 4 }); await page.mouse.up(); void cb;
  // typed 3D
  await ex('A lattice from three vectors'); f = await F(); check(Math.abs(D(f) - 0.740480) < 1e-4 && f['Touching neighbours'].startsWith('12') && f['Packing density'].includes('face-centred'), 'lattice-packings: FCC from its primitive basis: ' + f['Packing density']);
  await page.locator('.lp .lp-vi').nth(0).fill('1'); await page.locator('.lp .lp-vi').nth(1).fill('1'); await page.locator('.lp .lp-vi').nth(2).fill('0'); await page.locator('.lp .lp-vi').nth(3).fill('2'); await page.locator('.lp .lp-vi').nth(4).fill('2'); await page.locator('.lp .lp-vi').nth(5).fill('0'); await page.waitForTimeout(400); check((await txt('.lp-verdict')).includes('one plane'), 'lattice-packings: dependent 3D vectors flagged: ' + await txt('.lp-verdict'));
  // layers
  await ex('Layers: HCP (ABAB…)'); f = await F(); check(Math.abs(D(f) - 0.740480) < 1e-4 && f['Stacking'].includes('HCP'), 'lattice-packings: ABABAB is HCP with density 0.7405');
  await ex('Layers: FCC (ABCABC…)'); f = await F(); check(Math.abs(D(f) - 0.740480) < 1e-4 && f['Stacking'].includes('FCC') && f['Hägg code of inner layers'].startsWith('cccc'), 'lattice-packings: ABCABC is FCC, Hagg code cccc');
  await ex('Layers: DHCP (ABAC…)'); f = await F(); check(f['Stacking'].includes('DHCP') && Math.abs(D(f) - 0.74048) < 1e-4, 'lattice-packings: ABACABAC is DHCP');
  await page.locator('.lp .lp-lay').nth(2).click(); await page.waitForTimeout(300); check(await page.evaluate(() => window.__lp.seq) === 'ABBCABAC', 'lattice-packings: tapping layer 3 changes A to B (' + await page.evaluate(() => window.__lp.seq) + ')');
  check((await txt('.lp-verdict')).includes('directly on top'), 'lattice-packings: two equal layers in a row flagged');
  await ex('Broken: layers stacked straight on top'); f = await F(); check(f['Packing density'].startsWith('0.6046') && f['Touching neighbours (middle layer)'].startsWith('8'), 'lattice-packings: AAAAAA has density 0.6046 and 8 neighbours: ' + f['Packing density']);
  // typed basis in 4 and 5 dimensions (#173) and the next shell (#171); phone width
  await page.setViewportSize({ width: 375, height: 800 });
  await ex('A lattice from four vectors (D4)'); f = await F(); check(await page.locator('.lp .lp-vi').count() === 16 && f['Touching neighbours (kissing number)'].startsWith('24'), 'lattice-packings: D4 from four typed vectors has 24 neighbours: ' + f['Touching neighbours (kissing number)']);
  check(Math.abs(D(f) - Math.PI ** 2 / 16) < 1e-4, 'lattice-packings: D4 density pi^2/16 = 0.6169 (' + f['Packing density'] + ')');
  await ex('A lattice from five vectors (D4 and a unit line)'); f = await F(); check(await page.locator('.lp .lp-vi').count() === 25 && f['Touching neighbours (kissing number)'].startsWith('2 ') && f['Next shell up'].startsWith('24 vectors'), 'lattice-packings: D4 + unit line: 2 touching, then 24 in the next shell: ' + f['Touching neighbours (kissing number)'] + ' / ' + f['Next shell up']);
  check(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1), 'lattice-packings: five-vector page does not scroll sideways at 375 px');
  check(await page.evaluate(() => [...document.querySelectorAll('.lp .lp-vi')].every((i) => i.getBoundingClientRect().right <= window.innerWidth)), 'lattice-packings: every one of the 25 boxes is on screen at 375 px');
  await page.locator('.lp .lp-vi').nth(24).fill('0'); await page.waitForTimeout(400); check((await txt('.lp-verdict')).includes('dependent'), 'lattice-packings: a zero row in the five-vector lattice is flagged: ' + await txt('.lp-verdict'));
  await page.setViewportSize({ width: 1280, height: 800 });
  // high dimensions
  await ex('Packings in higher dimensions (E8, Leech)'); check(await page.locator('.lp .lp-table tbody tr').count() === 9, 'lattice-packings: 9 rows of dimensions');
  const tb = await txt('.lp-table'); check(tb.includes('240') && tb.includes('196,560') && tb.includes('0.2537') && tb.includes('0.001930'), 'lattice-packings: E8 240, Leech 196,560, densities 0.2537 and 0.001930');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.lp .lp-png')]); check(dl.suggestedFilename().endsWith('.png'), 'lattice-packings: PNG download');
  await page.setViewportSize({ width: 375, height: 800 }); // leave the page as the runner found it, so its own phone-width check is read at 375 px
};
