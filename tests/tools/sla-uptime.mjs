// #T1424 Uptime budget
export const path = '/everyday/sla-uptime/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/sla-uptime/`); await page.waitForTimeout(300);
  check((await page.textContent('.su .su-body')).includes('8 h 45 min 36 s'), 'sla-uptime: 99.9% a year is 8 h 45 min 36 s');
  await page.fill('.su .su-pct', '99.99'); await page.waitForTimeout(100);
  check((await page.textContent('.su .su-body')).includes('8.64 s'), 'sla-uptime: 99.99% a day is 8.64 s');
  check((await page.textContent('.su .su-rev')).includes('99.9'), 'sla-uptime: reverse shows about 99.9%');
  check((await page.textContent('.su .su-comb')).includes('99.85'), 'sla-uptime: chain of 99.9 and 99.95 is 99.85%');
  await page.selectOption('.su .su-mode', 'parallel'); await page.waitForTimeout(100);
  check((await page.textContent('.su .su-comb')).includes('99.99995'), 'sla-uptime: copies give 99.99995%');
};
