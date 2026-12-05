// #T1205 Baby log
export const path = '/everyday/baby-feeding-log/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-feeding-log/`); await page.waitForTimeout(400);
  const tot = async () => (await page.textContent('.bl .bl-totals')).trim();
  check((await tot()).includes('Feeds 0') && (await tot()).includes('Nappies 0'), 'baby-feeding-log: starts empty');
  await page.click('[data-add="breast:left"]'); await page.fill('.bl [data-k="min"]', '15'); await page.click('[data-add="breast:right"]');
  await page.click('[data-add="bottle"]'); await page.fill('.bl [data-k="amt"]', '90'); await page.click('[data-add="bottle"]');
  await page.click('[data-add="nappy:both"]'); await page.click('[data-add="nappy:wet"]');
  const t = await tot();
  check(t.includes('Feeds 4 (breast 2, 25 min; bottle 2, 210 ml)'), 'baby-feeding-log: 4 feeds, 25 breast min, 210 ml');
  check(t.includes('Nappies 2 (wet 2, dirty 1)'), 'baby-feeding-log: both counts wet and dirty');
  // Sleep: start 2 h ago, then wake now
  const ago = await page.evaluate(() => { const d = new Date(Date.now() - 2 * 3600e3 - 60e3); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 16); });
  await page.fill('.bl [data-k="when"]', ago); await page.click('.bl-sleep'); await page.fill('.bl [data-k="when"]', ''); await page.click('.bl-sleep');
  check((await tot()).includes('Sleep 2 h'), 'baby-feeding-log: sleep of about 2 h');
  // Oz unit
  await page.selectOption('.bl [data-k="unit"]', 'oz');
  check((await tot()).includes('7.1 oz'), 'baby-feeding-log: 210 ml = 7.1 oz');
  // Edge: bad amount
  await page.fill('.bl [data-k="amt"]', '-4'); await page.click('[data-add="bottle"]');
  check((await page.textContent('.bl-msg')).includes('more than 0'), 'baby-feeding-log: negative bottle gives a message');
  // Nothing stored unless ticked
  check(await page.evaluate(() => localStorage.getItem('fibub-babylog-v1') === null), 'baby-feeding-log: nothing in localStorage while unticked');
  await page.check('.bl [data-k="keep"]');
  check(await page.evaluate(() => localStorage.getItem('fibub-babylog-v1') !== null), 'baby-feeding-log: ticking keeps it');
  page.once('dialog', (d) => d.accept()); await page.click('.bl-clear');
  check((await tot()).includes('Feeds 0') && await page.evaluate(() => localStorage.getItem('fibub-babylog-v1') === null), 'baby-feeding-log: Clear empties list and storage');
};
