// #T2101 Apportionment
export const path = '/science/apportionment/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/apportionment/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  const ex = async (i) => { await page.selectOption('.ap-ex', String(i)); await page.waitForTimeout(400); };
  const col = async (id) => page.evaluate((m) => window.__ap.R[m] && window.__ap.R[m].seats.join(','), id);
  // 1. Alabama example: Hamilton 4,4,2 and the paradox shows
  check((await col('hamilton')) === '4,4,2', `apportionment: Hamilton 4,4,2 (${await col('hamilton')})`);
  check((await txt('.ap-pdet')).includes('Cedar gets 2; with 11 seats it gets 1'), `apportionment: Alabama paradox reported (${(await txt('.ap-pdet')).slice(0, 120)})`);
  // 2. changing the house to 11 changes Hamilton to 5,5,1
  await page.fill('.ap-h', '11'); await page.waitForTimeout(300); check((await col('hamilton')) === '5,5,1', 'apportionment: 11 seats gives 5,5,1');
  await page.fill('.ap-h', '10');
  // 3. Jefferson column and the divisor window
  await page.selectOption('.ap-msel', 'jefferson'); await page.waitForTimeout(300);
  check((await col('jefferson')) === '5,4,1' && (await txt('.ap-lamsay')).includes('1,162') && (await txt('.ap-lamsay')).includes('exactly the right number'), `apportionment: Jefferson 5,4,1 with divisor window (${await txt('.ap-lamsay')})`);
  // 4. moving the divisor slider far changes the total
  await page.evaluate(() => { const l = document.querySelector('.ap-lam'); l.value = '900'; l.dispatchEvent(new Event('input', { bubbles: true })); });
  check((await txt('.ap-lamsay')).includes('too few'), `apportionment: big divisor gives too few seats (${(await txt('.ap-lamsay')).slice(0, 80)})`);
  // 5. broken Jefferson example
  await ex(3); check((await col('jefferson')) === '9,0,0,0,0,0' && (await txt('.ap-say')).includes('breaks the quota rule'), `apportionment: Jefferson upper quota break (${(await txt('.ap-say')).slice(0, 120)})`);
  // 6. Adams
  await ex(4); check((await col('adams')).startsWith('19,'), 'apportionment: Adams gives the large state 19');
  // 7. population and new-state paradoxes
  await ex(8); check((await txt('.ap-par')).includes('Yes') && (await txt('.ap-pdet')).includes('Cedar grew 12.1% yet lost a seat'), `apportionment: population paradox (${(await txt('.ap-pdet')).slice(0, 140)})`);
  await ex(9); check((await txt('.ap-pdet')).includes('Birch 13 to 14') || (await txt('.ap-pdet')).includes('Birch'), `apportionment: new-states paradox (${(await txt('.ap-pdet')).slice(0, 200)})`);
  // 8. party list wording
  await ex(10); check((await txt('.ap-msel')).includes("Jefferson (D'Hondt)") && (await col('jefferson')) === '5,2,2,1,0,0', 'apportionment: party list D\'Hondt 5,2,2,1,0,0');
  // 9. blank and negative input: friendly message, no NaN
  await page.fill('.ap-h', ''); await page.waitForTimeout(200); check((await txt('.ap-err')).includes('Seats to share'), `apportionment: blank seats message (${await txt('.ap-err')})`);
  await page.fill('.ap-h', '10'); await page.fill('.ap-rows input[data-f="pop"]', '-5'); await page.waitForTimeout(200); check((await txt('.ap-err')).includes('must be a number'), 'apportionment: negative count message');
  check(!(await page.textContent('.ap')).includes('NaN'), 'apportionment: no NaN on the page');
  // 10. too few seats for Adams
  await ex(7); await page.fill('.ap-h', '3'); await page.waitForTimeout(300); check((await col('adams')) === null, 'apportionment: Adams cannot start with fewer seats than states');
  // 11. canvas drawn and a PNG downloads
  await ex(0); const dl = page.waitForEvent('download'); await page.click('.ap-png'); check((await dl).suggestedFilename() === 'apportionment.png', 'apportionment: PNG downloads');
  const px = await page.evaluate(() => { const c = document.querySelector('.ap-cv'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 3; i < d.length; i += 4) if (d[i]) n++; return n; }); check(px > 500, `apportionment: quota chart drawn (${px} px)`);
};
