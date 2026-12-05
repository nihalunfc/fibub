// #T1130 Text encryption
export const path = '/everyday/text-encryption/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/text-encryption/`); await page.waitForTimeout(400);
  const say = async () => (await page.textContent('.te .say'));
  check((await page.textContent('.te')).includes('cannot be recovered') || (await page.textContent('.te')).includes('no way to get it back'), 'text-encryption: warns that a lost passphrase cannot be recovered');
  await page.fill('.te .in', 'Hello'); await page.fill('.te .pw', 'correct horse battery staple'); await page.fill('.te .pw2', 'different');
  await page.click('.te .go'); check((await say()).includes('not the same'), 'text-encryption: mismatched passphrases are caught');
  await page.fill('.te .pw2', 'correct horse battery staple'); await page.click('.te .go');
  await page.waitForFunction(() => document.querySelector('.te .out').value.startsWith('fibub1.'), null, { timeout: 15000 });
  const s1 = await page.inputValue('.te .out');
  check(s1.length === 80 && s1.startsWith('fibub1.600000.') && (await say()).includes('80 characters'), 'text-encryption: Hello locks to an 80-character string');
  await page.click('.te .go'); await page.waitForTimeout(800);
  check((await page.inputValue('.te .out')) !== s1, 'text-encryption: locking again gives a different string (random salt)');
  await page.click('.te .m[data-m="unlock"]'); await page.fill('.te .in', s1); await page.fill('.te .pw', 'wrong one'); await page.click('.te .go');
  await page.waitForFunction(() => document.querySelector('.te .say').textContent.includes('Could not'), null, { timeout: 15000 });
  check(true, 'text-encryption: wrong passphrase gives a friendly error');
  await page.fill('.te .pw', 'correct horse battery staple'); await page.click('.te .go');
  await page.waitForFunction(() => document.querySelector('.te .out').value === 'Hello', null, { timeout: 15000 });
  check((await page.inputValue('.te .out')) === 'Hello', 'text-encryption: right passphrase unlocks Hello');
  await page.fill('.te .in', s1.slice(0, -3) + (s1.endsWith('AAA') ? 'BBB' : 'AAA')); await page.click('.te .go');
  await page.waitForFunction(() => document.querySelector('.te .say').textContent.includes('Could not'), null, { timeout: 15000 });
  check(true, 'text-encryption: a changed string is refused');
  await page.fill('.te .in', 'not locked text'); await page.click('.te .go'); await page.waitForFunction(() => document.querySelector('.te .say').textContent.includes('does not look like'));
  check((await say()).includes('does not look like'), 'text-encryption: plain text gives a format message');
  await page.fill('.te .in', ''); await page.click('.te .go'); check((await say()).includes('Paste the locked text') && !(await page.textContent('.te')).includes('NaN'), 'text-encryption: blank gives a message');
};
