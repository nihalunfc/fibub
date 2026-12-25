// #T2377 tax-document-checklist
export const path = '/money/tax-document-checklist/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.tdc .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.tdc ${s}`)).trim(), all = () => page.textContent('.tdc .ft-report');
  check((await t('.ft-big')) === '4 things to gather' && (await all()).includes('T4 slip'), 'tax: Canada with a job, 4 papers');
  await page.check('.tdc .ft-tick >> nth=1'); await page.check('.tdc [data-k="s-self"]'); check((await all()).includes('T2125') && (await page.isChecked('.tdc .ft-tick >> nth=1')), 'tax: self-employed adds T2125, ticks stay');
  await page.selectOption('.tdc [data-k="country"]', 'usa'); check((await all()).includes('W-2') && (await all()).includes('1099-NEC'), 'tax: USA');
  await page.selectOption('.tdc [data-k="country"]', 'india'); check((await all()).includes('Form 130 (was Form 16)'), 'tax: India new form number');
  await page.selectOption('.tdc [data-k="country"]', 'uk'); await page.check('.tdc [data-k="s-health"]'); check((await all()).includes('P60') && (await all()).includes('Nothing extra to gather for: I had medical costs'), 'tax: UK, medical adds nothing');
  check(!(await page.textContent('.tdc .ft-out')).includes('NaN'), 'tax-document-checklist: no NaN');
};
