// #T2233 Risk icon array maker
export const path = '/science/risk-icon-array/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.ria ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  // 20 % against 15 %: 5 fewer in 100, a 25 % relative reduction.
  check((await txt('.ria-plain')).includes('5 fewer in 100 (5.0 percentage points)') && (await txt('.ria-plain')).includes('25 % lower'), 'icon array: absolute and relative sentence');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.ria-svg')]); const f = OUT + 'ia.svg'; await d.saveAs(f); const s = readFileSync(f, 'utf8'); check(s.startsWith('<svg') && (s.match(/<path/g) || []).length === 200 && (s.match(/fill="#D55E00"/g) || []).length === 20 && (s.match(/fill="#0072B2"/g) || []).length === 15, 'icon array: SVG with 200 people, 20 and 15 filled'); }
  await page.selectOption(R + '.ria-n', '1000'); await page.locator(R + '.ria-p').nth(1).fill('3 in 1000'); await page.locator(R + '.ria-p').nth(0).fill('0.006'); await page.waitForTimeout(300);
  check((await txt('.ria-plain')).startsWith('Without treatment: 6 in 1000') && (await txt('.ria-plain')).includes('3 fewer in 1000'), 'icon array: per 1000 and "x in N" input');
  await page.locator(R + '.ria-p').nth(0).fill('150 %'); await page.waitForTimeout(300);
  check((await txt('.ria-err')).includes('Group 1'), 'icon array: bad risk message');
};
