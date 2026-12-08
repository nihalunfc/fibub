// #T1775 Molecule sketcher
export const path = '/science/molecule-sketcher/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/molecule-sketcher/`); await page.waitForSelector('.ms .ms-formula', { timeout: 120000 }); await page.waitForTimeout(500);
  const t = (c) => page.textContent('.ms ' + c);
  check((await t('.ms-formula')).includes('C') && (await t('.ms-formula')).replace(/\s/g, '').includes('C₉H₈O₄'), 'molecule-sketcher: the aspirin example shows C9H8O4');
  check((await t('.ms-facts')).includes('180.159') && (await t('.ms-facts')).includes('180.0423'), 'molecule-sketcher: molecular weight 180.159 and exact mass 180.0423');
  check((await page.inputValue('.ms .ms-smiles')) === 'CC(=O)Oc1ccccc1C(=O)O', 'molecule-sketcher: SMILES written back as CC(=O)Oc1ccccc1C(=O)O');
  check((await page.inputValue('.ms .ms-mol')).includes('V2000') && (await page.inputValue('.ms .ms-mol')).includes('M  END'), 'molecule-sketcher: MOL V2000 text is written');
  const box = await page.$eval('.ms .ms-canvas', (c) => { const r = c.getBoundingClientRect(); return { x: r.left + window.scrollX, y: r.top + window.scrollY, w: r.width, h: r.height }; });
  await page.evaluate((y) => window.scrollTo(0, y - 80), box.y);
  const cx = async () => { await page.evaluate(() => document.querySelector('.ms .ms-canvas').scrollIntoView({ block: 'center' })); await page.waitForTimeout(80); const r = await page.$eval('.ms .ms-canvas', (c) => { const b = c.getBoundingClientRect(); return { x: b.left, y: b.top, w: b.width, h: b.height }; }); return r; };
  // clear, then place a benzene ring by tapping the paper
  await page.click('.ms .ms-clear'); await page.click('.ms [data-tool="ring:benzene"]');
  let r = await cx(); await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2); await page.waitForTimeout(150);
  check((await t('.ms-formula')).replace(/\s/g, '') === 'C₆H₆' && (await page.inputValue('.ms .ms-smiles')) === 'c1ccccc1', 'molecule-sketcher: a benzene ring tapped onto the paper gives C6H6 and c1ccccc1');
  // chain: single-bond tool on empty paper makes ethane, on its atom makes propane, then change an end atom to O
  await page.click('.ms .ms-clear'); await page.click('.ms [data-tool="bond1"]');
  r = await cx(); await page.mouse.click(r.x + r.w / 2, r.y + r.h / 2); await page.waitForTimeout(150);
  check((await page.inputValue('.ms .ms-smiles')) === 'CC', 'molecule-sketcher: one tap with the single-bond tool draws ethane (CC)');
  const pos = (i) => page.evaluate((i) => { const s = window.__ms; const a = s.mol.atoms[i]; return [a.x * s.view.s + s.view.ox, a.y * s.view.s + s.view.oy]; }, i);
  let p1 = await pos(1); r = await cx(); await page.mouse.click(r.x + p1[0], r.y + p1[1]); await page.waitForTimeout(150);
  check((await page.inputValue('.ms .ms-smiles')) === 'CCC' && (await t('.ms-facts')).includes('44.097'), 'molecule-sketcher: tapping the end atom adds a third carbon (propane, 44.097)');
  await page.click('.ms [data-tool="atom:O"]'); r = await cx(); p1 = await pos(2); await page.mouse.click(r.x + p1[0], r.y + p1[1]); await page.waitForTimeout(150);
  check((await page.inputValue('.ms .ms-smiles')) === 'CCO', 'molecule-sketcher: the O tool turns the end atom into OH (CCO)');
  await page.click('.ms .ms-undo'); await page.waitForTimeout(100);
  check((await page.inputValue('.ms .ms-smiles')) === 'CCC', 'molecule-sketcher: undo takes the O back to carbon');
  await page.click('.ms .ms-redo'); await page.waitForTimeout(100);
  check((await page.inputValue('.ms .ms-smiles')) === 'CCO', 'molecule-sketcher: redo brings it back');
  // drag with the double-bond tool from the middle atom makes a C=C branch
  await page.click('.ms [data-tool="bond2"]'); r = await cx(); p1 = await pos(0); const q1 = await pos(1); const L = Math.hypot(p1[0] - q1[0], p1[1] - q1[1]);
  await page.mouse.move(r.x + p1[0], r.y + p1[1]); await page.mouse.down(); await page.mouse.move(r.x + p1[0] + ((p1[0] - q1[0]) / L) * 60, r.y + p1[1] + ((p1[1] - q1[1]) / L) * 60, { steps: 5 }); await page.mouse.up(); await page.waitForTimeout(150);
  check((await page.evaluate(() => window.__ms.mol.atoms.length)) === 4 && (await page.inputValue('.ms .ms-smiles')).includes('='), 'molecule-sketcher: dragging with the double-bond tool adds a double bond to a new atom (' + await page.inputValue('.ms .ms-smiles') + ')');
  // import: bad SMILES gives a friendly message, a stereo SMILES round-trips with wedges
  await page.fill('.ms .ms-in', 'C(C'); await page.click('.ms .ms-draw');
  check((await t('.ms-err')).length > 5 && !(await t('.ms-err')).includes('NaN'), 'molecule-sketcher: a bad SMILES gives a friendly message');
  await page.fill('.ms .ms-in', 'C[C@H](N)C(=O)O'); await page.click('.ms .ms-draw'); await page.waitForTimeout(200);
  check((await page.inputValue('.ms .ms-smiles')) === 'C[C@H](N)C(=O)O' && (await t('.ms-facts')).includes('89.094'), 'molecule-sketcher: L-alanine imports, keeps its stereo centre and has weight 89.094');
  await page.click('.ms .ms-clean'); await page.waitForTimeout(150);
  check((await page.inputValue('.ms .ms-smiles')) === 'C[C@H](N)C(=O)O', 'molecule-sketcher: clean-up keeps the stereochemistry');
  // MOL text import
  const mol = await page.inputValue('.ms .ms-mol');
  await page.fill('.ms .ms-in', mol.replace('C[C@H]', '')); await page.click('.ms .ms-draw'); await page.waitForTimeout(200);
  check((await page.inputValue('.ms .ms-smiles')) === 'C[C@H](N)C(=O)O', 'molecule-sketcher: the MOL file it wrote reads back to the same SMILES');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ms .ms-dlmol')]); const f = OUT + 'ms.mol'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('V2000'), 'molecule-sketcher: .mol download'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ms .ms-dlsvg')]); const f = OUT + 'ms.svg'; await d.saveAs(f); check(readFileSync(f, 'utf8').includes('<svg'), 'molecule-sketcher: SVG download'); }
};
