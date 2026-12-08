// #T1571 Bubble level
export const path = '/everyday/bubble-level/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bubble-level/`); await page.waitForTimeout(300);
  check((await page.innerText('.bl')).includes('needs a phone'), 'bubble-level: desktop message says it needs a phone');
  check(await page.isVisible('.bl .bl-circle'), 'bubble-level: flat circle shown');
  await page.click('.bl [data-mode="edge"]');
  check(await page.isVisible('.bl .bl-tube') && !(await page.isVisible('.bl .bl-circle')), 'bubble-level: edge mode shows the tube');
  await page.selectOption('.bl .bl-unit', 'mm');
  check((await page.inputValue('.bl .bl-unit')) === 'mm', 'bubble-level: unit switch works');
};
