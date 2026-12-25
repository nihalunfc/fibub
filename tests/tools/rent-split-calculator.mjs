// #T1998 Rent split calculator
export const path = '/money/rent-split-calculator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/money/rent-split-calculator/`); await page.waitForTimeout(300);
  const rows = async () => (await page.locator('.rsc-tbl tbody tr').allTextContents());
  let r = await rows();
  check(r.length === 3 && r[0].includes('979.46') && r[0].includes('1,029.46'), 'rent-split-calculator: Alex rent 979.46, total 1,029.46 (' + r[0] + ')');
  check(r[1].includes('716.60') && r[2].includes('703.94') && r[2].includes('753.94'), 'rent-split-calculator: Sam 716.60, Jo 703.94 with parking');
  await page.fill('.rsc [data-k="common"]', '100'); await page.fill('.rsc [data-k="park"]', '0'); await page.waitForTimeout(100);
  r = await rows();
  check(r.every((x) => x.includes('800.00')) && (await page.textContent('.rsc-note')).includes('33.3%'), 'rent-split-calculator: 100% shared space, no parking -> 800.00 each');
  await page.fill('.rsc [data-k="common"]', '0'); await page.waitForTimeout(100);
  r = await rows();
  check(r[0].includes('1,077.55') && r[1].includes('734.69') && r[2].includes('587.76'), 'rent-split-calculator: all by room size (bath room 220/490) -> 1,077.55, 734.69, 587.76');
  await page.selectOption('.rsc [data-k="utilBy"]', 'use'); await page.fill('.rsc [data-p="use"] >> nth=0', '3'); await page.waitForTimeout(100);
  r = await rows();
  check(r[0].includes('90.00') && r[1].includes('30.00'), 'rent-split-calculator: utilities by use 3:1:1 -> 90, 30, 30');
  await page.fill('.rsc [data-k="rent"]', '-5'); await page.waitForTimeout(100);
  check(!(await page.locator('.rsc-msg').isHidden()) && !/NaN/.test(await page.textContent('.rsc')), 'rent-split-calculator: negative rent -> friendly message, no NaN');
};
