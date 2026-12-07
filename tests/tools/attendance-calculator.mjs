// #T1247 Attendance calculator
export const path = '/everyday/attendance-calculator/';
export default async ({ page, check, BASE }) => {
  // The maths on its own: Al Shenawi et al. (2021), BMC Medical Education 21: 396 (blog: surgical-clerkship-attendance-124-activities-group-means-reconcile).
  // calc() is a line-for-line copy of the one in src/tools/attendance-calculator/Tool.astro; keep them in step.
  {
    const calc = (a, t, p) => {
      const pct = (a / t) * 100;
      const miss = Math.max(0, Math.floor((100 * a - p * t) / p + 1e-9));
      let need = 0, impossible = false;
      if (pct < p - 1e-9) { if (p >= 100) impossible = true; else need = Math.ceil((p * t - 100 * a) / (100 - p) - 1e-9); }
      return { pct, ok: pct >= p - 1e-9, miss, need, impossible };
    };
    const near = (a, b, t) => Math.abs(a - b) <= t;
    const a93 = calc(93, 124, 75), a80 = calc(80, 124, 75), a84 = calc(84, 124, 75), a124 = calc(124, 124, 75);
    check(a93.pct === 75 && a93.ok && a93.miss === 0 && a80.need === 52 && near(a80.pct, 64.52, 0.005) && a84.need === 36, 'attendance: 124 activities -> 93 is 75 %, 80 needs 52 in a row, 84 needs 36');
    check(a124.miss === 41, 'attendance: 124 of 124 can miss 41 (open-ended reading; a fixed 124-activity rotation allows 31)');
    const w1 = (42 * 47.95 + 108 * 57.62 + 126 * 67.82 + 55 * 83.16) / 331, w2 = (111 * 59.76 + 220 * 66.92) / 331;
    check(near(w1, 64.520, 0.0005) && near(w2, 64.519, 0.0005), 'attendance: group means rebuild the printed 64.53 % mean to within rounding');
  }
  if (!page) return;
  await page.goto(`${BASE}/everyday/attendance-calculator/`); await page.waitForTimeout(500);
  const main = async () => (await page.textContent('.at .at-main')).trim();
  check((await main()).includes('33 of 40') && (await main()).includes('82.5%') && (await main()).includes('miss 4 more'), 'attendance: 33/40 = 82.5%, can miss 4');
  const row = (n) => page.locator('.at-row').nth(0).locator(`[data-r="${n}"]`);
  await row('a').fill('28');
  check((await main()).includes('70%') && (await main()).includes('next 8 classes'), 'attendance: 28/40 = 70%, need 8 in a row');
  await row('a').fill('30');
  check((await main()).includes('right at 75%') , 'attendance: 30/40 exactly 75% -> miss none');
  await page.fill('.at [data-k="target"]', '80');
  check((await main()).includes('next 10 classes'), 'attendance: target 80 with 30/40 needs 10 (40/50)');
  await row('a').fill('50');
  check((await page.textContent('.at .at-tbl tbody')).includes('cannot be more'), 'attendance: attended > total gives message');
  await row('a').fill('-3');
  check(!(await page.textContent('.at')).includes('NaN') && (await page.textContent('.at .at-tbl tbody')).includes('whole numbers'), 'attendance: negative gives message, no NaN');
  await page.fill('.at [data-k="target"]', '75'); await row('a').fill('33');
  await page.click('.at-add');
  const r2 = page.locator('.at-row').nth(1);
  await r2.locator('[data-r="a"]').fill('7'); await r2.locator('[data-r="t"]').fill('10');
  check((await main()).includes('All subjects: 40 of 50 classes = 80%') && (await main()).includes('miss 3 more'), 'attendance: two subjects total 40/50, miss 3 (40/53 is 75.5%)');
};
