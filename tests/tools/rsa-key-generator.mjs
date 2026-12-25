// #T1441 Key pair generator
export const path = '/everyday/rsa-key-generator/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/rsa-key-generator/`); await page.waitForTimeout(300);
  check((await page.textContent('.kg .kg-warn')).includes('Keep the private key secret'), 'keys: private key warning is shown');
  await page.fill('.kg .kg-comment', 'me@pc');
  await page.selectOption('.kg .kg-type', 'p256');
  await page.click('.kg .kg-go'); await page.waitForSelector('.kg .kg-res:not([hidden])', { timeout: 20000 });
  const ssh = await page.inputValue('.kg .kg-ssh');
  check(ssh.startsWith('ecdsa-sha2-nistp256 AAAA') && ssh.endsWith(' me@pc'), 'keys: P-256 OpenSSH line with comment');
  check((await page.inputValue('.kg .kg-priv')).startsWith('-----BEGIN PRIVATE KEY-----') && (await page.inputValue('.kg .kg-pub')).startsWith('-----BEGIN PUBLIC KEY-----'), 'keys: PEM headers');
  check((await page.textContent('.kg .kg-fp')).includes('SHA256:'), 'keys: fingerprint shown');
  await page.selectOption('.kg .kg-type', 'rsa2048');
  await page.click('.kg .kg-go'); await page.waitForFunction(() => document.querySelector('.kg .kg-ssh').value.startsWith('ssh-rsa'), null, { timeout: 60000 });
  check((await page.textContent('.kg .kg-fp')).startsWith('RSA 2048 bit'), 'keys: RSA 2048 made and labelled');
};
