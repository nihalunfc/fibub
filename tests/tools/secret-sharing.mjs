// #T1900 Secret sharing
export const path = '/science/secret-sharing/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/secret-sharing/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = (i) => page.selectOption('.ss-ex', String(i)).then(() => page.waitForTimeout(250));
  // example 0: 2-of-3 real numbers, two shares held -> rebuilt, shows the secret
  check((await txt('.ss-msg')).includes('rebuilt') && (await txt('.ss-msg')).includes('7'), `secret-sharing: 2-of-3 rebuilds the secret 7 (${(await txt('.ss-msg')).slice(0, 90)})`);
  check(!(await page.locator('.ss-work').isHidden()), 'secret-sharing: Lagrange working is shown at k shares');
  // untick a share chip: below k -> possible curves message, no working table
  await page.locator('.ss-chips button').first().click();
  check((await txt('.ss-msg')).includes('not enough') && await page.locator('.ss-work').isHidden(), 'secret-sharing: one share of two is not enough');
  // GF(17) example with two shares of three: every secret equally likely, 17 stated
  await ex(4);
  check((await txt('.ss-msg')).includes('17 possible secrets') || (await txt('.ss-msg')).includes('each of the 17'), `secret-sharing: GF(17) says all 17 secrets fit (${(await txt('.ss-msg')).slice(0, 100)})`);
  // GF(257) 4-of-7 with 4 shares rebuilds 123 exactly
  await ex(3); const m = await txt('.ss-msg'); check(m.includes('rebuilt') && m.includes('123'), `secret-sharing: 4-of-7 over GF(257) rebuilds 123 (${m.slice(0, 100)})`);
  // canvas painted
  { const c = await page.evaluate(() => { const cv = document.querySelector('.ss-cv'); const d = cv.getContext('2d').getImageData(0, 0, cv.width, cv.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200) n++; return n; }); check(c > 200, `secret-sharing: canvas is drawn (${c} dark pixels)`); }
  // text split: 3-of-5, rebuild from the prefilled shares, then fewer shares and a damaged share
  await ex(5);
  check((await txt('.ss-out')) === 'Meet at noon', `secret-sharing: message rebuilt from 3 shares (${await txt('.ss-out')})`);
  const lines = await page.locator('.ss-sh code').allTextContents(); check(lines.length === 5 && lines[0].startsWith('S1-257-3-1-12-'), `secret-sharing: five share strings (${lines[0]})`);
  await page.fill('.ss-in', [lines[4], lines[1]].join('\n')); check((await txt('.ss-outn')).includes('need 3'), `secret-sharing: two shares are refused (${await txt('.ss-outn')})`);
  await page.fill('.ss-in', [lines[4], lines[1], lines[3]].join('\n')); check((await txt('.ss-out')) === 'Meet at noon', 'secret-sharing: any three shares work');
  await page.click('.ss-damage'); check((await txt('.ss-out')) !== 'Meet at noon' && (await txt('.ss-out')).length > 0, 'secret-sharing: a damaged share gives other text without warning');
  await page.fill('.ss-in', 'hello'); check((await txt('.ss-outn')).includes('not a share'), 'secret-sharing: junk gives a message');
  await page.fill('.ss-txt', ''); await page.dispatchEvent('.ss-txt', 'change'); await page.waitForTimeout(200);
  check(!(await txt('.ss')).includes('NaN') && (await txt('.ss-out')).includes('(empty)'), 'secret-sharing: empty text works');
  await ex(6); check((await txt('.ss-out')) === 'Meet at noon' && (await page.locator('.ss-sh code').first().textContent()).startsWith('S1-m31-2-1-12-'), 'secret-sharing: 2^31-1 field works');
  // XOR
  await ex(7); check((await txt('.ss-xout')) === 'Meet at noon', 'secret-sharing: XOR of all four gives the text');
  await page.locator('.ss-xrow input').first().uncheck(); check((await txt('.ss-xout')) !== 'Meet at noon' && /^[0-9a-f]{24}$/.test(await txt('.ss-xout')), `secret-sharing: three of four give random hex (${await txt('.ss-xout')})`);
  // broken 1: leak
  await ex(8); check((await txt('.ss-lmsg')).includes('90%'), `secret-sharing: one share leaks 90% (${(await txt('.ss-lmsg')).slice(0, 160)})`);
  // broken 2: reuse
  await ex(9); const diffs = await page.locator('.ss-rtab tr td:last-child').allTextContents(); check(diffs.length === 5 && new Set(diffs).size === 1 && diffs[0] === '60', `secret-sharing: reused polynomial: every difference is 60 (${diffs})`);
  await page.fill('.ss-r1', '10'); await page.fill('.ss-r2', '20'); await page.dispatchEvent('.ss-r2', 'change'); const d2 = await page.locator('.ss-rtab tr td:last-child').allTextContents(); check(new Set(d2).size === 1 && d2[0] === '247', `secret-sharing: 10 - 20 = 247 mod 257 (${d2[0]})`);
  // bad input: secret out of range
  await page.click('.ss-modes button[data-m=pic]'); await page.selectOption('.ss-fld', '17'); await page.fill('.ss-sec', '99'); await page.dispatchEvent('.ss-sec', 'change');
  check(await page.locator('.ss-err').isVisible() && (await page.inputValue('.ss-sec')) === String(99 % 17), 'secret-sharing: secret reduced mod 17 with a message');
  await page.setViewportSize({ width: 375, height: 800 }); await page.locator('.ss-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: (OUT ?? '/tmp/') + 'secret-sharing-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.ss-png')]); check(dl.suggestedFilename().endsWith('.png'), 'secret-sharing: PNG downloads');
};
