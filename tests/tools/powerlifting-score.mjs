// #T1921 Powerlifting score
export const path = '/everyday/powerlifting-score/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/powerlifting-score/`); await page.waitForTimeout(400);
  const cards = async () => (await page.locator('.pl .pl-card b').allTextContents());
  let c = await cards();
  check(c.join() === '83.06,405.05,400.82', 'powerlifting-score: 83 kg male, 600 kg classic -> GL 83.06, DOTS 405.05, Wilks 400.82 (' + c.join() + ')');
  await page.selectOption('.pl [data-k="gear"]', 'equipped'); c = await cards();
  check(c[0] === '69.29' && c[1] === '405.05', 'powerlifting-score: equipped changes only GL (69.29)');
  await page.selectOption('.pl [data-k="gear"]', 'classic');
  await page.fill('.pl [data-k="bw"]', '63'); await page.fill('.pl [data-k="total"]', '400'); await page.selectOption('.pl [data-k="sex"]', 'female'); c = await cards();
  check(c.join() === '87.51,430.21,426.21', 'powerlifting-score: 63 kg female, 400 kg -> 87.51, 430.21, 426.21 (' + c.join() + ')');
  await page.selectOption('.pl [data-k="sex"]', 'male'); await page.fill('.pl [data-k="bw"]', '83'); await page.fill('.pl [data-k="total"]', '600');
  await page.selectOption('.pl [data-k="unit"]', 'lb');
  check((await page.inputValue('.pl [data-k="bw"]')) === '183' && (await page.inputValue('.pl [data-k="total"]')) === '1322.8', 'powerlifting-score: switching to lb converts the boxes');
  c = await cards(); check(c[1] === '405.05' || c[1] === '405.04' || c[1] === '405.03', 'powerlifting-score: same lifter in lb gives the same DOTS (' + c[1] + ')');
  await page.selectOption('.pl [data-k="unit"]', 'kg');
  await page.evaluate(() => document.querySelectorAll('.pl details').forEach((d) => (d.open = true)));
  await page.fill('.pl [data-k="sq"]', '220'); await page.fill('.pl [data-k="bp"]', '140'); await page.fill('.pl [data-k="dl"]', '260');
  check((await page.inputValue('.pl [data-k="total"]')) === '620', 'powerlifting-score: three lifts add up to the total');
  await page.fill('.pl [data-k="bw"]', '0');
  check((await page.textContent('.pl .pl-say')).includes('bodyweight') && !(await page.textContent('.pl')).includes('NaN'), 'powerlifting-score: zero bodyweight gives a message, no NaN');
  await page.fill('.pl [data-k="bw"]', '35'); await page.fill('.pl [data-k="total"]', '200');
  check((await page.textContent('.pl .pl-note')).includes('rough'), 'powerlifting-score: 35 kg bodyweight warns the formulas are rough');
};
