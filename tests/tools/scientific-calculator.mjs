// #T1119 Scientific calculator
export const path = '/everyday/scientific-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/scientific-calculator/`); await page.waitForTimeout(300);
  const r = async (e) => { await page.fill('.sc .sc-in', e); return (await page.textContent('.sc .sc-res')).trim(); };
  check((await page.textContent('.sc .sc-res')).trim() === '= 8.5', 'scientific-calculator: sin(30)+2^3 in degrees = 8.5');
  check((await r('2+3*4')) === '= 14' && (await r('-2^2')) === '= -4' && (await r('2^3^2')) === '= 512', 'scientific-calculator: precedence 14, -4, 512');
  check((await r('nCr(5,2)')) === '= 10' && (await r('nPr(5,2)')) === '= 20' && (await r('5!')) === '= 120', 'scientific-calculator: nCr 10, nPr 20, 5! = 120');
  check((await r('log(1000)+ln(e)')) === '= 4' && (await r('√(16)+2(3)')) === '= 10' && (await r('0.1+0.2')) === '= 0.3', 'scientific-calculator: logs, root, implicit multiply, 0.1+0.2');
  await page.click('.sc [data-mode="rad"]');
  check((await r('sin(pi/2)')) === '= 1' && (await r('acos(0)')).startsWith('= 1.5707963'), 'scientific-calculator: radians sin(pi/2) = 1, acos(0) = pi/2');
  await page.click('.sc [data-mode="deg"]');
  check((await r('sin(180)')) === '= 0' && (await r('acos(0)')) === '= 90', 'scientific-calculator: degrees sin(180) = 0 exactly, acos(0) = 90');
  await page.fill('.sc .sc-in', '1/0'); await page.press('.sc .sc-in', 'Enter');
  check((await page.textContent('.sc .sc-err')).includes('divide by zero') && !(await page.textContent('.sc')).includes('NaN'), 'scientific-calculator: 1/0 gives a message, no NaN');
  await page.fill('.sc .sc-in', ''); await page.click('.sc [data-v="7"]'); await page.click('.sc [data-v="×"]'); await page.click('.sc [data-v="6"]'); await page.click('.sc [data-v="="]');
  check((await page.textContent('.sc .sc-res')).trim() === '= 42' && (await page.locator('.sc .sc-hist li').count()) === 1, 'scientific-calculator: keypad 7 x 6 = 42, added to history');
  await page.click('.sc [data-m="m+"]');
  check((await page.textContent('.sc .sc-mv')).includes('42'), 'scientific-calculator: M+ keeps 42 in memory');
};
