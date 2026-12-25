// #T1977 Data usage calculator
import { monthly, planFit, suggestPlan } from '../../src/lib/everyday/data-usage-calculator.ts';
export const path = '/everyday/data-usage-calculator/';
export default async ({ page, check, BASE }) => {
  const m = monthly({ hours: { 'video-hd': 1.5, music: 1, social: 1, browsing: 1, 'video-calls': 0.25 } });
  check(Math.abs(m.total - 152.85) < 1e-9 && Math.abs(m.perDay - 5.095) < 1e-9, 'data-usage-calculator: 1.5 h HD + extras = 152.85 GB over 30 days');
  check(monthly({ hours: { 'video-hd': 2 }, people: 3, days: 31 }).total === 2 * 3 * 3 * 31, 'data-usage-calculator: 2 h HD, 3 people, 31 days = 558 GB');
  check(planFit(90, 100).level === 'tight' && planFit(120, 100).level === 'over' && planFit(50, 100).level === 'ok' && planFit(5, 0).level === 'none', 'data-usage-calculator: plan fit levels');
  check(suggestPlan(40) === 50 && suggestPlan(41.6) === 50 && suggestPlan(42) === 75 && suggestPlan(5000) === null && suggestPlan(0) === 2, 'data-usage-calculator: plan suggestion keeps 20% spare');
  check(monthly({ hours: { 'video-hd': -4, music: NaN } }).total === 0, 'data-usage-calculator: negative and NaN hours count as 0');
  await page.goto(`${BASE}/everyday/data-usage-calculator/`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.duc .${c}`)).trim();
  check((await t('duc-total')) === 'About 152.9 GB a month' && (await t('duc-fit')).includes('61%'), 'data-usage-calculator: default shows 152.9 GB and 61% of 250 GB');
  await page.fill('.duc [data-h="video-4k"]', '4');
  check((await t('duc-total')).includes('1,000') === false && (await t('duc-total')).includes('GB a month') && (await t('duc-fit')).includes('Over'), 'data-usage-calculator: 4 h of 4K goes over the plan');
  await page.fill('.duc [data-h="video-4k"]', '30');
  check((await t('duc-total')) === 'Check the numbers' && !(await page.textContent('.duc')).includes('NaN'), 'data-usage-calculator: 30 hours a day gives a message, no NaN');
  await page.fill('.duc [data-h="video-4k"]', '0'); await page.fill('.duc [data-g="video-hd"]', '1'); await page.fill('.duc [data-k="people"]', '2');
  check((await t('duc-total')) === 'About 125.7 GB a month' && (await t('duc-day')).includes('2 people'), 'data-usage-calculator: edited 1 GB/h HD for 2 people');
};
