// #T1541 Bra size
export const path = '/everyday/bra-size/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/bra-size/`); await page.waitForTimeout(400);
  const row = async (n) => (await page.locator('.bs .bs-res tr', { hasText: n }).first().locator('td').nth(1).textContent()).trim();
  check((await row('UK')) === '30E' && (await row('US')) === '30DDD/F' && (await row('EU')) === '65F' && (await row('Australia')) === '8E', 'bra-size: 76/92 cm -> UK 30E, US 30DDD/F, EU 65F, AU 8E');
  check((await page.textContent('.bs .bs-sis')).includes('28F or 32DD'), 'bra-size: sister sizes 28F and 32DD');
  await page.selectOption('.bs .bs-unit', 'in');
  check((await row('UK')) === '30E', 'bra-size: switching to inches keeps the same size');
  await page.fill('.bs .bs-under', '34'); await page.fill('.bs .bs-bust', '38');
  check((await row('UK')) === '34D' && (await row('EU')) === '75D' && (await row('Australia')) === '12D', 'bra-size: 34/38 in -> 34D, EU 75D, AU 12D');
  await page.fill('.bs .bs-under', '32'); await page.fill('.bs .bs-bust', '40');
  check((await row('UK')) === '32FF' && (await row('Australia')) === '10G', 'bra-size: 32/40 in -> UK 32FF, AU 10G (AU has no doubled letters past DD)');
  await page.fill('.bs .bs-under', '34');
  await page.fill('.bs .bs-bust', '30');
  check((await page.textContent('.bs .bs-say')).includes('at least as big'), 'bra-size: bust smaller than under-bust gives a message');
  await page.fill('.bs .bs-under', '');
  check((await page.textContent('.bs .bs-say')).includes('Type both') && !(await page.textContent('.bs')).includes('NaN'), 'bra-size: blank gives a message');
  await page.fill('.bs .bs-under', '34'); await page.fill('.bs .bs-bust', '34');
  check((await row('UK')) === '34AA', 'bra-size: equal measurements give AA');
};
