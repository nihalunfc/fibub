// #T1346 Equivalence test
export const path = '/science/equivalence-test/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/equivalence-test/`); await page.waitForTimeout(1500);
  const t = async (s) => (await page.textContent(`.eq ${s}`)).trim();
  check((await t('.eq-big')) === 'Equivalent: TOST p = 0.0444' && (await t('.eq-tab')).includes('1.78') && (await t('.eq-tab')).includes('−3.306'), 'equivalence-test: Welch example t = 1.78 and -3.306, TOST p = 0.0444');
  check((await t('.eq-facts')).includes('−0.48764 to 0.18764'), 'equivalence-test: 90 % interval -0.48764 to 0.18764');
  check((await t('.eq-smallest')).includes('±0.4876') && (await t('.eq-smallest')).includes('d = ±1.012') && (await t('.eq-facts')).includes('Smallest margin, data units'), 'equivalence-test: smallest margin the data support is ±0.4876 (d = ±1.012)');
  // Tighter margin: not equivalent
  await page.fill('.eq .eq-margin', '0.4'); await page.waitForTimeout(500);
  check((await t('.eq-big')).startsWith('Equivalence not shown'), 'equivalence-test: margin 0.4 no longer equivalent');
  // Hand-derived summary example: two groups of 50, means 5.2 and 5.0, SD 1, Student, margin 0.5: t = 3.5 and -1.5
  await page.selectOption('.eq .eq-src', 'sum'); await page.selectOption('.eq .eq-welch', '0'); await page.fill('.eq .eq-margin', '0.5'); await page.waitForTimeout(600);
  check((await t('.eq-tab')).includes('3.5') && (await t('.eq-tab')).includes('−1.5') && (await t('.eq-tab')).includes('98') && (await t('.eq-big')) === 'Equivalence not shown: TOST p = 0.0684', 'equivalence-test: summary data t = 3.5 and -1.5, df 98, TOST p = 0.0684');
  await page.selectOption('.eq .eq-alpha', '0.1'); await page.waitForTimeout(500);
  check((await t('.eq-big')).startsWith('Equivalent'), 'equivalence-test: same data is equivalent at alpha 0.10');
  // Non-inferiority uses one bound
  await page.selectOption('.eq .eq-alpha', '0.05'); await page.selectOption('.eq .eq-kind', 'noninf-lower'); await page.waitForTimeout(600);
  check((await t('.eq-big')).startsWith('Non-inferior') && (await page.locator('.eq .eq-tab tbody tr').count()) === 1, 'equivalence-test: non-inferiority has one test and passes (lower limit above -0.5)');
  check((await t('.eq-smallest')).includes('lower margin the data support is'), 'equivalence-test: non-inferiority names the side of the smallest margin');
  // Edge: bounds the wrong way round / zero margin
  await page.selectOption('.eq .eq-kind', 'equivalence'); await page.fill('.eq .eq-margin', '0'); await page.waitForTimeout(500);
  check((await t('.eq-err')).includes('margin above 0') && !(await page.textContent('.eq')).includes('NaN'), 'equivalence-test: margin 0 gives a friendly message');
};
