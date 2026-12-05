// #T1132 HMAC and bcrypt
export const path = '/everyday/hmac-bcrypt/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/hmac-bcrypt/`); await page.waitForTimeout(500);
  const res = async () => { await page.waitForTimeout(250); return (await page.textContent('.hb-result')).trim(); };
  check((await res()) === '5bdcc146bf60754e6a042426089575c75a003f089d2739839dec58b964ec3843', 'hmac-bcrypt: RFC 4231 case 2 HMAC-SHA256 hex');
  await page.selectOption('.hb-out', 'b64');
  check((await res()) === 'W9zBRr9gdU5qBCQmCJV1x1oAPwidJzmDnexYuWTsOEM=', 'hmac-bcrypt: same in Base64');
  await page.selectOption('.hb-out', 'hex'); await page.selectOption('.hb-algo', 'SHA-1');
  check((await res()) === 'effcdf6ae5eb2fa2d27416d5f184df9c259a7c79', 'hmac-bcrypt: RFC 2202 HMAC-SHA1');
  await page.selectOption('.hb-algo', 'SHA-384');
  check((await res()).startsWith('af45d2e376484031617f78d2b58a6b1b'), 'hmac-bcrypt: HMAC-SHA384');
  await page.selectOption('.hb-algo', 'SHA-512');
  check((await res()).startsWith('164b7a7bfcf819e2e395fbe73b56e0a3'), 'hmac-bcrypt: HMAC-SHA512 (RFC 4231)');
  // hex key: 4a656665 = "Jefe"
  await page.selectOption('.hb-algo', 'SHA-256'); await page.selectOption('.hb-keyfmt', 'hex'); await page.fill('.hb-key', '4a656665');
  check((await res()).startsWith('5bdcc146'), 'hmac-bcrypt: hex key 4a656665 equals text Jefe');
  await page.fill('.hb-key', 'zz'); await page.waitForTimeout(600);
  check((await page.textContent('.hb-say')).includes('not hex'), 'hmac-bcrypt: bad hex key gives a message');
  // bcrypt
  await page.click('[data-m="bcrypt"]');
  await page.click('.hb-verify'); await page.waitForFunction(() => /Match|No match/.test(document.querySelector('.hb-vres').textContent), null, { timeout: 15000 });
  check((await page.textContent('.hb-vres')).startsWith('Match'), 'hmac-bcrypt: OpenBSD vector U*U matches');
  await page.fill('.hb-pw', 'wrong'); await page.click('.hb-verify'); await page.waitForFunction(() => document.querySelector('.hb-vres').textContent.startsWith('No match'), null, { timeout: 15000 });
  check((await page.textContent('.hb-vres')).startsWith('No match'), 'hmac-bcrypt: wrong password does not match');
  await page.fill('.hb-pw', 'hello world'); await page.fill('.hb-cost', '4'); await page.click('.hb-make'); await page.waitForTimeout(1500);
  const h = (await page.textContent('.hb-hash')).trim();
  check(/^\$2[ab]\$04\$[./A-Za-z0-9]{53}$/.test(h), 'hmac-bcrypt: new hash has the bcrypt shape and cost 04');
  await page.click('.hb-verify'); await page.waitForTimeout(800);
  check((await page.textContent('.hb-vres')).startsWith('Match'), 'hmac-bcrypt: new hash verifies');
  await page.fill('.hb-cost', '30'); await page.click('.hb-make');
  check((await page.textContent('.hb-bsay')).includes('4 to 14'), 'hmac-bcrypt: cost 30 gives a message');
};
