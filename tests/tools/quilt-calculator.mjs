// #T1624 Quilt calculator
export const path = '/everyday/quilt-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/quilt-calculator/`); await page.waitForTimeout(300);
  const t = async (s) => (await page.textContent(`.qc .${s}`)).trim();
  // 4 x 5 blocks of 12 in: 48 x 60; backing 56 x 68 -> seams across: 2 x 56 = 112 in = 3 1/8 yd; binding (216+12)/40 -> 6 strips = 15 in = 1/2 yd; twin batting
  check((await t('qc-top')).startsWith('Finished top: 48 in × 60 in'), 'quilt-calculator: 4x5 blocks of 12 in = 48 x 60');
  check((await t('qc-back')).startsWith('Backing: 3 1/8 yd') && (await t('qc-back')).includes('1 seam running across'), 'quilt-calculator: backing 56 x 68, 112 in = 3 1/8 yd');
  check((await t('qc-bind')).startsWith('Binding: 1/2 yd') && (await t('qc-bind')).includes('6 strips'), 'quilt-calculator: binding 228 in = 6 strips');
  check((await t('qc-batt')).includes('twin'), 'quilt-calculator: batting 56 x 68 -> twin size');
  await page.fill('.qc [data-k="bh"]', '10'); await page.fill('.qc [data-k="bw"]', '10'); await page.fill('.qc [data-k="sash"]', '2'); await page.fill('.qc [data-k="b1"]', '4');
  check((await t('qc-top')).startsWith('Finished top: 54 in × 66 in'), 'quilt-calculator: sashing 2 in and 4 in border -> 54 x 66');
  check((await t('qc-back')).startsWith('Backing: 3 1/2 yd') && (await t('qc-bind')).includes('7 strips'), 'quilt-calculator: backing 124 in = 3 1/2 yd, binding 7 strips');
  await page.selectOption('.qc [data-k="units"]', 'cm');
  check((await page.inputValue('.qc [data-k="bw"]')) === '25.4' && (await t('qc-top')).includes('137.2 cm'), 'quilt-calculator: cm mode converts, 54 in = 137.2 cm');
  await page.fill('.qc [data-k="cols"]', '0');
  check((await t('qc-say')).includes('whole number') && !(await page.textContent('.qc')).includes('NaN'), 'quilt-calculator: 0 blocks gives a message, no NaN');
};
