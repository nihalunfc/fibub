// #T2194 Climbing grade converter
export const path = '/everyday/climbing-grade-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/climbing-grade-converter/`); await page.waitForTimeout(300);
  const li = async () => (await page.locator('.cg .cg-list li').allTextContents()).join(' | ');
  check((await li()).includes('YDS5.10d') && (await li()).includes('UIAAVII'), 'climbing: French 6b -> YDS 5.10d, UIAA VII');
  await page.selectOption('.cg [data-k="grade"]', '7a');
  check((await li()).includes('YDS5.11d') && (await li()).includes('Ewbank25'), 'climbing: French 7a -> 5.11d, Ewbank 25');
  await page.selectOption('.cg [data-k="sys"]', 'yds'); await page.selectOption('.cg [data-k="grade"]', '5.12a');
  check((await li()).includes('French7a+'), 'climbing: YDS 5.12a -> French 7a+');
  await page.selectOption('.cg [data-k="sys"]', 'uiaa'); await page.selectOption('.cg [data-k="grade"]', 'XII+');
  check((await li()).includes('French9a to 9a+'), 'climbing: UIAA XII+ covers French 9a to 9a+ (a range, not one grade)');
  await page.selectOption('.cg [data-k="kind"]', 'boulder');
  check((await page.textContent('.cg .cg-main')).includes('Fontainebleau'), 'climbing: bouldering mode starts in Font');
  await page.selectOption('.cg [data-k="grade"]', '7A');
  check((await li()).includes('V-scaleV6'), 'climbing: Font 7A -> V6');
  await page.selectOption('.cg [data-k="sys"]', 'v'); await page.selectOption('.cg [data-k="grade"]', 'V4');
  check((await li()).includes('Fontainebleau6B to 6B+'), 'climbing: V4 -> Font 6B to 6B+');
  check((await page.textContent('.cg .cg-say')).includes('Approximate'), 'climbing: says approximate');
};
