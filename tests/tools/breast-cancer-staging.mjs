// #T2228 Breast cancer staging (TNM)
export const path = '/science/breast-cancer-staging/';
export default async ({ page, check, BASE }) => {
  const R = '.bst ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(600);
  // 25 mm, 2 nodes with a 5 mm deposit: pT2 pN1a M0 = IIB.
  check((await txt('.bst-big')) === 'Stage IIB' && (await txt('.bst-tnm')) === 'pT2 pN1a M0', 'staging: T2 N1 is IIB');
  check((await page.textContent(R + 'td.on')) === 'IIB', 'staging: stage grid highlights the cell');
  await page.fill(R + '.bst-size', '15'); await page.fill(R + '.bst-dep', '1.5'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IB' && (await txt('.bst-tnm')) === 'pT1c pN1mi M0', 'staging: micrometastasis with T1 is IB');
  await page.fill(R + '.bst-ax', '0'); await page.fill(R + '.bst-dep', '0'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IA', 'staging: T1 N0 is IA');
  await page.fill(R + '.bst-ax', '12'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IIIC' && (await txt('.bst-tnm')).includes('pN3a'), 'staging: 10+ nodes is IIIC');
  await page.fill(R + '.bst-ax', '5'); await page.check(R + '.bst-skin'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IIIB' && (await txt('.bst-tnm')).startsWith('pT4b'), 'staging: skin involvement is T4b, IIIB');
  await page.uncheck(R + '.bst-skin'); await page.check(R + '.bst-m1'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IV', 'staging: M1 is IV');
  await page.uncheck(R + '.bst-m1'); await page.click(R + '.bst-mode button[data-m=c]'); await page.selectOption(R + '.bst-cn', 'cN2a'); await page.fill(R + '.bst-size', '60'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage IIIA' && (await txt('.bst-tnm')) === 'cT3 cN2a M0', 'staging: clinical T3 N2 is IIIA');
  await page.fill(R + '.bst-size', '0'); await page.check(R + '.bst-insitu'); await page.selectOption(R + '.bst-cn', 'cN0'); await page.waitForTimeout(300);
  check((await txt('.bst-big')) === 'Stage 0', 'staging: DCIS is stage 0');
};
