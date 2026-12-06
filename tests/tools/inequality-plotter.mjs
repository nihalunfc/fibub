// #T1286 Inequality plotter
export const path = '/science/inequality-plotter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/inequality-plotter/`); await page.waitForTimeout(1000);
  const txt = async (s) => (await page.textContent(`.iq ${s}`)).trim();
  const go = async (i) => { await page.evaluate((k) => window.__iq.load(k), i); await page.waitForTimeout(300); };
  // default: the factory LP. Corners (0,0), (3,0), (2,2), (0,4); area 7; best 3x + 2y = 10 at (2, 2)
  check((await txt('.iq-answer')).includes('Bounded region, area 7') && (await page.locator('.iq .iq-corners tbody tr').count()) === 4, 'inequality-plotter: factory LP is bounded with area 7 and 4 corners');
  check((await txt('.iq-corners')).includes('(2, 2)') && (await txt('.iq-opt-out')).includes('Maximum: 10 at (2, 2)'), 'inequality-plotter: best corner (2, 2) with value 10');
  await go(9); check((await txt('.iq-answer')).includes('Empty'), 'inequality-plotter: x + y < 0 and x + y > 1 is empty');
  await go(10); check((await txt('.iq-answer')).includes('Unbounded') && (await txt('.iq-opt-out')).includes('no maximum'), 'inequality-plotter: wedge is unbounded and has no maximum');
  await go(11); check((await txt('.iq-opt-out')).includes('Not reached') && (await txt('.iq-opt-out')).includes('supremum'), 'inequality-plotter: strict boundary gives a supremum that is not reached');
  await go(12); check((await txt('.iq-answer')).includes('empty'), 'inequality-plotter: x² + y² < −1 is called empty');
  await go(14); check((await txt('.iq-answer')) === 'x ∈ (−∞, −2) ∪ [1, ∞)', 'inequality-plotter: (x−1)/(x+2) ≥ 0 gives (−∞, −2) ∪ [1, ∞): ' + (await txt('.iq-answer')));
  await go(13); check((await txt('.iq-answer')) === 'x ∈ (1, 2)', 'inequality-plotter: x² − 3x + 2 < 0 gives (1, 2)');
  await go(15); check((await txt('.iq-answer')) === 'x ∈ (1, 5)', 'inequality-plotter: |x − 3| < 2 gives (1, 5)');
  await go(16); check((await txt('.iq-answer')) === 'x ∈ (3, 5]', 'inequality-plotter: 1 < x ≤ 5 and x² > 9 gives (3, 5]');
  await go(17); check((await txt('.iq-answer')).includes('{0}'), 'inequality-plotter: x² ≤ 0 gives the single point {0}');
  await go(18); check((await txt('.iq-answer')).includes('∅'), 'inequality-plotter: x² + 1 < 0 gives ∅');
  // tap to test a point in plane mode
  await go(0); await page.locator('.iq .iq-cv').scrollIntoViewIfNeeded(); await page.waitForTimeout(200);
  const box = await page.locator('.iq .iq-cv').boundingBox(); await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2); await page.waitForTimeout(300);
  check((await txt('.iq-test')).includes('meets all of them'), 'inequality-plotter: tapping the middle of the disc says it meets the inequality');
  // bad text
  await page.fill('.iq .iq-in', 'x + y'); await page.waitForTimeout(500);
  check((await txt('.iq-err')).includes('<') && !(await page.textContent('.iq')).includes('NaN'), 'inequality-plotter: text without < or > gets a friendly message');
};
