// #T1367 Elliptic curves
export const path = '/science/elliptic-curves/';
export default async ({ page, check, OUT, BASE, readFileSync }) => {
  await page.goto(`${BASE}/science/elliptic-curves/`);
  const t = (c) => page.textContent('.ecc ' + c);
  const done = async () => { await page.waitForFunction(() => { const s = document.querySelector('.ecc .ec-status'); return s && s.textContent === ''; }, null, { timeout: 90000 }); await page.waitForTimeout(400); };
  await page.waitForSelector('.ecc .ec-facts div', { state: 'attached', timeout: 90000 }); await done();
  check((await t('.ec-facts')).includes('37') && (await t('.ec-facts')).includes('110592/37'), 'elliptic: 37a has discriminant 37 and j = 110592/37');
  check((await t('.ec-law')).includes('(1, 0)') && (await t('.ec-law')).includes('(-1, -1)'), 'elliptic: 2P = (1, 0) and P + Q = (-1, -1) on 37a');
  check(await page.isVisible('.ecc .ec-fig') && (await t('.ec-tor')).includes('trivial'), 'elliptic: figure drawn and trivial torsion');
  await page.selectOption('.ecc .ec-preset', 'xx'); await done();
  check((await t('.ec-tor')).includes('Z/2 × Z/2'), 'elliptic: y² = x³ − x has torsion Z/2 × Z/2');
  await page.selectOption('.ecc .ec-preset', '11a'); await done();
  check((await t('.ec-tor')).includes('Z/5') && (await t('.ec-facts')).includes('11'), 'elliptic: 11a torsion Z/5, conductor 11');
  await page.selectOption('.ecc .ec-preset', 'ecc'); await done();
  check((await t('.ec-pfacts')).includes('19') && (await t('.ec-hasse')).includes('satisfied'), 'elliptic: toy curve over F17 has 19 points, Hasse holds');
  await page.selectOption('.ecc .ec-preset', 'big'); await done();
  check((await t('.ec-hasse')).includes('baby-step giant-step'), 'elliptic: a 10^9 prime is counted by baby-step giant-step');
  await page.click('.ecc .ed-go'); await page.waitForTimeout(800);
  check((await t('.ed-out')).includes('Yes'), 'elliptic: ECDH shared secret agrees');
  await page.selectOption('.ecc .ec-preset', '37a'); await done();
  await page.fill('.ecc .ec-P', '(1, 5)'); await done();
  check(await page.isVisible('.ecc .ec-err') && (await t('.ec-err')).includes('not on the curve'), 'elliptic: friendly message for a point not on the curve');
  await page.fill('.ecc .ec-P', '(0, 0)'); for (const i of [0, 1, 2, 3, 4]) await page.fill(`.ecc .ec-a[data-i="${i}"]`, '0'); await done();
  check((await t('.ec-err')).includes('discriminant is 0'), 'elliptic: friendly message for a singular curve');
  await page.selectOption('.ecc .ec-preset', '37a'); await done();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ecc .ec-csv')]); const f = OUT + 'ec.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0] === 'p,a_p,reduction' && r.length > 20, 'elliptic: CSV of a_p'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ecc .dl button[data-f=pdf]')]); check((await d.suggestedFilename()) === 'elliptic-curves.pdf', 'elliptic: PDF report'); }
};
