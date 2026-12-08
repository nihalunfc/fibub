// #T1607 Benford's law
export const path = '/science/benford-law/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/benford-law/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').replace(/\s+/g, ' ').trim();
  // default 2^n, n = 1..1000: close conformity, chi-square about 0.16
  check((await txt('.bl-verdict')).startsWith('Close conformity') && (await txt('.bl-facts')).includes('Numbers used1,000'), `benford-law: powers of 2 conform (${(await txt('.bl-verdict')).slice(0, 80)})`);
  check((await txt('.bl-facts')).includes('Chi-square0.1585'), `benford-law: chi-square 0.1585 for 2^n (${(await txt('.bl-facts')).slice(0, 110)})`);
  await page.locator('.bl-cv').scrollIntoViewIfNeeded(); const b = await page.locator('.bl-cv').boundingBox();
  await page.mouse.click(b.x + 44 + (b.width - 54) / 18, b.y + b.height / 2); await page.waitForTimeout(200);
  check((await txt('.bl-read')).startsWith('Digit 1: 30') && (await txt('.bl-read')).includes("says 30.10%"), `benford-law: tapping bar 1 reads about 30% (${await txt('.bl-read')})`);
  // second digit and two digits
  await page.click('.bl-pos [data-p="2"]'); await page.waitForTimeout(300);
  check((await txt('.bl-verdict')).includes('second-digit') && (await txt('.bl-facts')).includes('9 degrees'), 'benford-law: second-digit test has 9 degrees of freedom');
  await page.click('.bl-pos [data-p="12"]'); await page.waitForTimeout(300);
  check((await txt('.bl-facts')).includes('89 degrees'), 'benford-law: two-digit test has 89 degrees of freedom');
  await page.click('.bl-pos [data-p="1"]');
  // broken examples
  await page.selectOption('.bl-ex', '8'); await page.waitForTimeout(500);
  check((await txt('.bl-verdict')).startsWith('Nonconformity') && (await txt('.bl-note')).includes('fewer than 2 powers of ten'), `benford-law: heights do not follow it (${(await txt('.bl-note')).slice(0, 80)})`);
  await page.selectOption('.bl-ex', '6'); await page.waitForTimeout(2000);
  check((await txt('.bl-facts')).includes('78,498'), 'benford-law: primes below 10^6 are 78,498 numbers');
  // constants of nature and scale invariance
  await page.selectOption('.bl-ex', '3'); await page.waitForTimeout(500);
  check((await txt('.bl-facts')).includes('Numbers used39') && (await txt('.bl-verdict')).includes('does not reject'), `benford-law: 39 constants are not rejected by chi-square (${(await txt('.bl-verdict')).slice(-70)})`);
  const chi = (await txt('.bl-facts')).match(/Chi-square([\d.]+)/)[1];
  await page.selectOption('.bl-ex', '0'); await page.waitForTimeout(300);
  await page.fill('.bl-k', '0.4'); await page.dispatchEvent('.bl-k', 'input'); await page.waitForTimeout(300);
  check((await txt('.bl-kv')) === '2.512' && (await txt('.bl-verdict')).startsWith('Close conformity'), `benford-law: 2^n times k = ${await txt('.bl-kv')} still conforms`);
  // paste
  await page.selectOption('.bl-ex', '10'); await page.waitForTimeout(300);
  await page.fill('.bl-text', '1250 1,380 3.4e5 abc 0 7 12 19 88 910 120000 33'); await page.waitForTimeout(300);
  check((await txt('.bl-facts')).includes('Numbers used10') && (await txt('.bl-facts')).includes('1 skipped, 1 zeros'), `benford-law: pasted numbers counted (${(await txt('.bl-facts')).slice(0, 90)})`);
  await page.fill('.bl-text', ''); await page.waitForTimeout(300);
  check((await txt('.bl-verdict')).includes('Paste some numbers') && !(await txt('.bl')).includes('NaN'), 'benford-law: empty paste box gives a prompt, no NaN');
  await page.fill('.bl-text', 'hello world'); await page.waitForTimeout(300);
  check(await page.locator('.bl-err').isVisible(), 'benford-law: text without numbers gives a message');
  // bad count
  await page.selectOption('.bl-ex', '0'); await page.fill('.bl-count', '3'); await page.dispatchEvent('.bl-count', 'change'); await page.waitForTimeout(300);
  check(await page.locator('.bl-err').isVisible(), 'benford-law: a count below 10 gives a message');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.bl-csv')]);
  check(dl.suggestedFilename().endsWith('.csv'), 'benford-law: CSV downloads');
  await page.locator('.bl-cv').scrollIntoViewIfNeeded(); await page.screenshot({ path: OUT + 'benford-law-375.png' });
};
