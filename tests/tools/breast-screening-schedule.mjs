// #T2232 Breast screening schedule
export const path = '/science/breast-screening-schedule/';
export default async ({ page, check, BASE }) => {
  const R = '.bss ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  check((await txt('.bss-big')) === 'Mammogram every 2 years, ages 40 to 74' && (await txt('.bss-now')).startsWith('At 44 you are in the screening ages'), 'screening: US 40 to 74 every 2 years');
  check((await page.locator(R + '.bss-list li').count()) === 16 && (await page.textContent(R + '.bss-list li')) === 'Age 44', 'screening: ages 44, 46 ... 74');
  await page.fill(R + '.bss-last', '2026-03-10'); await page.waitForTimeout(200);
  check((await txt('.bss-due')).includes('2028'), 'screening: next due in 2028');
  await page.selectOption(R + '.bss-c', 'uk'); await page.waitForTimeout(200);
  check((await txt('.bss-now')).includes('starts at 50: in 6 years'), 'screening: UK starts at 50');
  await page.selectOption(R + '.bss-c', 'in'); await page.waitForTimeout(200);
  check((await txt('.bss-big')).startsWith('Clinical breast examination every 5 years'), 'screening: India clinical breast examination');
  await page.check(R + '.bss-gene'); await page.waitForTimeout(200);
  check(await page.isVisible(R + '.bss-high') && (await txt('.bss-high')).includes('MRI'), 'screening: high-risk note');
  await page.fill(R + '.bss-age', 'x'); await page.waitForTimeout(200);
  check((await txt('.bss-err')).includes('whole years'), 'screening: bad age message');
};
