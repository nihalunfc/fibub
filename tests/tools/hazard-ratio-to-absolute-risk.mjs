// #T2224 Hazard ratio to absolute risk
export const path = '/science/hazard-ratio-to-absolute-risk/';
export default async ({ page, check, BASE }) => {
  const R = '.hra ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(600);
  check((await txt('.hra-med')).includes('not medical advice'), 'hr-abs: medical line');
  // 0.80 ^ 0.75 = 0.8459: 4.6 points better, NNT 22 (CI: HR 0.62 -> 87.1 %, HR 0.91 -> 81.6 %).
  check((await txt('.hra-big')) === '80.0 % → 84.6 % event-free at 5 years', 'hr-abs: treated survival');
  { const f = await txt('.hra-facts'); check(f.includes('84.6 % (81.6 % to 87.1 %)') && f.includes('4.6 points') && f.includes('Number needed to treat22'), 'hr-abs: interval and NNT'); }
  check((await page.locator(R + '.hra-icons i.ok').count()) === 5 && (await page.locator(R + '.hra-icons i.ev').count()) === 15, 'hr-abs: 100 dots (15 either way, 5 avoided)');
  check((await txt('.hra-imp')) === 'HR ≈ 0.749', 'hr-abs: implied HR from two survival values');
  await page.fill(R + '.hra-hr', '1.3'); await page.fill(R + '.hra-lo', ''); await page.fill(R + '.hra-hi', ''); await page.waitForTimeout(400);
  check((await txt('.hra-facts')).includes('Number needed to harm') && (await txt('.hra-plain')).includes('fewer'), 'hr-abs: harm when HR above 1');
  await page.fill(R + '.hra-s0', '100'); await page.waitForTimeout(400);
  check((await txt('.hra-err')).includes('between 0 and 100'), 'hr-abs: bad survival message');
};
