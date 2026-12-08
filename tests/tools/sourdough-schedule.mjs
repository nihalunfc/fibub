// #T1621 Sourdough schedule
export const path = '/everyday/sourdough-schedule/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sourdough-schedule/`); await page.waitForTimeout(300);
  const feed = async () => (await page.textContent('.sd .sd-feed')).trim();
  const mins = async (id) => { const bake = Number(await page.getAttribute('.sd li[data-id="bake"]', 'data-at')); const at = Number(await page.getAttribute(`.sd li[data-id="${id}"]`, 'data-at')); return (at - bake) / 60000; };
  // 110 g at 1:5:5 = 10 + 50 + 50
  check((await feed()).startsWith('Mix 10 g starter + 50 g flour + 50 g water = 110 g'), 'sourdough-schedule: 110 g at 1:5:5 -> 10/50/50');
  await page.selectOption('.sd .sd-ratio', '1:2:2'); await page.fill('.sd .sd-total', '100');
  check((await feed()).startsWith('Mix 20 g starter + 40 g flour + 40 g water = 100 g'), 'sourdough-schedule: 100 g at 1:2:2 -> 20/40/40');
  await page.selectOption('.sd .sd-ratio', '1:1:1'); await page.fill('.sd .sd-total', '90');
  check((await feed()).startsWith('Mix 30 g starter + 30 g flour + 30 g water = 90 g'), 'sourdough-schedule: 90 g at 1:1:1 -> 30/30/30');
  // Timeline at 24 C, 1:5:5, 12 h fridge, autolyse: shape -720, pre-shape -750, mix -1050, autolyse -1110, feed -1770, preheat -45
  await page.selectOption('.sd .sd-ratio', '1:5:5'); await page.fill('.sd .sd-bake', '2026-12-12T10:00');
  const got = [await mins('feed'), await mins('autolyse'), await mins('mix'), await mins('preshape'), await mins('shape'), await mins('preheat')];
  check(JSON.stringify(got) === JSON.stringify([-1770, -1110, -1050, -750, -720, -45]), 'sourdough-schedule: timeline worked back from bake ' + got.join(','));
  // Warm kitchen (32 C = 0.5x): levain 1:5:5 = 330 min, bulk 150, so mix at -(45+... ) check feed is closer than at 24 C
  await page.fill('.sd .sd-temp', '32');
  check((await mins('mix')) === -(720 + 30 + 150) && (await mins('feed')) === -(720 + 30 + 150 + 60 + 330), 'sourdough-schedule: 32 C halves the rise times');
  // Room-temperature proof at 24 C: 90 min before the bake
  await page.fill('.sd .sd-temp', '24'); await page.selectOption('.sd .sd-cold', '0');
  check((await mins('shape')) === -90, 'sourdough-schedule: room proof 90 min at 24 C');
  // Edge cases
  await page.fill('.sd .sd-temp', '90');
  check((await page.textContent('.sd .sd-say')).includes('between 5 and 40') && (await page.locator('.sd .sd-steps li').count()) === 0, 'sourdough-schedule: 90 C gives a message');
  await page.fill('.sd .sd-total', '0');
  check((await feed()).includes('more than 0') && !(await page.textContent('.sd')).includes('NaN'), 'sourdough-schedule: 0 g gives a message, no NaN');
};
