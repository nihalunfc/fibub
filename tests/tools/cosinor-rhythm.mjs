// #T1769 Rhythm analysis
export const path = '/science/cosinor-rhythm/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/cosinor-rhythm/`); await page.waitForTimeout(3500);
  const t = (c) => page.textContent('.cr ' + c), wait = (ms = 800) => page.waitForTimeout(ms);
  { const f = await t('.cr-facts'); check(f.includes('36.84') && f.includes('0.3671') && f.includes('17.53') && f.includes('69.3%'), 'rhythm: example cosinor (MESOR 36.84, amplitude 0.3671, peak 17.53 h, 69.3% rhythm)'); }
  check((await t('.cr-verdict')).startsWith('A 24 h rhythm is present'), 'rhythm: verdict says a rhythm is present');
  check((await t('.cr-pgv')).includes('24.4') && (await t('.cr-pgv')).includes('power 0.708'), 'rhythm: Lomb-Scargle peak near 24.4 h with power 0.708');
  check((await t('.cr-phtab')).includes('+0.82'), 'rhythm: phase shift of about +0.82 h between the two halves');
  await page.selectOption('.cr .cr-pm', 'fit'); await wait();
  check((await t('.cr-facts')).includes('24.31') && (await t('.cr-note')).includes('Best period 24.31'), 'rhythm: fitted period 24.31 h');
  await page.selectOption('.cr .cr-h', '2'); await wait(); check((await page.locator('.cr .cr-tab tbody tr').count()) === 2, 'rhythm: two harmonics give two component rows');
  await page.click('.cr .cr-pgm button[data-k=chi]'); await wait(); check((await t('.cr-pgv')).startsWith('Strongest period'), 'rhythm: chi-square periodogram');
  await page.fill('.cr .cr-in', 'hello'); await wait(900); check((await t('.cr-err')).includes('could not find rows of numbers'), 'rhythm: text without numbers gives a friendly message');
  await page.fill('.cr .cr-in', '0\t1\n1\t2\n2\t1\n3\t2\n4\t1\n5\t2\n6\t1\n7\t2\n8\t1'); await wait(900); await page.selectOption('.cr .cr-pm', 'fix'); await page.fill('.cr .cr-p', '0'); await wait();
  check((await t('.cr-err2')).includes('above 0'), 'rhythm: a period of 0 is explained');
  await page.click('.cr .cr-ex'); await wait(1500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cr .cr-csv')]); const f = OUT + 'cr.csv'; await d.saveAs(f); const r = readFileSync(f, 'utf8').trim().split('\n'); check(r[0].includes('parameter') && r.some((l) => l.startsWith('mesor,36.83')), 'rhythm: results CSV'); }
};
