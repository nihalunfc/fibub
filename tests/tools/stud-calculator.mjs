// #T2158 Stud calculator
export const path = '/everyday/stud-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/stud-calculator/`); await page.waitForTimeout(400);
  await page.evaluate(() => document.querySelectorAll('.tool-ui details').forEach((d) => (d.open = true)));
  const t = async (s) => (await page.textContent(`.sc ${s}`)).trim();
  // 20 ft, 8 ft, 16 in, 2 corners, 1 door 36 in, 1 window 36 in, 10% waste: 24 studs -> 27, cripples 6 -> 7, 6 plate boards, 4 header + 1 sill
  check((await t('.sc-studs')) === '27' && (await t('.sc-crip')) === '7' && (await t('.sc-plates')) === '6' && (await t('.sc-hdr')) === '5', 'stud-calculator: 20 ft wall -> 27 studs, 7 cripples, 6 plates, 5 header pieces');
  check((await t('.sc-say')).includes('91 ft') === false && (await t('.sc-steps')).includes('7 ft 7.5 in'), 'stud-calculator: stud length 7 ft 7.5 in (91.5 in)');
  await page.selectOption('.sc [data-k="sp"]', { index: 3 });
  check((await t('.sc-steps')).includes('= 11.'), 'stud-calculator: 24 in spacing gives 11 layout studs') ;
  await page.selectOption('.sc [data-k="sp"]', { index: 1 });
  await page.fill('.sc [data-k="nd"]', '0'); await page.fill('.sc [data-k="nw"]', '0'); await page.fill('.sc [data-k="cor"]', '0'); await page.fill('.sc [data-k="waste"]', '0');
  check((await t('.sc-studs')) === '16' && (await t('.sc-crip')) === '0', 'stud-calculator: plain 20 ft wall at 16 in = 16 studs');
  await page.selectOption('.sc [data-k="unit"]', 'met');
  check((await page.inputValue('.sc [data-k="len"]')) === '6', 'stud-calculator: metric defaults load');
  await page.fill('.sc [data-k="len"]', '0');
  check((await t('.sc-err')).includes('more than 0') && !(await page.textContent('.sc')).includes('NaN'), 'stud-calculator: zero length gives a message, no NaN');
};
