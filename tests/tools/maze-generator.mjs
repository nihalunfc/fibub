// #T1586 Maze generator
export const path = '/everyday/maze-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/maze-generator/`); await page.waitForTimeout(300);
  const data = () => page.$eval('.mz .mz-canvas', (c) => c.toDataURL());
  await page.fill('.mz .mz-seed', 'hello');
  const a = await data();
  check((await page.innerText('.mz .mz-info')).includes('20 x 20 cells, seed "hello"'), 'maze: info shows size and typed seed');
  await page.fill('.mz .mz-seed', 'other'); const b = await data();
  await page.fill('.mz .mz-seed', 'hello');
  check(a !== b && (await data()) === a, 'maze: typed seed reproduces the same maze, another seed differs');
  await page.check('.mz .mz-sol');
  check((await data()) !== a, 'maze: show solution changes the drawing');
  await page.selectOption('.mz .mz-level', 'easy');
  check((await page.innerText('.mz .mz-info')).includes('10 x 10 cells') && (await page.inputValue('.mz .mz-w')) === '10', 'maze: easy level is 10 x 10');
  await page.click('.mz .mz-new');
  check((await page.inputValue('.mz .mz-seed')) !== 'hello', 'maze: New maze gives a new seed');
};
