// #T1217 Paver calculator
export const path = '/everyday/paver-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/paver-calculator/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.pvc .${s}`)).trim();
  const f = (k, v) => page.fill(`.pvc [data-k="${k}"]`, v);
  // 12 x 10 ft = 120 sq ft, 6x9 in paver + 1/8 in joint = 0.38814 sq ft: 309 exact, +5% = 325
  check((await t('pvc-main')) === '325 pavers for 120 sq ft' && (await t('pvc-l5')).includes('309 pavers'), 'paver-calculator: 120 sq ft of 6x9 in pavers = 325 (309 exact)');
  check((await t('pvc-l6')).includes('48 cu ft') && (await t('pvc-l6')).includes('1.78 cu yd') && (await t('pvc-l6')).includes('96 bags'), 'paver-calculator: gravel 48 cu ft, 1.78 cu yd, 96 bags');
  check((await t('pvc-l7')).includes('10 cu ft') && (await t('pvc-l8')).includes('44 ft'), 'paver-calculator: sand 10 cu ft, edging 44 ft');
  await page.selectOption('.pvc [data-k="pat"]', '2');
  check((await page.inputValue('.pvc [data-k="waste"]')) === '10' && (await t('pvc-main')).startsWith('341 pavers'), 'paver-calculator: herringbone 10% -> 341');
  await page.selectOption('.pvc [data-k="shape"]', 'circle'); await f('a', '10');
  check((await t('pvc-main')).includes('78.5 sq ft') && (await t('pvc-l8')).includes('31.4 ft'), 'paver-calculator: 10 ft circle = 78.5 sq ft, edging 31.4 ft');
  await page.selectOption('.pvc [data-k="shape"]', 'tri'); await f('a', '3'); await f('b', '4'); await f('c', '5');
  check((await t('pvc-main')).includes('6 sq ft'), 'paver-calculator: 3-4-5 triangle = 6 sq ft');
  await f('c', '9');
  check((await t('pvc-main')).includes('cannot make a triangle'), 'paver-calculator: impossible triangle gives a message');
  await page.selectOption('.pvc [data-k="shape"]', 'rect'); await f('a', '-3');
  check((await t('pvc-main')).includes('above 0') && !(await page.textContent('.pvc')).includes('NaN'), 'paver-calculator: negative size gives a message');
};
