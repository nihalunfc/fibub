// #T2059 Polyominoes
export const path = '/science/polyominoes/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/polyominoes/`); await page.waitForTimeout(2500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i, ms = 600) => { await page.selectOption('.pl-ex', String(i)); await page.waitForTimeout(ms); };
  const waitFor = async (sel, re, ms = 30000) => { const t = Date.now(); while (Date.now() - t < ms) { if (re.test(await txt(sel))) return true; await page.waitForTimeout(300); } return false; };
  // counts table: rows for n = 1..8 all match the published numbers
  const rows = await page.locator('.pl-tbl tr').allInnerTexts();
  check(rows.length === 9 && rows.slice(1).every((r) => r.includes('matches')), `polyominoes: counts for n = 1 to 8 match OEIS (${rows.length - 1} rows)`);
  check((await page.locator('.pl-tbl tr').nth(5).innerText()).replace(/\s+/g, ' ').includes('63 18 12 12'), 'polyominoes: n = 5 gives 63 fixed, 18 one-sided, 12 free');
  const ink = async (s) => page.evaluate((q) => { const c = document.querySelector(q), d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 80 || d[i + 1] < 80) k++; return k; }, s);
  check((await ink('.pl-gal')) > 100, 'polyominoes: gallery is painted');
  // example 1: fixed tetrominoes
  await ex(1); check((await txt('.pl-galnote')).startsWith('19 shapes'), `polyominoes: 19 fixed tetrominoes drawn (${(await txt('.pl-galnote')).slice(0, 30)})`);
  // example 3: heptomino with a hole
  await ex(3); check((await txt('.pl-s-hole')).startsWith('1 hole') && (await txt('.pl-s-tile')).startsWith('no'), `polyominoes: holed heptomino has 1 hole and cannot tile (${await txt('.pl-s-hole')} / ${await txt('.pl-s-tile')})`);
  // example 9: P pentomino slides to tile the plane; table of slide-tilers
  await ex(9); check((await txt('.pl-s-tile')).startsWith('yes') && (await txt('.pl-tilenote')).includes('fill the plane'), `polyominoes: the P pentomino slide-tiles (${await txt('.pl-s-tile')})`);
  const tr = (await page.locator('.pl-ttbl tr').allInnerTexts()).map((r) => r.replace(/\s+/g, ' ')); check(tr.some((r) => /^5 12 12 9 /.test(r)), `polyominoes: 9 of 12 pentominoes slide-tile (${tr[5]})`);
  // growth line mentions lambda
  check((await txt('.pl-lam')).includes('4.0626'), 'polyominoes: growth line quotes lambda 4.0626');
  // tapping the gallery selects a shape (the first shape: monomino/domino-like at n=3)
  await page.fill('.pl-n', '3'); await page.dispatchEvent('.pl-n', 'input'); await page.locator('.pl-gal').scrollIntoViewIfNeeded(); const gb = await page.locator('.pl-gal').boundingBox();
  await page.mouse.click(gb.x + 8, gb.y + 8); check((await txt('.pl-s-n')) === '3', `polyominoes: tapping a tromino selects it (${await txt('.pl-s-n')} squares)`);
  // puzzle: 6 x 10 first solution
  await ex(5); check(await waitFor('.pl-res', /Solution 1 shown/), `polyominoes: finds a 6 by 10 tiling (${await txt('.pl-res')})`);
  const bpx = await ink('.pl-board'); check(bpx > 500, 'polyominoes: board is painted');
  await page.click('.pl-next'); check(await waitFor('.pl-res', /Solution 2 shown/), 'polyominoes: next solution works');
  // missing piece: area mismatch
  await ex(10); check((await txt('.pl-bnote')).includes('55') && (await txt('.pl-bnote')).includes('60'), `polyominoes: missing piece gives an area mismatch (${(await txt('.pl-bnote')).slice(0, 60)})`);
  await page.click('.pl-solve'); check((await txt('.pl-res')).includes('no tiling'), 'polyominoes: solver refuses a mismatched area');
  // mutilated chessboard
  await ex(11); check((await txt('.pl-colour')).includes('30 black and 32 white') && (await txt('.pl-colour')).includes('no tiling exists'), `polyominoes: mutilated board fails the colour check`);
  // T tetrominoes 4 x 6: colouring passes, search proves none
  await ex(12); check(await waitFor('.pl-res', /No tiling exists/), `polyominoes: T-tetrominoes cannot tile 4 by 6 (${await txt('.pl-res')})`);
  check((await txt('.pl-colour')).includes('passed'), 'polyominoes: colouring check passes for 4 by 6');
  // 3 x 20: 2 ways (8 with every turn and flip)
  await ex(7); check(await waitFor('.pl-res', /ways to tile/), `polyominoes: 3 by 20 counted (${await txt('.pl-res')})`);
  check((await txt('.pl-f-tot')) === '8' && (await txt('.pl-f-dis')) === '2', `polyominoes: 3 by 20 has 8 solutions, 2 distinct (${await txt('.pl-f-tot')} / ${await txt('.pl-f-dis')})`);
  // place by hand: domino-free: use tetromino set, place an I-tetromino
  await page.selectOption('.pl-set', 'tet'); await page.fill('.pl-w', '4'); await page.dispatchEvent('.pl-w', 'change'); await page.fill('.pl-h', '5'); await page.dispatchEvent('.pl-h', 'change');
  await page.locator('.pl-tray button').first().click();
  // Turn first: clicking the button can scroll the page, so the board is measured after it.
  await page.click('.pl-rot'); await page.locator('.pl-board').evaluate((e) => e.scrollIntoView({ block: 'center' })); const bb = await page.locator('.pl-board').boundingBox();
  await page.mouse.click(bb.x + bb.width * 0.125, bb.y + bb.height * 0.5);
  check(await page.evaluate(() => window.__pl.placed.length) === 1, 'polyominoes: tapping the board places the held piece');
  await page.mouse.click(bb.x + bb.width * 0.125, bb.y + bb.height * 0.5); check(await page.evaluate(() => window.__pl.placed.length) === 0, 'polyominoes: tapping a placed piece takes it back');
  // bad size
  await page.fill('.pl-w', 'abc'); await page.dispatchEvent('.pl-w', 'change'); check(!(await txt('.pl')).includes('NaN') && !(await page.locator('.pl-err').isHidden()), 'polyominoes: bad width gives a friendly message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.pl-png')]); check(dl.suggestedFilename().endsWith('.png'), 'polyominoes: PNG downloads');
};
