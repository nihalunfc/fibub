// #T1130 Number base converter
export const path = '/everyday/number-base-converter/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/number-base-converter/`); await page.waitForTimeout(400);
  const res = async () => (await page.locator('.nb .res tbody tr').evaluateAll((rs) => rs.map((r) => r.children[0].textContent + '=' + r.children[1].textContent))).join('|');
  let r = await res();
  check(r.includes('Binary (2)=1111 1111') && r.includes('Octal (8)=377') && r.includes('Hexadecimal (16)=FF') && r.includes('Base 36=73'), 'number-base-converter: 255 in every base');
  const row8 = (await page.locator('.nb .tc tbody tr').first().textContent());
  check(row8.includes('1111 1111') && row8.includes('FF') && row8.includes('-1') && row8.includes('255'), 'number-base-converter: 8-bit pattern reads -1 signed, 255 unsigned');
  await page.fill('.nb .n', '-1');
  const row16 = await page.locator('.nb .tc tbody tr').nth(1).textContent();
  check(row16.includes('1111 1111 1111 1111') && row16.includes('FFFF'), 'number-base-converter: -1 is FFFF in 16 bits');
  await page.fill('.nb .n', '0xDEADBEEF'); await page.selectOption('.nb .from', '16');
  r = await res();
  check(r.includes('Decimal (10)=3735928559'), 'number-base-converter: 0xDEADBEEF = 3735928559');
  check((await page.locator('.nb .tc tbody tr').first().textContent()).includes('Does not fit'), 'number-base-converter: too big for 8 bits says does not fit');
  await page.fill('.nb .n', '12'); await page.selectOption('.nb .from', '2');
  check((await page.textContent('.nb .say')).includes('not a base 2'), 'number-base-converter: 12 is not binary, friendly message');
  await page.fill('.nb .n', '99999999999999999999999999'); await page.selectOption('.nb .from', '10');
  check((await res()).includes('Hexadecimal (16)=52B7D2DCC80CD2E3FFFFFF'), 'number-base-converter: huge number converted exactly');
  const t = async (s) => (await page.locator(`.nb .${s}`).textContent());
  check((await t('say3')).includes('6 minutes 40 seconds'), 'number-base-converter: 5 GB at 100 Mbps = 6 min 40 s');
  check((await page.locator('.nb .sizes tbody tr').filter({ hasText: 'gibibytes' }).textContent()).includes('0.9313'), 'number-base-converter: 1 GB = 0.9313 GiB');
  await page.fill('.nb .spd', '0'); check((await t('say3')).includes('above zero'), 'number-base-converter: zero speed gives a message');
  await page.fill('.nb .n', ''); check(!(await page.textContent('.nb')).includes('NaN'), 'number-base-converter: blank no NaN');
};
