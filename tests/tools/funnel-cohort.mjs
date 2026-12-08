// #T1450 Funnel and cohorts
export const path = '/money/funnel-cohort/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/funnel-cohort/`); await page.waitForTimeout(300);
  const txt = async (s) => (await page.innerText(`.fc ${s}`)).replace(/\s+/g, ' ');
  check((await txt('.fc-ftab')).includes('3.6%') && (await txt('.fc-ftab')).includes('30%'), 'funnel: 1000 > 300 > 120 > 36 gives 3.6% overall and 30% first step');
  check((await txt('.fc-fsay')).includes('Signed up') && (await txt('.fc-fsay')).includes('70%'), 'funnel: biggest loss is at Signed up, 70%');
  await page.fill('.fc .fc-steps', 'A, 200\nB, 100'); await page.waitForTimeout(100);
  check((await txt('.fc-ftab')).includes('50%'), 'funnel: editing the steps changes the table');
  await page.click('.fc .fc-m[data-m="cohort"]'); await page.click('.fc .fc-cex'); await page.waitForTimeout(150);
  const t = await txt('.fc-ctab');
  check(t.includes('2026-01') && t.includes('2026-02') && t.includes('50%'), 'cohorts: example shows Jan and Feb cohorts with 50% retention');
  await page.selectOption('.fc .fc-unit', 'week'); await page.waitForTimeout(100);
  check((await txt('.fc-ctab')).includes('2026-01-05'), 'cohorts: weekly cohorts are labelled by their Monday');
};
