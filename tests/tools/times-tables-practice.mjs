// #T1245 Times tables practice
export const path = '/everyday/times-tables-practice/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/times-tables-practice/`); await page.waitForTimeout(500);
  const t = async (c) => (await page.textContent(`.ttp ${c}`)).trim();
  check((await page.locator('.ttp .ttp-tbl tr').count()) === 2 && (await t('.ttp-tbl')).includes('84'), 'ttp: chart for the 7 table (header + one row, ends 84)');
  await page.click('.ttp .ttp-start');
  check((await t('.ttp-q')) === '7 × 1 = ?' && (await t('.ttp-prog')) === 'Question 1 of 12', 'ttp: in order starts at 7 x 1, 12 questions');
  for (let m = 1; m <= 12; m++) {
    check_q: {
      const txt = await t('.ttp-q'); if (txt !== `7 × ${m} = ?`) { check(false, 'ttp: order wrong at ' + m + ' got ' + JSON.stringify(txt) + ' ' + (await page.textContent('.ttp')).slice(0,200)); break check_q; }
    }
    await page.fill('.ttp [data-k="answer"]', String(m === 8 ? 54 : 7 * m)); await page.press('.ttp [data-k="answer"]', 'Enter');
    if (m < 12) await page.waitForFunction((n) => document.querySelector('.ttp-q').textContent.startsWith(`7 × ${n}`), m + 1, { timeout: 4000 });
  }
  await page.waitForSelector('.ttp .ttp-end:not([hidden])', { timeout: 4000 });
  check((await t('.ttp-score')) === '11 out of 12 (92%)', 'ttp: 11 of 12 = 92%');
  check((await t('.ttp-tricky')).includes('7 × 8 = 56 (missed 1 time)'), 'ttp: tricky fact 7 x 8 listed');
  check(await page.evaluate(() => localStorage.getItem('fibub-ttp-best-v1')) === null, 'ttp: no best score stored without opt-in');
  await page.check('.ttp .ttp-ck'); await page.click('.ttp .ttp-drill');
  check((await t('.ttp-q')) === '7 × 8 = ?' && (await t('.ttp-prog')) === 'Question 1 of 1', 'ttp: drill gives only the tricky fact');
  await page.fill('.ttp [data-k="answer"]', 'abc'); await page.press('.ttp [data-k="answer"]', 'Enter');
  check((await t('.ttp-fb')).includes('whole number'), 'ttp: junk answer gives a message');
  await page.click('.ttp .ttp-stop');
  check((await t('.ttp-score')) === '0 out of 0', 'ttp: stop with no answers is 0 out of 0, no NaN');
  await page.click('.ttp .ttp-back');
  await page.click('.ttp [data-all="0"]'); await page.click('.ttp .ttp-start');
  check((await t('.ttp-err')).includes('at least one table'), 'ttp: no tables gives a message');
  await page.click('.ttp [data-n="3"]'); await page.selectOption('.ttp [data-k="mode"]', 'timed'); await page.click('.ttp .ttp-start');
  check((await t('.ttp-clock')).endsWith('s') && (await t('.ttp-q')).startsWith('3 ×'), 'ttp: timed mode shows the clock');
  await page.fill('.ttp [data-k="answer"]', '1'); await page.press('.ttp [data-k="answer"]', 'Enter');
  await page.waitForTimeout(1500); await page.click('.ttp .ttp-stop');
  await page.click('.ttp .ttp-drill');
  check((await t('.ttp-clock')) === '' && (await t('.ttp-prog')) === 'Question 1 of 1', 'ttp: tricky-fact drill after a timed round runs in order with no clock');
  await page.fill('.ttp [data-k="answer"]', '0'); await page.press('.ttp [data-k="answer"]', 'Enter');
  await page.waitForSelector('.ttp .ttp-end:not([hidden])', { timeout: 4000 });
  check((await t('.ttp-score')) === '0 out of 1 (0%)', 'ttp: timed-round drill ends after its last fact');
};
