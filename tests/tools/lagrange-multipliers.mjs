// #T1395 Lagrange multipliers
export const path = '/science/lagrange-multipliers/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/lagrange-multipliers/`); await page.waitForTimeout(1500);
  const t = async (s) => (await page.innerText(`.lm ${s}`)).replace(/\s+/g, ' ');
  const ex = async (label) => { await page.selectOption('.lm .lm-ex', { label }); await page.waitForTimeout(900); };
  check((await t('.lm-status')).includes('Best found') && (await t('.lm-tbl tbody')).includes('1 1 2 2'), 'lagrange-multipliers: x^2+y^2 on x+y=2 gives (1,1), f = 2, lambda = 2');
  await ex('Product on a circle (a maximum and a minimum)');
  check((await page.locator('.lm .lm-tbl:not(.lm-tbl3) tbody tr').count()) === 4, 'lagrange-multipliers: xy on a circle has 4 points');
  await ex('Shadow price: a budget (xy on 2x+y=c)');
  check((await t('.lm-lam')).includes('2.5'), 'lagrange-multipliers: budget lambda = 2.5');
  await ex('Inequality (inactive): the best point is inside');
  check((await t('.lm-tbl tbody')).includes('inactive'), 'lagrange-multipliers: inactive constraint recognised');
  await ex('Broken: a cusp where ∇g = 0');
  check((await t('.lm-warn')).includes('∇g = 0'), 'lagrange-multipliers: cusp is warned about');
  await ex('Broken: unbounded (xy = 1)');
  check((await t('.lm-warn')).includes('unbounded'), 'lagrange-multipliers: unbounded problem is flagged');
  await ex('Broken: the constraint has no points');
  check((await t('.lm-status')).includes('No constraint curve'), 'lagrange-multipliers: empty constraint is explained');
  check((await t('.lm-tbl3 tbody')).includes('1 1 1 1 1'), 'lagrange-multipliers: 3 variables, xyz on x+y+z=3 gives (1,1,1)');
  await page.fill('.lm .lm-f', 'q+1'); await page.waitForTimeout(600);
  check((await t('.lm-err')).includes('"q"') && !(await page.textContent('.lm')).includes('NaN'), 'lagrange-multipliers: unknown letter gives a friendly message, no NaN');
};
