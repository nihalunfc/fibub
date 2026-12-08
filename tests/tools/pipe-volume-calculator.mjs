// #T2045 Pipe volume
export const path = '/everyday/pipe-volume-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pipe-volume-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.pvc .${s}`)).trim();
  check((await t('pvc-vol')) === '1.26 US gal = 4.76 litres of water', 'pipe-volume-calculator: 50 ft of 3/4 in copper L -> 1.26 gal, 4.76 L');
  check((await t('pvc-wt')).includes('4.7 kg') && (await t('pvc-wt')).includes('10.5 lb'), 'pipe-volume-calculator: water weighs 4.7 kg, 10.5 lb');
  check((await t('pvc-time')).includes('48 seconds'), 'pipe-volume-calculator: 6 L/min -> 48 seconds');
  await page.selectOption('.pvc [data-k="mat"]', 'pex');
  check((await t('pvc-vol')).startsWith('0.92 US gal'), 'pipe-volume-calculator: PEX 3/4 in 50 ft -> 0.92 gal');
  await page.selectOption('.pvc [data-k="lu"]', 'm'); await page.fill('.pvc [data-k="len"]', '10'); await page.selectOption('.pvc [data-k="size"]', '1');
  check((await t('pvc-vol')).includes('3.77 litres'), 'pipe-volume-calculator: 10 m of 1 in PEX -> 3.77 litres');
  await page.selectOption('.pvc [data-k="mat"]', 'custom'); await page.fill('.pvc [data-k="idin"]', '2');
  check((await t('pvc-vol')).includes('20.3 litres'), 'pipe-volume-calculator: own 2 in diameter, 10 m -> 20.3 litres');
  await page.fill('.pvc [data-k="len"]', '-3');
  check((await t('pvc-say')).includes('pipe length') && !(await page.textContent('.pvc')).includes('NaN'), 'pipe-volume-calculator: negative length gives a message');
};
