// #T2041 Backpack weight
export const path = '/everyday/backpack-weight/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/backpack-weight/`); await page.waitForTimeout(300);
  const big = async () => (await page.textContent('.bw .bw-big')).trim();
  const out = async () => await page.textContent('.bw .bw-out');
  check((await big()) === 'Pack 4.3 kg = 14.3% of body weight', 'backpack-weight: 4.3 kg on 30 kg = 14.3%');
  check((await out()).includes('3 kg to 4.5 kg') && (await out()).includes('Inside the range. To reach the low end, cut 1.3 kg'), 'backpack-weight: 3 to 4.5 kg, cut 1.3 kg');
  check((await out()).includes('add 0.8 kg (19% of the pack)'), 'backpack-weight: food and water 0.8 kg, 19%');
  await page.fill('.bw [data-k="base"]', '6');
  check((await out()).includes('Over the range. Cut 2.3 kg to reach the top'), 'backpack-weight: 6.8 kg is over; cut 2.3 kg');
  await page.selectOption('.bw [data-k="kind"]', 'childhike');
  check((await page.inputValue('.bw [data-k="hi"]')) === '20' && (await out()).includes('Cut 0.8 kg to reach the top'), 'backpack-weight: child hike range 10 to 20 fills in, cut 0.8 kg');
  await page.fill('.bw [data-k="body"]', '0');
  check((await big()).includes('above 0') && !(await page.textContent('.bw')).includes('NaN'), 'backpack-weight: body weight 0 gives a message');
};
