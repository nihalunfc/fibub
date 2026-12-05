// #T1204 Baby growth
export const path = '/everyday/baby-growth-percentile/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/baby-growth-percentile/`); await page.waitForTimeout(400);
  const rows = async () => (await page.locator('.bgp tbody tr').allTextContents());
  let r = await rows();
  // Girl, 6 months, 7 kg: WHO median 7.297 kg -> z -0.34, 37th percentile
  check(r[0].includes('Weight for age') && r[0].includes('37') && r[0].includes('-0.34') || r[0].includes('−0.34'), 'baby-growth-percentile: girl 6 mo 7 kg -> 37th percentile, z -0.34');
  check(r[0].includes('7.30 kg'), 'baby-growth-percentile: median 7.30 kg shown');
  // Boy at birth with exactly the median 3.3464 -> 50th, z 0.00
  await page.selectOption('.bgp [data-k="sex"]', 'b'); await page.fill('.bgp [data-k="age"]', '0'); await page.fill('.bgp [data-k="w"]', '3.3464');
  r = await rows(); check(r[0].includes('50') && r[0].includes('0.00'), 'baby-growth-percentile: boy at birth, 3.3464 kg = median -> 50th, z 0.00');
  // Head circumference row added
  await page.fill('.bgp [data-k="h"]', '34.5'); r = await rows();
  check(r.some((x) => x.startsWith('Head size for age')), 'baby-growth-percentile: head circumference row appears');
  // Weight-for-length needs length 45 to 110
  check(r.some((x) => x.startsWith('Weight for length')), 'baby-growth-percentile: weight for length row appears');
  // Edge: age 30 gives a message, no NaN
  await page.fill('.bgp [data-k="age"]', '30');
  const t = await page.textContent('.bgp');
  check(t.includes('0 to 24 months') && !t.includes('NaN'), 'baby-growth-percentile: age 30 gives a message, no NaN');
  // Imperial: 15.4324 lb = 7 kg
  await page.fill('.bgp [data-k="age"]', '6'); await page.selectOption('.bgp [data-k="sex"]', 'g'); await page.selectOption('.bgp [data-k="u"]', 'i'); await page.fill('.bgp [data-k="w"]', '15.4324'); await page.fill('.bgp [data-k="h"]', '');
  r = await rows(); check(r[0].includes('37'), 'baby-growth-percentile: 15.43 lb = 7 kg -> 37th percentile');
};
