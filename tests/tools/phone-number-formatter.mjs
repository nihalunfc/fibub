// #T1451 Phone number checker
export const path = '/everyday/phone-number-formatter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/phone-number-formatter/`); await page.waitForTimeout(800);
  const txt = async (s) => (await page.innerText(`.pnf ${s}`)).replace(/\s+/g, ' ');
  await page.selectOption('.pnf .pnf-cc', 'IN');
  await page.fill('.pnf .pnf-one', '098765 43210'); await page.waitForTimeout(200);
  check((await txt('.pnf-verdict')) === 'Valid number' && (await txt('.pnf-facts')).includes('+919876543210') && (await txt('.pnf-facts')).includes('+91 98765 43210') && (await txt('.pnf-facts')).includes('Mobile'), 'phone: 098765 43210 in India is a valid mobile, +919876543210');
  await page.fill('.pnf .pnf-one', '+44 20 7946 0958'); await page.waitForTimeout(200);
  check((await txt('.pnf-facts')).includes('United Kingdom') && (await txt('.pnf-facts')).includes('Fixed line'), 'phone: a + code overrides the chosen country');
  await page.fill('.pnf .pnf-one', '12345'); await page.waitForTimeout(200);
  check((await txt('.pnf-verdict')) === 'Not valid', 'phone: 12345 is not valid');
  await page.fill('.pnf .pnf-many', '098765 43210\n\n+1 416 967 1111\nnope'); await page.waitForTimeout(200);
  check((await page.$$('.pnf .pnf-tab tbody tr')).length === 3 && (await txt('.pnf-tab')).includes('+14169671111'), 'phone: bulk gives one row per number');
  await page.selectOption('.pnf .pnf-cc', 'GB'); await page.fill('.pnf .pnf-one', '07400 123456'); await page.waitForTimeout(200);
  check((await txt('.pnf-facts')).includes('+447400123456'), 'phone: changing the country changes how local numbers are read');
};
