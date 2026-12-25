// #T1565 Certificate decoder (checks against openssl output for the sample in tests/fixtures/)
import fs from 'node:fs';
export const path = '/everyday/certificate-decoder/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/certificate-decoder/`); await page.waitForTimeout(300);
  const txt = async () => (await page.textContent('.cd .cd-out')) || '';
  await page.click('.cd .cd-sample'); await page.waitForTimeout(400);
  let t = await txt();
  check(t.includes('www.example.test') && t.includes('Example Test Co'), 'certificate-decoder: sample subject read');
  check(t.includes('3B:BA:E4:6D:13:FF:34:1B:22:1B:B0:2C:9D:77:D4:6D:D8:E9:B5:3E:E0:5D:C2:99:57:24:DE:39:8A:3B:33:31'), 'certificate-decoder: SHA-256 fingerprint matches openssl');
  check(t.includes('77:C1:E5:13:80:86:8E:D3:1D:0E:38:B7:FF:41:DA:56:0E:22:F9:0C'), 'certificate-decoder: SHA-1 fingerprint matches openssl');
  check(t.includes('2048 bits') && t.includes('sha256WithRSAEncryption') && t.includes('DNS: example.test') && t.includes('IP: 192.0.2.10') && t.includes('Server authentication'), 'certificate-decoder: key, signature, SANs, usage');
  const stat = (await page.textContent('.cd .cd-stat')) || '';
  const days = Math.floor((Date.parse('2027-12-08T02:18:18Z') - Date.now()) / 86400000);
  check(days < 0 ? stat.includes('Expired') : stat.includes(`${days} days left`), 'certificate-decoder: days left counted from the end date (' + stat + ')');
  const csr = fs.readFileSync('tests/fixtures/certificate-decoder-sample-csr.pem', 'utf8');
  await page.fill('.cd .cd-in', csr); await page.waitForTimeout(400); t = await txt();
  check(t.includes('csr.example.test') && t.includes('CSR'), 'certificate-decoder: CSR read');
  await page.fill('.cd .cd-in', '-----BEGIN CERTIFICATE-----\nAAAA\n-----END CERTIFICATE-----'); await page.waitForTimeout(300);
  const m = (await page.textContent('.cd .cd-msg')) || '';
  check(m.length > 5 && !m.includes('NaN') && (await page.locator('.cd .cd-card').count()) === 0, 'certificate-decoder: damaged certificate gives a friendly message: ' + m);
  await page.fill('.cd .cd-in', '-----BEGIN PRIVATE KEY-----\nabc\n-----END PRIVATE KEY-----'); await page.waitForTimeout(300);
  check((await page.textContent('.cd .cd-msg')).includes('private key') && (await page.inputValue('.cd .cd-in')) === '', 'certificate-decoder: private key is refused and cleared');
};
