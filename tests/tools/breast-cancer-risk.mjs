// #T2230 Breast cancer risk (Gail model). Values checked against the NCI's BCRA R package (see tests/sci-tools/breast-cancer-risk.mjs).
export const path = '/science/breast-cancer-risk/';
export default async ({ page, check, BASE }) => {
  const R = '.gail ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  // 40, White, menarche 12-13, first birth 20-24 (22), one relative, one biopsy without atypia: BCRA gives 1.6824704 %.
  await page.fill(R + '.gail-age', '40'); await page.selectOption(R + '.gail-fb', '22'); await page.selectOption(R + '.gail-rel', '1'); await page.selectOption(R + '.gail-bx', '1'); await page.selectOption(R + '.gail-hyp', '0'); await page.waitForTimeout(300);
  check((await txt('.gail-big')) === '1.7 % over the next 5 years', 'gail: BCRA reference woman (1.68 %)');
  check((await txt('.gail-facts')).includes('Average woman, 5 years0.6 %') && (await txt('.gail-note')).includes('above that line'), 'gail: average 0.58 % and the 1.67 % line');
  // 45, White, menarche under 12, first birth 30+, two relatives, two biopsies with atypia: 13.21 %.
  await page.fill(R + '.gail-age', '45'); await page.selectOption(R + '.gail-men', '11'); await page.selectOption(R + '.gail-fb', '30'); await page.selectOption(R + '.gail-rel', '2'); await page.selectOption(R + '.gail-bx', '2'); await page.selectOption(R + '.gail-hyp', '1'); await page.waitForTimeout(300);
  check((await txt('.gail-big')) === '13.2 % over the next 5 years', 'gail: high-risk reference woman (13.21 %)');
  check((await page.locator(R + '.gail-icons i.you').count()) > 0, 'gail: dots drawn');
  await page.check(R + '.gail-x3'); await page.waitForTimeout(200);
  check(await page.isVisible(R + '.gail-stop') && await page.isHidden(R + '.gail-out'), 'gail: BRCA carriers are told the model does not fit');
  await page.uncheck(R + '.gail-x3'); await page.fill(R + '.gail-age', '30'); await page.waitForTimeout(200);
  check((await txt('.gail-err')).includes('35 to 85'), 'gail: age range message');
};
