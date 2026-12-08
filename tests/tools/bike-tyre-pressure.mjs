// #T2025 Bike tyre pressure
export const path = '/everyday/bike-tyre-pressure/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bike-tyre-pressure/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.bt .${s}`)).trim();
  const set = async (k, v) => { await page.fill(`.bt [data-k="${k}"]`, v); await page.waitForTimeout(100); };
  check((await t('bt-big')) === 'Front 60 psi, rear 73 psi', `bike-tyre-pressure: 86 kg, 28 mm road (${await t('bt-big')})`);
  check((await t('bt-rows')).includes('4.14 bar') && (await t('bt-rows')).includes('5.06 bar'), 'bike-tyre-pressure: bar values 4.14 and 5.06');
  await set('w', '40'); await page.selectOption('.bt [data-k="s"]', 'gravel'); await page.selectOption('.bt [data-k="t"]', 'tl');
  check((await t('bt-big')) === 'Front 27 psi, rear 33 psi', `bike-tyre-pressure: 40 mm gravel tubeless (${await t('bt-big')})`);
  await page.selectOption('.bt [data-k="wu"]', 'lb'); await set('r', '165.3'); await set('b', '19.8'); await set('k', '4.4'); await set('w', '28'); await page.selectOption('.bt [data-k="s"]', 'road'); await page.selectOption('.bt [data-k="t"]', 'tube');
  check((await t('bt-big')) === 'Front 60 psi, rear 73 psi', `bike-tyre-pressure: pounds give the same answer (${await t('bt-big')})`);
  await page.selectOption('.bt [data-k="wu"]', 'kg'); await set('r', '75'); await set('b', '9'); await set('k', '2');
  await page.selectOption('.bt [data-k="du"]', 'in'); await set('w', '2.3'); await page.selectOption('.bt [data-k="s"]', 'mtb'); await page.selectOption('.bt [data-k="t"]', 'tl');
  check(/^Front \d{2} psi, rear \d{2} psi$/.test(await t('bt-big')) && parseInt((await t('bt-big')).match(/rear (\d+)/)[1]) < 25, `bike-tyre-pressure: 2.3 in MTB tubeless is low (${await t('bt-big')})`);
  await set('r', '-5');
  check(!/NaN/.test(await page.textContent('.bt')) && (await t('bt-warn')).includes('Check the numbers'), 'bike-tyre-pressure: negative weight gives a message');
};
