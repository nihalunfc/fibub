// #T1204 Baby growth
import { register } from 'node:module';
// growth.ts imports its table without the .ts ending (as Astro allows); add it so plain Node can load it.
register('data:text/javascript,' + encodeURIComponent(`export async function resolve(s, c, next) { try { return await next(s, c); } catch (e) { if (/^\\.{1,2}\\//.test(s) && !/\\.\\w+$/.test(s)) return next(s + '.ts', c); throw e; } }`));
const { lms, zScore } = await import('../../src/lib/everyday/growth.ts');
export const path = '/everyday/baby-growth-percentile/';
export default async ({ page, check, BASE }) => {
  // the maths on its own: Al-Qerem et al. (2025) Jordan growth charts, Table 1 (blog: jordan-infant-growth-charts-0-2-years-shorter-than-who-z-score-check)
  const near = (a, b, t) => Math.abs(a - b) <= t;
  check(near(zScore(74.6, lms('lfa', 'g', 12.55)), -0.03, 0.005) && near(zScore(76.0, lms('lfa', 'b', 12.55)), -0.16, 0.005), 'baby-growth-percentile: Jordan 360-404 d means, length z girls -0.03, boys -0.16 at 12.55 months');
  check(near(zScore(9.6, lms('wfa', 'g', 12.55)), 0.46, 0.005) && near(zScore(10.2, lms('wfa', 'b', 12.55)), 0.39, 0.005), 'baby-growth-percentile: Jordan 360-404 d means, weight z girls 0.46, boys 0.39');
  check(near(lms('wfl', 'b', 45)[1], 2.441, 1e-9) && near(zScore(3.8, lms('wfl', 'b', 45)), 4.46, 0.005) && near(zScore(2.72, lms('wfl', 'g', 45)), 1.09, 0.005), 'baby-growth-percentile: WHO wfl median 45 cm boy 2.441 kg; 3.8 kg -> z 4.46; girl 2.72 kg -> z 1.09');
  if (!page) return;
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
