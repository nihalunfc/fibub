// #T1117 Period tracker
import { analyse } from '../../src/lib/everyday/period.ts';
import { diffDays } from '../../src/lib/everyday/pregnancy.ts';
export const path = '/everyday/period-tracker/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Bull et al. (2019) cycle data (blog: real-world-menstrual-cycles-luteal-phase-12-4-days-ovulation-later-than-day-14-rule)
  const a30 = analyse([{ start: '2026-01-01', days: 4 }, { start: '2026-01-31', days: 4 }, { start: '2026-03-02', days: 4 }, { start: '2026-04-01', days: 4 }]), n30 = a30.next[0];
  check(a30.avgCycle === 30 && n30.start === '2026-05-01' && diffDays('2026-04-01', n30.ovulation) === 16 && n30.fertileFrom === '2026-04-12' && n30.fertileTo === '2026-04-18', 'period-tracker: (no browser) 30-day cycles from 1 Apr -> next 1 May, ovulation day 16 (cycle - 14), window 12 to 18 Apr');
  check(diffDays(n30.fertileFrom, n30.fertileTo) + 1 === 7, 'period-tracker: (no browser) fertile window is 7 days (5 before ovulation, ovulation day, day after)');
  check(analyse([{ start: '2026-01-01', days: 4 }, { start: '2026-01-26', days: 4 }, { start: '2026-02-28', days: 4 }]).irregular && !a30.irregular, 'period-tracker: (no browser) cycles 25 and 33 (spread 8) flagged irregular, steady 30s not');
  if (!page) return;
  await page.goto(`${BASE}/everyday/period-tracker/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.pt ${s}`)).trim();
  const add = async (d, len = '5') => { await page.fill('.pt [data-k="date"]', d); await page.fill('.pt [data-k="len"]', len); await page.click('.pt .pt-add'); };
  check((await t('.pt-big')).includes('Add your first period'), 'period-tracker: empty state prompts');
  await add('2026-01-01'); await add('2026-01-29'); await add('2026-02-28', '4');
  // cycles 28 and 30 -> average 29; period (5+5+4)/3 = 4.7 -> 5
  check((await t('.pt-big')) === 'Average cycle 29.0 days · period 5 days', 'period-tracker: cycles 28 and 30 average 29.0 days');
  const rows = await page.locator('.pt .pt-tbl tbody tr').allTextContents();
  // next start 2026-02-28 + 29 = 2026-03-29; ovulation 2026-03-15; fertile 10 Mar to 16 Mar
  check(rows.length === 3 && rows[0].includes('29 Mar 2026') && rows[0].includes('10 Mar to 16 Mar') && rows[1].includes('27 Apr 2026'), 'period-tracker: next periods 29 Mar, 27 Apr and fertile window 10 to 16 Mar');
  check((await page.locator('.pt .pt-list li').count()) === 3, 'period-tracker: three periods listed');
  await add('2026-01-01');
  check((await t('.pt-msg')).includes('already'), 'period-tracker: duplicate date refused');
  await add('2999-01-01');
  check((await t('.pt-msg')).includes('future'), 'period-tracker: future date refused');
  // nothing stored unless ticked
  check((await page.evaluate(() => localStorage.getItem('fibub-period-v1'))) === null && !(await page.isChecked('.pt [data-k="keep"]')), 'period-tracker: nothing stored by default, box unticked');
  await page.check('.pt [data-k="keep"]');
  check((await page.evaluate(() => JSON.parse(localStorage.getItem('fibub-period-v1')).length)) === 3, 'period-tracker: ticking the box saves 3 periods');
  await page.click('.pt .pt-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-period-v1'))) === null && (await page.locator('.pt .pt-list li').count()) === 0, 'period-tracker: Clear empties list and storage');
};
