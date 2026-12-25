// #T1609 Wallpaper patterns
export const path = '/science/wallpaper-symmetry/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/wallpaper-symmetry/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.ws ${s}`)).trim();
  const pick = async (v) => { await page.selectOption('.ws .ws-ex', v); await page.waitForTimeout(400); };
  const F = () => page.evaluate(() => Object.fromEntries(window.__ws.facts.map((f) => [f.k, f.v + ' | ' + (f.s ?? '')])));
  let f = await F(); check(f['Group'].startsWith('p1') && f['Maps per cell'].startsWith('1'), 'wallpaper-symmetry: p1 has 1 map per cell');
  const pixels = () => page.evaluate(() => { const c = document.querySelector('.ws .ws-pat'), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200) n++; return n; });
  const p1 = await pixels(); check(p1 > 500, 'wallpaper-symmetry: p1 pattern drawn (' + p1 + ' inked pixels)');
  const sizes = { p2: 2, pm: 2, pg: 2, cm: 4, pmm: 4, pmg: 4, pgg: 4, cmm: 8, p4: 4, p4m: 8, p4g: 8, p3: 3, p3m1: 6, p31m: 6, p6: 6, p6m: 12, f2mm: 4, f11g: 2 };
  for (const [id, n] of Object.entries(sizes)) { await pick(id); f = await F(); check(f['Maps per cell'].startsWith(String(n)) && f['Orbifold check'].startsWith('2'), `wallpaper-symmetry: ${id} has ${n} maps per cell and orbifold cost 2 (${f['Maps per cell']})`); }
  await pick('p6m'); f = await F(); check(f['Turn centres per cell'].includes('1 × 6-fold') && f['Group'].includes('*632'), 'wallpaper-symmetry: p6m has one 6-fold centre per cell: ' + f['Turn centres per cell']);
  await pick('p4g'); f = await F(); check(f['Turn centres per cell'].includes('2 × 4-fold') && f['Mirror lines'].startsWith('yes') && f['Mirror lines'].includes('glide'), 'wallpaper-symmetry: p4g: ' + f['Turn centres per cell'] + ' ' + f['Mirror lines']);
  await pick('pgg'); f = await F(); check(f['Mirror lines'].startsWith('no'), 'wallpaper-symmetry: pgg has no mirror lines');
  check(await pixels() > 500, 'wallpaper-symmetry: pgg pattern drawn');
  // drawing
  await pick('p4m'); const before = await pixels(); const n0 = await page.evaluate(() => window.__ws.strokes.length);
  await page.locator('.ws .ws-draw').scrollIntoViewIfNeeded(); const bb = await page.locator('.ws .ws-draw').boundingBox();
  await page.mouse.move(bb.x + bb.width * 0.55, bb.y + bb.height * 0.45); await page.mouse.down(); await page.mouse.move(bb.x + bb.width * 0.7, bb.y + bb.height * 0.6, { steps: 8 }); await page.mouse.move(bb.x + bb.width * 0.6, bb.y + bb.height * 0.7, { steps: 8 }); await page.mouse.up(); await page.waitForTimeout(300);
  check(await page.evaluate(() => window.__ws.strokes.length) === n0 + 1, 'wallpaper-symmetry: drawing adds a stroke');
  check(await pixels() > before, 'wallpaper-symmetry: the new stroke shows up in the repeating pattern');
  await page.click('.ws .ws-undo'); check(await page.evaluate(() => window.__ws.strokes.length) === n0, 'wallpaper-symmetry: undo'); await page.click('.ws .ws-clear'); check(await page.evaluate(() => window.__ws.strokes.length) === 0, 'wallpaper-symmetry: clear'); await page.click('.ws .ws-reset');
  // tapping a mark: p2 has a half-turn centre at the origin
  await pick('p2'); await page.locator('.ws .ws-pat').scrollIntoViewIfNeeded(); const [cx, cy] = await page.evaluate(() => window.__ws.clientOf(1.28, 1.04)); await page.mouse.click(cx, cy); await page.waitForTimeout(150); check((await txt('.ws-hover')).includes('2-fold'), 'wallpaper-symmetry: tap reads a 2-fold centre: ' + await txt('.ws-hover'));
  // frieze
  await pick('f2mg'); f = await F(); check(f['Group'].includes('Frieze p2mg') && f['Group'].includes('2*∞'), 'wallpaper-symmetry: frieze p2mg named 2*∞');
  // broken: 5-fold
  await pick('b-five'); f = await F(); check(f['2 cos(turn)'].startsWith('0.618'), 'wallpaper-symmetry: 5-fold gives 2cos72 = 0.618: ' + f['2 cos(turn)']); check((await txt('.ws-verdict')).includes('cannot belong'), 'wallpaper-symmetry: 5-fold flagged: ' + await txt('.ws-verdict'));
  check(f['Dots that land on the lattice'].startsWith('1 of'), 'wallpaper-symmetry: for 5-fold only the centre lands on the lattice: ' + f['Dots that land on the lattice']);
  await page.locator('.ws .ws-par input[type=range]').fill('4'); await page.waitForTimeout(300); f = await F(); check((await txt('.ws-verdict')).includes('allowed') && f['Dots that land on the lattice'].split(' ')[0] === f['Dots that land on the lattice'].split(' ')[2], 'wallpaper-symmetry: 4-fold works on the square lattice: ' + await txt('.ws-verdict'));
  await page.locator('.ws .ws-par input[type=range]').fill('6'); await page.waitForTimeout(300); check((await txt('.ws-verdict')).includes('not for this one'), 'wallpaper-symmetry: 6-fold fails on a square lattice');
  await page.selectOption('.ws .ws-par select', 'hex'); await page.waitForTimeout(300); check((await txt('.ws-verdict')).includes('has it'), 'wallpaper-symmetry: 6-fold works on the hexagonal lattice: ' + await txt('.ws-verdict'));
  await pick('b-hidden'); check((await txt('.ws-verdict')).includes('p4m'), 'wallpaper-symmetry: hidden symmetry flagged');
  // downloads
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.ws .ws-svg')]); check(d1.suggestedFilename().endsWith('.svg'), 'wallpaper-symmetry: pattern SVG');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.ws .ws-tile')]); check(d2.suggestedFilename().includes('tile'), 'wallpaper-symmetry: tile SVG');
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click('.ws .ws-png')]); check(d3.suggestedFilename().endsWith('.png'), 'wallpaper-symmetry: PNG');
  // quiz
  await page.click('.ws .ws-mode [data-m=quiz]'); await page.waitForTimeout(500); check(await page.locator('.ws .ws-choices button').count() === 4, 'wallpaper-symmetry: quiz has 4 choices');
  const gid = await page.evaluate(() => window.__ws.quiz.g.id); await page.evaluate((id) => window.__ws.answerGroup(id), gid); await page.waitForTimeout(200);
  check((await txt('.ws-qout')).startsWith('Correct') && (await page.evaluate(() => window.__ws.score)).join() === '1,1', 'wallpaper-symmetry: right answer scores: ' + await txt('.ws-qout'));
  await page.click('.ws .ws-next'); await page.waitForTimeout(300); const wrong = await page.evaluate(() => window.__ws.quiz.choices.findIndex((c) => c !== window.__ws.quiz.g)); await page.locator('.ws .ws-choices button').nth(wrong).click(); await page.waitForTimeout(200);
  check((await txt('.ws-qout')).startsWith('Not quite') && (await page.evaluate(() => window.__ws.score)).join() === '1,2', 'wallpaper-symmetry: wrong answer shows the real group: ' + await txt('.ws-qout'));
  await page.click('.ws .ws-next'); await page.click('.ws .ws-hint'); check((await txt('.ws-qhelp')).startsWith('Hint'), 'wallpaper-symmetry: hint');
};
