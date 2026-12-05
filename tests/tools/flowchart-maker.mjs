// #T1237 Flowchart maker
export const path = '/documents/flowchart-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/flowchart-maker/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.flc .${s}`)).trim();
  check((await page.locator('.flc svg g.node').count()) === 5 && (await page.locator('.flc svg g.node.dec').count()) === 1 && (await page.locator('.flc svg g.node.term').count()) === 2 && (await t('flc-say')).startsWith('5 shapes (1 decision), 5 arrows'), 'flowchart-maker: sample gives 5 shapes: 2 start/end, 1 decision, 2 steps; 5 arrows');
  check((await page.locator('.flc svg').innerHTML()).includes('>yes<') && (await page.locator('.flc svg').innerHTML()).includes('>no<'), 'flowchart-maker: branch labels yes and no are drawn');
  await page.fill('.flc [data-k="t"]', 'Start -> A -> B? -> yes: C -> D\nB? -> no: A\nD -> End');
  check((await t('flc-warn')).includes('loop arrow'), 'flowchart-maker: a loop back to A is reported and drawn');
  await page.fill('.flc [data-k="t"]', 'A -> A');
  check((await t('flc-warn')).includes('points to itself') && (await page.locator('.flc svg g.node').count()) === 1, 'flowchart-maker: a step pointing at itself is skipped with a message');
  await page.click('.flc [data-a="ex"]');
  check((await page.locator('.flc svg g.node').count()) === 9 && (await t('flc-say')).includes('(2 decisions)'), 'flowchart-maker: bigger example has 9 shapes and 2 decisions');
  const dl = page.waitForEvent('download'); await page.click('.flc [data-a="png"]');
  const d = await dl; const fs = await import('node:fs'); const b = fs.readFileSync(await d.path());
  check(b[1] === 0x50 && b[2] === 0x4e && d.suggestedFilename() === 'flowchart.png', 'flowchart-maker: PNG download is a real PNG');
  await page.fill('.flc [data-k="t"]', '   ');
  check((await t('flc-say')).includes('at least one step') && !(await page.textContent('.flc')).includes('NaN'), 'flowchart-maker: empty input gives a message');
};
