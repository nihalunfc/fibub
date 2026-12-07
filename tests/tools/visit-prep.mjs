// #T1084 Doctor visit prep
export const path = '/science/visit-prep/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/visit-prep/?region=canada`); await page.waitForTimeout(400);
  const R = '.vp ';
  await page.fill(R + '.vp-concern', 'pain in my right knee on stairs'); await page.fill(R + '.vp-since', 'early October');
  await page.fill(R + '.vp-ed', '2026-10-05'); await page.fill(R + '.vp-et', 'knee swelled after a walk');
  await page.fill(R + '.vp-meds', 'Metformin 500 mg twice a day'); await page.fill(R + '.vp-q', 'Do I need an X-ray?');
  await page.check(R + '.vp-goals input[value="Get tests"]'); await page.waitForTimeout(100);
  const s = await page.textContent(R + '.vp-out');
  check(s.startsWith('MAIN CONCERN: pain in my right knee on stairs (since early October)'), 'visit-prep: concern first');
  check(s.includes('- 2026-10-05: knee swelled after a walk') && s.includes('MEDICINES: Metformin 500 mg twice a day') && s.includes('ALLERGIES: none written'), 'visit-prep: timeline, meds, allergies');
  check(s.includes('1. Do I need an X-ray?') && s.includes('2. What do you think is causing this'), 'visit-prep: own question first, then standard ones');
  await page.uncheck(R + '.vp-always'); await page.waitForTimeout(50);
  check(!(await page.textContent(R + '.vp-out')).includes('What do you think'), 'visit-prep: standard questions can be removed');
  check((await page.textContent(R + '.vp-read')).includes('seconds'), 'visit-prep: reading time');
};
