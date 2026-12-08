// #T2042 UPS runtime
export const path = '/everyday/ups-runtime-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/ups-runtime-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.urc .${s}`)).trim();
  check((await t('urc-run')) === 'About 37 min of backup' && (await t('urc-sub')).includes('91.8 Wh usable'), 'ups-runtime-calculator: 2 x 12 V 9 Ah, 50%, 85%, 150 W -> 37 min');
  check((await t('urc-va')).includes('208 VA') && (await page.textContent('.urc .urc-chips li.pick')).includes('350'), 'ups-runtime-calculator: 150 W at 0.9 + 20% -> 208 VA, 350 VA unit');
  await page.fill('.urc [data-k="load"]', '300');
  check((await t('urc-run')) === 'About 18 min of backup', 'ups-runtime-calculator: doubling the load halves runtime (18 min)');
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  await page.fill('.urc [data-k="want"]', '2');
  check((await t('urc-want')).includes('1,412 Wh') && (await t('urc-want')).includes('117.6 Ah'), 'ups-runtime-calculator: 2 hours at 300 W needs 1,412 Wh (117.6 Ah)');
  await page.selectOption('.urc [data-k="mode"]', 'wh'); await page.fill('.urc [data-k="wh"]', '1000'); await page.fill('.urc [data-k="depth"]', '80');
  check((await t('urc-run')).includes('2 h 16 min'), 'ups-runtime-calculator: 1000 Wh, 80%, 85%, 300 W -> 2 h 16 min');
  await page.fill('.urc [data-k="load"]', '0');
  check((await t('urc-say')).includes('load in watts') && !(await page.textContent('.urc')).includes('NaN'), 'ups-runtime-calculator: zero load gives a message, no NaN');
};
