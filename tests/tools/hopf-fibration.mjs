// #T1391 Hopf fibration
export const path = '/science/hopf-fibration/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/hopf-fibration/`); await page.waitForTimeout(1200);
  const facts = async () => (await page.textContent('.hf .hf-facts')).replace(/\s+/g, ' ');
  check((await facts()).includes('Fibres2') && (await facts()).includes('+1') || (await facts()).includes('-1'), 'hopf-fibration: default two fibres link once');
  await page.selectOption('.hf .hf-ex', { label: 'Three fibres, every pair linked' }); await page.waitForTimeout(600);
  check((await facts()).includes('3 of 3 linked exactly once'), 'hopf-fibration: three fibres, 3 of 3 pairs linked');
  await page.selectOption('.hf .hf-ex', { label: 'The Clifford torus (the equator)' }); await page.waitForTimeout(600);
  check((await facts()).includes('R = 1.414, r = 1'), 'hopf-fibration: Clifford torus R = sqrt 2, r = 1');
  await page.selectOption('.hf .hf-ex', { label: 'Broken: the fibre through the projection pole is a straight line' }); await page.waitForTimeout(600);
  check((await page.textContent('.hf .hf-status')).includes('Picture breaks') && (await page.textContent('.hf .hf-why')).includes('straight line'), 'hopf-fibration: pole fibre flagged');
  await page.click('.hf .hf-clear'); await page.waitForTimeout(300);
  check((await page.textContent('.hf .hf-status')).includes('No points yet'), 'hopf-fibration: empty state is friendly');
  await page.click('.hf .hf-pick', { position: { x: 150, y: 150 } }); await page.waitForTimeout(300);
  check(await page.evaluate(() => window.__hf.pts.length) === 1, 'hopf-fibration: tapping the sphere adds a point');
};
