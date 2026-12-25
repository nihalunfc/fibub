// #T1792 TV mount height
export const path = '/everyday/tv-mount-height/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/tv-mount-height/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.tvm .${s}`)).trim();
  check((await t('tvm-big')) === 'Middle of the screen 42 in from the floor' && (await t('tvm-sub')).includes('Bottom edge 28.5 in, top edge 55.5 in'), 'tv-mount-height: 55 in TV, eyes 42 in -> bottom 28.5, top 55.5');
  check((await t('tvm-sub')).includes('47.9 in wide and 27 in high') && (await t('tvm-tilt')).includes('no downward tilt'), 'tv-mount-height: 47.9 x 27 in, no tilt at eye level');
  await page.fill('.tvm [data-k="mid"]', '60');
  check((await t('tvm-tilt')).includes('about 9.5 degrees'), 'tv-mount-height: middle at 60 in, 108 in away -> 9.5 degrees');
  check((await t('tvm-warn')) === '', 'tv-mount-height: 9.5 degrees gives no look-up warning');
  await page.fill('.tvm [data-k="dist"]', '60');
  check((await t('tvm-warn')).includes('tiring'), 'tv-mount-height: closer gives the look-up warning');
  await page.check('.tvm [data-k="fire"]'); await page.fill('.tvm [data-k="mantel"]', '58');
  check((await t('tvm-warn')).includes('Over a fireplace') && (await t('tvm-warn')).includes('below the mantel'), 'tv-mount-height: fireplace warning and mantel clash');
  await page.selectOption('.tvm [data-k="unit"]', 'cm'); await page.fill('.tvm [data-k="diag"]', '0');
  check((await t('tvm-say')).includes('TV size') && !(await page.textContent('.tvm')).includes('NaN'), 'tv-mount-height: zero size gives a message, no NaN');
};
