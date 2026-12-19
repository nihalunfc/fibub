// #T2234 Chemotherapy cycle calendar
export const path = '/documents/chemo-calendar/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.cc ', txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(500);
  await page.fill(R + '.cc-start', '2027-01-05'); await page.fill(R + '.cc-n', '4'); await page.waitForTimeout(400);
  // 4 cycles of 21 days from 5 Jan 2027 end on 5 Apr 2027 (day 21 of cycle 4).
  check((await txt('.cc-big')).startsWith('4 cycles:') && (await txt('.cc-big')).includes('2027') && (await page.locator(R + '.cc-tab tbody tr').count()) === 4, 'chemo calendar: 4 cycles');
  check((await txt('.cc-plain')).startsWith('4 treatment days over 84 days'), 'chemo calendar: 84 days');
  await page.fill(R + '.cc-delay', '3: 7'); await page.waitForTimeout(400);
  check((await txt('.cc-plain')).includes('over 91 days, with 1 delayed cycle') && (await txt('.cc-tab')).includes('3 (+7 d)'), 'chemo calendar: a 7-day delay moves later cycles');
  check((await page.locator(R + '.cc-grid b.treat').count()) >= 1 && (await page.locator(R + '.cc-grid .d.low').count()) >= 7, 'chemo calendar: month grid with treatment and low-count days');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.cc-ics')]); const f = OUT + 'chemo.ics'; await d.saveAs(f); const s = readFileSync(f, 'utf8'); check(s.startsWith('BEGIN:VCALENDAR') && (s.match(/BEGIN:VEVENT/g) || []).length === 12 && s.includes('DTSTART;VALUE=DATE:20270105'), 'chemo calendar: .ics with 12 events'); }
  await page.fill(R + '.cc-days', '1, 30'); await page.waitForTimeout(400);
  check((await txt('.cc-err')).includes('from 1 to 21'), 'chemo calendar: day outside the cycle');
  await page.fill(R + '.cc-days', '1'); await page.check(R + '.cc-keep'); await page.waitForTimeout(400);
  check(await page.evaluate(() => !!localStorage.getItem('fibub-chemo-plan-v1')), 'chemo calendar: remembers only when ticked');
  await page.click(R + '.cc-forget');
  check(await page.evaluate(() => !localStorage.getItem('fibub-chemo-plan-v1')), 'chemo calendar: clear remembered plan');
};
