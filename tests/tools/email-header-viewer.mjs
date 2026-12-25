// #T1457 Email header viewer
export const path = '/everyday/email-header-viewer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/email-header-viewer/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.ehv .ehv-out')), 'email-header-viewer: report hidden until headers are pasted');
  await page.click('.ehv .ehv-sample'); await page.waitForTimeout(200);
  const t = await page.innerText('.ehv .ehv-out');
  check(t.includes('Café menu for you') && t.includes('Total delay: 7 seconds'), 'email-header-viewer: subject decoded and delay shown');
  check(t.includes('DMARC: fail') && t.includes('Warning'), 'email-header-viewer: failed DMARC warned');
  await page.fill('.ehv .ehv-in', 'From: "a@b.com" <x@evil.test>\nSubject: hi');
  check((await page.innerText('.ehv .ehv-flags')).includes('display name'), 'email-header-viewer: display name mismatch');
  await page.click('.ehv .ehv-clear');
  check(!(await page.isVisible('.ehv .ehv-out')), 'email-header-viewer: clear hides report');
};
