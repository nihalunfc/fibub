// #T1981 Moving truck size
import * as m from '../../src/lib/everyday/moving-truck-size.ts';
export const path = '/everyday/moving-truck-size/';
export default async ({ page, check, BASE }) => {
  const caps = m.TRUCKS.map((t) => t.cuft);
  const two = m.plan(m.PRESETS.two, {}, 15, caps);
  check(Math.round(two.raw) === 580 && Math.round(two.need) === 667 && two.truck === 1, 'moving-truck-size: 2 bedrooms 580 raw, 667 with margin, 15 ft');
  check(m.plan(m.PRESETS.studio, {}, 15, caps).truck === 0 && m.plan(m.PRESETS.four, {}, 15, caps).truck === 3, 'moving-truck-size: studio 10 ft, 4 bedrooms 26 ft');
  check(m.loads(3174, 1682) === 2 && m.loads(1682, 1682) === 1 && m.loads(0, 1682) === 0, 'moving-truck-size: loads round up, exact fit is one');
  const big = m.plan({ living: 10, bed: 6, box: 200 }, {}, 15, caps);
  check(big.truck === null && big.loads === 2, 'moving-truck-size: too big for any truck means 2 loads of 26 ft');
  await page.goto(`${BASE}/everyday/moving-truck-size/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.mts .${s}`)).replace(/\s+/g, ' ');
  check((await t('mts-out')).includes('15 ft truck') && (await t('mts-sum')).includes('580 cu ft'), 'moving-truck-size: default 2 bedrooms shows 15 ft, 580 cu ft');
  await page.click('.mts [data-p="four"]');
  check((await t('mts-out')).includes('26 ft truck'), 'moving-truck-size: 4 bedrooms button gives 26 ft');
  await page.fill('.mts [data-q="box"]', '400');
  check((await t('mts-out')).includes('needs 2 loads'), 'moving-truck-size: 400 boxes needs 2 loads');
  await page.fill('.mts [data-q="box"]', 'abc');
  check((await t('mts-say')).includes('whole numbers') && !(await page.textContent('.mts')).includes('NaN'), 'moving-truck-size: bad number gives a message');
};
