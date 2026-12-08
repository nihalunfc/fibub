// #T1871 Average calculator
export const path = '/everyday/average-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/average-calculator/`); await page.waitForTimeout(400);
  const card = async (i) => (await page.textContent(`.avg .avg-cards li:nth-child(${i}) b`)).trim();
  check((await card(1)) === '16.571429' && (await card(2)) === '15' && (await card(3)) === '8' && (await card(4)) === '38', 'average: 4 8 8 15 16 23 42 -> mean 16.571429, median 15, mode 8, range 38');
  check((await page.textContent('.avg .avg-ol')).includes('116 ÷ 7'), 'average: working shows 116 ÷ 7');
  await page.fill('.avg [data-k="nums"]', '1, 2\n3; 10');
  check((await card(1)) === '4' && (await card(2)) === '2.5' && (await card(3)) === 'none', 'average: 1,2,3,10 -> mean 4, median 2.5 (even count), no mode');
  await page.fill('.avg [data-k="nums"]', '5 abc 7');
  check((await card(1)) === '6' && (await page.textContent('.avg .avg-err')).includes('abc'), 'average: junk word is skipped and named');
  await page.fill('.avg [data-k="nums"]', '');
  check((await page.textContent('.avg .avg-err')).includes('Type or paste') && !(await page.textContent('.avg')).includes('NaN'), 'average: empty input gives a message, no NaN');
  check((await page.textContent('.avg .avg-wbig')).includes('66') && (await page.textContent('.avg .avg-caution')).includes('plain average of these values is 75'), 'average: weighted 90x200 + 60x800 = 66 and the caution shows plain mean 75');
  await page.fill('.avg [data-k="wts"]', '1');
  check((await page.textContent('.avg .avg-werr')).includes('need to match'), 'average: mismatched weights give a message');
};
