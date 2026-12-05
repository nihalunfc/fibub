// #T1093 Gitignore maker
export const path = '/everyday/gitignore-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/gitignore-generator/`); await page.waitForTimeout(400);
  const O = () => page.inputValue('.gi .gi-out');
  const o = await O();
  check(o.startsWith('# Node.js\nnode_modules/') && o.includes('# macOS\n.DS_Store') && o.includes('# Secrets and .env files\n.env'), 'gitignore-generator: default list has Node, macOS, secrets');
  check(!o.includes('__pycache__'), 'gitignore-generator: Python not ticked, not included');
  await page.check('.gi-chip input[value="python"]'); await page.check('.gi-chip input[value="java"]');
  const o2 = await O();
  check(o2.includes('__pycache__/') && o2.includes('*.class') && (o2.match(/^build\/$/gm) || []).length === 1, 'gitignore-generator: Python and Java added, shared build/ listed once');
  await page.uncheck('.gi .gi-com');
  check(!(await O()).includes('# '), 'gitignore-generator: comments can be turned off');
  await page.fill('.gi .gi-extra', 'notes.txt\nnode_modules/\n/scratch/');
  const o3 = await O();
  check(o3.includes('notes.txt') && o3.includes('/scratch/') && (o3.match(/node_modules\//g) || []).length === 1, 'gitignore-generator: own rules added, duplicates dropped');
  for (const c of await page.$$('.gi-chip input:checked')) await c.uncheck();
  await page.fill('.gi .gi-extra', '');
  check((await O()) === '' && (await page.textContent('.gi .gi-say')).includes('Tick at least one'), 'gitignore-generator: nothing ticked gives a message');
};
