// #T1809 L-systems
export const path = '/science/l-systems/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/l-systems/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const inked = () => page.evaluate(() => { const c = document.querySelector('.ls-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 128 && d[i + 1] < 160) n++; return n; });
  // default Koch curve, 4 steps: 4^4 = 256 lines, and 256 + 4(4^4 - 1)/3 = 596 symbols (F count 4^n plus the turns)
  check((await txt('.ls-len')).includes('256 lines'), `l-systems: Koch step 4 draws 256 lines (${await txt('.ls-len')})`);
  check((await txt('.ls-len')).includes('596 symbols'), `l-systems: Koch step 4 string has 596 symbols`);
  check((await txt('.ls-dim')).includes('D = log N / log s = 1.2') || (await txt('.ls-dim')).includes('= 1.26'), `l-systems: Koch dimension about 1.26 (${(await txt('.ls-dim')).slice(0, 140)})`);
  check(await inked() > 300, 'l-systems: the curve is drawn');
  // step buttons
  await page.click('.ls-plus'); await page.waitForTimeout(200);
  check((await txt('.ls-len')).includes('1,024 lines'), 'l-systems: + Step gives 1,024 lines');
  // dragon curve: 2^11 lines
  await page.selectOption('.ls-ex', '4'); await page.waitForTimeout(500);
  check((await txt('.ls-len')).includes('2,048 lines'), `l-systems: dragon step 11 draws 2,048 lines (${await txt('.ls-len')})`);
  // Hilbert: 4^5 - 1 = 1,023 lines
  await page.selectOption('.ls-ex', '6'); await page.waitForTimeout(500);
  check((await txt('.ls-len')).includes('1,023 lines'), `l-systems: Hilbert step 5 draws 1,023 lines (${await txt('.ls-len')})`);
  // stochastic plant shows the seed box and a new draw changes the string
  await page.selectOption('.ls-ex', '11'); await page.waitForTimeout(500);
  check(await page.locator('.ls-seedbox').isVisible(), 'l-systems: random rules show the seed box');
  const a = await txt('.ls-len'); await page.fill('.ls-seed', '99'); await page.waitForTimeout(400); const b = await txt('.ls-len');
  check(a !== b, `l-systems: a new seed gives a different plant (${a.slice(0, 60)} vs ${b.slice(0, 60)})`);
  // broken: too fast growth is capped with a friendly message
  await page.selectOption('.ls-ex', '12'); await page.waitForTimeout(600);
  const cap = await txt('.ls-cap');
  check(cap.includes('too many to draw') && !cap.includes('NaN') && (await page.locator('.ls-cap').isVisible()), `l-systems: runaway growth is capped (${cap.slice(0, 120)})`);
  check(Number(await page.inputValue('.ls-n')) < 12, 'l-systems: step slider moved to an allowed step');
  // broken: wrong angle warns and still draws
  await page.selectOption('.ls-ex', '13'); await page.waitForTimeout(500);
  check((await txt('.ls-why')).includes('60 degrees'), 'l-systems: wrong-angle example explains the angle');
  // changing the angle of a correct example warns
  await page.selectOption('.ls-ex', '0'); await page.fill('.ls-angle', '50'); await page.waitForTimeout(400);
  check((await txt('.ls-why')).includes('designed for 60'), `l-systems: changing the angle warns (${(await txt('.ls-why')).slice(-120)})`);
  // bad rule text and blank axiom
  await page.fill('.ls-rules', 'F F+F'); await page.waitForTimeout(300);
  check(await page.locator('.ls-err').isVisible() && !(await txt('.ls')).includes('NaN'), 'l-systems: unreadable rule gives a message');
  await page.fill('.ls-rules', 'F -> F+F--F+F'); await page.fill('.ls-angle', '60'); await page.fill('.ls-axiom', ''); await page.waitForTimeout(300);
  check((await txt('.ls-err')).includes('start string'), 'l-systems: blank axiom gives a message');
  await page.fill('.ls-axiom', 'F'); await page.fill('.ls-angle', 'abc'); await page.waitForTimeout(300);
  check((await txt('.ls-err')).includes('degrees'), 'l-systems: bad angle gives a message');
  await page.fill('.ls-angle', '60');
  // downloads
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.ls-svg')]);
  check(d1.suggestedFilename().endsWith('.svg'), 'l-systems: SVG downloads');
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.ls-png')]);
  check(d2.suggestedFilename().endsWith('.png'), 'l-systems: PNG downloads');
  await page.click('.ls-anim'); await page.waitForTimeout(3500);
  check(await inked() > 300, 'l-systems: animation ends with the full drawing');
  await page.locator('.ls-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'l-systems-375.png' });
};
