// #T1894 Nanoindentation
export const path = '/science/nanoindentation/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/nanoindentation/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.ni ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  check((await t('.ni-verdict')).includes('E = 88.58 GPa') && (await t('.ni-verdict')).includes('H = 3.09 GPa'), 'nano: the example gives E 88.58 GPa and H 3.089 GPa');
  check((await t('.ni-tab')).includes('Contact stiffness') && (await t('.ni-tab')).includes('Creep during hold'), 'nano: table has stiffness and creep');
  await page.selectOption('.ni .ni-tip', 'cube'); await wait();
  check((await t('.ni-verdict')).includes('H = 0.') === false && !(await t('.ni-verdict')).includes('H = 3.09 '), 'nano: choosing a cube corner tip changes hardness');
  await page.selectOption('.ni .ni-tip', 'berkovich'); await wait();
  check((await t('.ni-ngres')).includes('H0 = 3.9') && (await t('.ni-ngres')).includes('h* = 12'), 'nano: Nix-Gao example H0 3.97 GPa, h* about 125 nm');
  check((await t('.ni-dverdict')).includes('Er = 84.49 GPa') && (await t('.ni-dtab')).includes('87.37'), 'nano: S and hc shortcut gives Er 84.49 GPa and Er 87.37 at beta 1');
  await page.fill('.ni .ni-in', 'hello'); await wait(900);
  check((await t('.ni-err')).includes('could not find enough rows'), 'nano: text without numbers gives a friendly message');
  await page.click('.ni .ni-ex'); await wait(1200);
  await page.fill('.ni .ni-lo', '99'); await wait(900);
  check((await t('.ni-err')).length > 5, 'nano: an impossible unloading range is explained');
  await page.fill('.ni .ni-lo', '20'); await wait(900);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ni .ni-csv')]); const f = OUT + 'nano.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r.length > 90 && r[0].includes('depth_nm'), 'nano: corrected curve CSV downloads'); }
};
