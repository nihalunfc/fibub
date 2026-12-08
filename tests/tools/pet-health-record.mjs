// #T1618 Pet health record
export const path = '/everyday/pet-health-record/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/pet-health-record/`); await page.waitForTimeout(400);
  const states = () => page.$$eval('.ph .ph-dues tr', (r) => r.map((x) => x.dataset.state).join(','));
  check((await states()) === 'overdue,soon', 'pet-health-record: rabies overdue, check-up soon');
  check((await page.textContent('.ph .ph-dues tr')).includes('30 days overdue'), 'pet-health-record: rabies 30 days overdue');
  check((await page.textContent('.ph .ph-weights')).includes('24 kg to 24.8 kg (+0.8 kg over 2 weigh-ins)'), 'pet-health-record: weight 24 to 24.8 = +0.8 kg');
  await page.selectOption('.ph .ph-unit', 'lb');
  check((await page.textContent('.ph .ph-weights')).includes('24.8 lb'), 'pet-health-record: unit switches to lb');
  // A newer rabies record supersedes the overdue one
  await page.click('.ph .ph-add');
  await page.selectOption('.ph .ph-item:last-child [data-f="kind"]', 'Vaccine');
  await page.fill('.ph .ph-item:last-child [data-f="pet"]', 'Bella');
  await page.fill('.ph .ph-item:last-child [data-f="note"]', 'rabies');
  const far = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
  await page.fill('.ph .ph-item:last-child [data-f="next"]', far);
  check((await states()) === 'soon,later', 'pet-health-record: newer record of the same vaccine replaces the overdue date');
  // Edge: no dates at all
  await page.$$eval('.ph .ph-item [data-f="next"]', (els) => els.forEach((e) => { e.value = ''; e.dispatchEvent(new Event('input', { bubbles: true })); }));
  check((await page.textContent('.ph .ph-say')).includes('No next-due dates yet') && !(await page.textContent('.ph')).includes('NaN'), 'pet-health-record: no due dates gives a message');
  await page.fill('.ph .ph-item:last-child [data-f="next"]', far);
  const [ics] = await Promise.all([page.waitForEvent('download'), page.click('.ph .ph-ics')]);
  const t = (await import('node:fs')).readFileSync(await ics.path(), 'utf8');
  check((t.match(/BEGIN:VEVENT/g) || []).length === 1 && t.includes('SUMMARY:Bella: rabies due') && t.includes('TRIGGER:-P7D'), 'pet-health-record: .ics has one event with 7-day alarm');
  check(!(await page.isChecked('.ph .ph-remember')) && (await page.evaluate(() => localStorage.getItem('fibub-pet-record-v1'))) === null, 'pet-health-record: nothing stored by default');
  await page.check('.ph .ph-remember');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-pet-record-v1')).recs.length)) === 5, 'pet-health-record: ticking keeps 5 records');
  await page.click('.ph .ph-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-pet-record-v1'))) === null, 'pet-health-record: Clear removes saved records');
};
