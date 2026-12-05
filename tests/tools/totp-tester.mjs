// #T1134 2FA code tester
export const path = '/everyday/totp-tester/';
const b32 = (s) => { const A = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'; let bits = '', o = ''; for (const c of Buffer.from(s)) bits += c.toString(2).padStart(8, '0'); for (let i = 0; i < bits.length; i += 5) o += A[parseInt(bits.slice(i, i + 5).padEnd(5, '0'), 2)]; return o; };
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/totp-tester/`); await page.waitForTimeout(500);
  const code = async () => { await page.waitForTimeout(250); return (await page.textContent('.tt .tt-code')).trim(); };
  await page.selectOption('.tt-digits', '8'); await page.fill('.tt-fixed', '59');
  check((await code()) === '94287082', 'totp-tester: RFC 6238 SHA1 at t=59 -> 94287082');
  await page.fill('.tt-fixed', '1111111109');
  check((await code()) === '07081804', 'totp-tester: SHA1 at t=1111111109 -> 07081804');
  await page.selectOption('.tt-algo', 'SHA-256'); await page.fill('.tt-secret', b32('12345678901234567890123456789012')); await page.fill('.tt-fixed', '59');
  check((await code()) === '46119246', 'totp-tester: SHA256 at t=59 -> 46119246');
  await page.selectOption('.tt-algo', 'SHA-512'); await page.fill('.tt-secret', b32('1234567890123456789012345678901234567890123456789012345678901234'));
  await page.fill('.tt-fixed', '20000000000');
  check((await code()) === '47863826', 'totp-tester: SHA512 at t=2e10 -> 47863826');
  // check box and window, countdown
  await page.fill('.tt-check', '47863826'); await page.waitForTimeout(250);
  check((await page.textContent('.tt-result')).startsWith('Match: this is the current'), 'totp-tester: current code matches');
  await page.fill('.tt-fixed', '20000000030'); await page.waitForTimeout(250);
  check((await page.textContent('.tt-result')).includes('step before'), 'totp-tester: previous step accepted in the window');
  await page.fill('.tt-fixed', '20000000090'); await page.waitForTimeout(250);
  check((await page.textContent('.tt-result')).startsWith('No match'), 'totp-tester: two steps away is rejected');
  // HOTP RFC 4226 vectors, counter 0 -> 755224, 9 -> 520489
  await page.fill('.tt-secret', b32('12345678901234567890')); await page.selectOption('.tt-algo', 'SHA-1'); await page.selectOption('.tt-digits', '6'); await page.selectOption('.tt-type', 'hotp');
  await page.fill('.tt-counter', '0'); check((await code()) === '755224', 'totp-tester: HOTP counter 0 -> 755224');
  await page.fill('.tt-counter', '9'); check((await code()) === '520489', 'totp-tester: HOTP counter 9 -> 520489');
  // otpauth link
  await page.fill('.tt-secret', 'otpauth://totp/Test:me?secret=GEZDGNBVGY3TQOJQGEZDGNBVGY3TQOJQ&digits=8&period=30'); await page.fill('.tt-fixed', '59');
  await page.waitForTimeout(300);
  check((await code()) === '94287082' && (await page.inputValue('.tt-type')) === 'totp', 'totp-tester: otpauth link fills the options');
  // edge: bad secret and blank
  await page.fill('.tt-secret', 'not base32!'); await page.waitForTimeout(250);
  check((await page.textContent('.tt-say')).includes('not a Base32'), 'totp-tester: bad secret gives a message');
  await page.fill('.tt-secret', ''); await page.waitForTimeout(250);
  check(!(await page.textContent('.tt')).includes('NaN'), 'totp-tester: blank secret, no NaN');
};
