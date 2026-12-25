// #T1427 OEE calculator
export const path = '/everyday/oee-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/oee-calculator/`); await page.waitForTimeout(300);
  check((await page.textContent('.oc .oc-main')).includes('OEE 69.3%'), 'oee-calculator: worked example is 69.3%');
  check((await page.textContent('.oc .oc-parts')).includes('Availability 87.5%'), 'oee-calculator: availability 87.5%');
  await page.fill('.oc [data-k=downtime]', '0'); await page.waitForTimeout(100);
  check((await page.textContent('.oc .oc-parts')).includes('Availability 100%'), 'oee-calculator: no downtime gives 100% availability');
  check((await page.textContent('.oc .oc-rel')).includes('MTBF 180 h') && (await page.textContent('.oc .oc-rel')).includes('97.3%'), 'oee-calculator: MTBF 180 h, availability 97.3%');
  await page.fill('.oc [data-k=fails]', '0'); await page.waitForTimeout(100);
  check((await page.textContent('.oc .oc-rel')).includes('at least 1'), 'oee-calculator: zero failures asks for a number');
};
