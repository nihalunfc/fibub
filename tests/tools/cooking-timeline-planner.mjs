// #T2199 Cooking timeline
export const path = '/everyday/cooking-timeline-planner/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/cooking-timeline-planner/`); await page.waitForTimeout(300);
  const t = async (c) => (await page.textContent(`.ctp .${c}`)).trim();
  // Serve 18:30: chicken 20+90+20 = 130 min -> start 16:20; beans cook 18:22
  check((await t('ctp-head')).startsWith('Start at 16:20 (2 h 10 min before you eat)'), 'cooking-timeline-planner: start 16:20, 2 h 10 min');
  const steps = await page.locator('.ctp .ctp-steps li').allTextContents();
  check(steps.length === 8 && steps[1].includes('Put in the oven at 200') && steps[3].includes('17:40'), 'cooking-timeline-planner: 8 steps, potatoes in at 17:40');
  check((await t('ctp-warn')).includes('Oven clash') && (await t('ctp-warn')).includes('17:40 to 18:10'), 'cooking-timeline-planner: oven clash 17:40 to 18:10 flagged');
  await page.fill('.ctp .ctp-tol', '25');
  check((await t('ctp-warn')) === '', 'cooking-timeline-planner: 25 degree tolerance clears the clash');
  await page.fill('.ctp .ctp-serve', '00:30');
  check((await t('ctp-head')).includes('(day before)'), 'cooking-timeline-planner: midnight serving starts the day before');
  // Nothing is saved unless the box is ticked
  check((await page.evaluate(() => localStorage.getItem('fibub-cooking-plan-v1'))) === null, 'cooking-timeline-planner: nothing stored by default');
  await page.check('.ctp .ctp-keep');
  check((await page.evaluate(() => localStorage.getItem('fibub-cooking-plan-v1'))) !== null, 'cooking-timeline-planner: ticking the box saves');
  await page.click('.ctp .ctp-clear');
  check((await page.evaluate(() => localStorage.getItem('fibub-cooking-plan-v1'))) === null, 'cooking-timeline-planner: Clear removes it');
  await page.locator('.ctp .ctp-rm').first().click(); await page.locator('.ctp .ctp-rm').first().click(); await page.locator('.ctp .ctp-rm').first().click();
  check((await t('ctp-head')).includes('Add at least one dish'), 'cooking-timeline-planner: no dishes gives a message');
};
