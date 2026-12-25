// #T2227 Breast pathology report explainer
export const path = '/science/breast-pathology-report/';
export default async ({ page, check, BASE }) => {
  const R = '.bpr ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(600);
  check((await txt('.bpr-med')).includes('not medical advice'), 'pathology: medical line');
  // ER 90, PR 40, HER2 1+, Ki-67 12 %: Luminal A-like, HER2-low.
  check((await txt('.bpr-big')) === 'Luminal A-like', 'pathology: example is Luminal A-like');
  check((await txt('.bpr-tab')).includes('HER2-low'), 'pathology: HER2 1+ is HER2-low');
  await page.fill(R + '.bpr-ki', '35'); await page.waitForTimeout(300);
  check((await txt('.bpr-big')) === 'Luminal B-like (HER2-negative)', 'pathology: high Ki-67 makes Luminal B-like');
  await page.selectOption(R + '.bpr-ihc', '2+'); await page.waitForTimeout(300);
  check((await txt('.bpr-big')).startsWith('Waiting for the HER2 ISH'), 'pathology: IHC 2+ waits for ISH');
  await page.selectOption(R + '.bpr-ish', 'yes'); await page.fill(R + '.bpr-ratio', '2.6'); await page.fill(R + '.bpr-copies', '6.1'); await page.waitForTimeout(300);
  check((await txt('.bpr-big')) === 'Luminal B-like (HER2-positive)' && (await txt('.bpr-tab')).includes('ISH group 1'), 'pathology: ISH group 1 is HER2-positive');
  await page.fill(R + '.bpr-er', '0'); await page.fill(R + '.bpr-pr', '0'); await page.selectOption(R + '.bpr-ish', 'no'); await page.selectOption(R + '.bpr-ihc', '0'); await page.waitForTimeout(300);
  check((await txt('.bpr-big')) === 'Triple negative' && (await txt('.bpr-qs')).includes('BRCA'), 'pathology: triple negative with BRCA question');
  await page.fill(R + '.bpr-er', '5'); await page.waitForTimeout(300);
  check((await txt('.bpr-big')).startsWith('ER-low positive'), 'pathology: ER 5 % is ER-low');
  await page.selectOption(R + '.bpr-grade', 'parts'); await page.fill(R + '.bpr-g1', '3'); await page.fill(R + '.bpr-g2', '3'); await page.fill(R + '.bpr-g3', '3'); await page.waitForTimeout(300);
  check((await txt('.bpr-tab')).includes('Grade 3 (scores add up to 9)'), 'pathology: Nottingham grade from 3 scores');
  await page.fill(R + '.bpr-pos', '5'); await page.waitForTimeout(300);
  check((await txt('.bpr-err')).includes('no more than the nodes examined'), 'pathology: nodes message');
};
