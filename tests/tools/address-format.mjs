// #T1452 Address format
export const path = '/everyday/address-format/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/address-format/`); await page.waitForTimeout(300);
  const out = async () => (await page.innerText('.af .af-out')).trim();
  await page.fill('.af [data-k="postcode"]', '12345');
  check((await out()) === 'Jane Doe\n10 Main Street\nSpringfield 12345\nUNITED STATES', 'address-format: US label order');
  await page.selectOption('.af .af-co', 'DE');
  await page.fill('.af [data-k="postcode"]', '10115');
  check((await out()) === 'Jane Doe\nMain Street 10\n10115 Springfield\nGERMANY', 'address-format: Germany puts street before number');
  await page.selectOption('.af .af-co', 'IN');
  await page.fill('.af [data-k="postcode"]', '012345');
  check((await page.innerText('.af .af-pc')).includes('Does not match'), 'address-format: India PIN starting with 0 is flagged');
  await page.selectOption('.af .af-co', 'AE');
  check(await page.isHidden('.af [data-f="postcode"]'), 'address-format: UAE hides the postcode box');
  await page.uncheck('.af .af-abroad');
  check(!(await out()).includes('EMIRATES'), 'address-format: country line can be turned off');
};
