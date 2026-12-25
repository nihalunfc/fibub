// #T1846 Cost per wear
export const path = '/money/cost-per-wear/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/cost-per-wear/`); await page.waitForTimeout(400);
  const o = async (s) => (await page.textContent(`.cpw [data-o="${s}"]`)).trim();
  const t = async (s) => (await page.textContent(`.cpw .${s}`)).trim();
  // A: (200 + 40 - 30) / (8 x 24 = 192) = 1.09375 -> $1.09; B: 60 / 48 = 1.25
  check((await o('a-big')) === '$1.09 per wear' && (await o('b-big')) === '$1.25 per wear', `cpw: $1.09 and $1.25 (${await o('a-big')} / ${await o('b-big')})`);
  check((await t('cpw-verdict')).includes('Wool coat is cheaper per wear, by $0.16'), `cpw: verdict (${await t('cpw-verdict')})`);
  check((await t('cpw-match')).includes('Cheap coat would need about 55 wears'), `cpw: cheap coat needs 55 wears (${await t('cpw-match')})`);
  await page.fill('.cpw [data-w="a"][data-k="resale"]', '0'); await page.fill('.cpw [data-w="a"][data-k="care"]', '0');
  check((await o('a-sub')).includes('net cost $200'), 'cpw: no resale, no care -> net 200');
  check((await t('cpw-tgo')).includes('about 200 wears'), `cpw: $1 target needs 200 wears (${await t('cpw-tgo')})`);
  await page.fill('.cpw [data-w="a"][data-k="perMonth"]', '0');
  check((await t('cpw-say')).includes('at least once') && !(await page.textContent('.cpw')).includes('NaN'), 'cpw: zero wears gives a message, no NaN');
  await page.fill('.cpw [data-w="a"][data-k="perMonth"]', '8'); await page.fill('.cpw [data-w="a"][data-k="resale"]', '500');
  check((await o('a-sub')).includes('more than the price'), 'cpw: resale above price warns');
  await page.uncheck('.cpw [data-k="cmp"]');
  check(!(await page.isVisible('.cpw .cpw-b')), 'cpw: compare off hides Buy B');
};
