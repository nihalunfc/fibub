// #T1415 Email Records
export const path = '/everyday/dns-record-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/dns-record-maker/`); await page.waitForTimeout(300);
  const out = async () => await page.inputValue('.dn .dn-out');
  check((await out()) === 'v=spf1 include:_spf.google.com ~all', 'dns-record-maker: default SPF record');
  await page.check('.dn [data-k="spf-mx"]'); await page.selectOption('.dn [data-k="spf-all"]', '-all');
  check((await out()) === 'v=spf1 mx include:_spf.google.com -all' && (await page.textContent('.dn .dn-sub')).includes('2 of 10'), 'dns-record-maker: mx and -all change the record, 2 lookups');
  await page.click('.dn [data-t="dmarc"]'); await page.fill('.dn [data-k="dm-rua"]', 'dmarc@example.com');
  check((await out()) === 'v=DMARC1; p=none; rua=mailto:dmarc@example.com', 'dns-record-maker: DMARC record');
  await page.click('.dn [data-t="sri"]'); await page.fill('.dn [data-k="sri-in"]', 'hello'); await page.selectOption('.dn [data-k="sri-algo"]', 'SHA-256'); await page.waitForTimeout(200);
  check((await out()).includes('sha256-LPJNul+wow4m6DsqxbninhsWHlwfp0JecwQzYpOLmCQ='), 'dns-record-maker: SRI sha256 of hello');
  await page.click('.dn [data-t="csp"]');
  check((await out()).startsWith("Content-Security-Policy: default-src 'self'"), 'dns-record-maker: CSP header');
};
