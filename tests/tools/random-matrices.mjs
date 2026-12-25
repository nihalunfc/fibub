// #T1315 Random matrices
export const path = '/science/random-matrices/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/random-matrices/`, { timeout: 180000 });
  const t = (c) => page.textContent('.rmx ' + c);
  await page.waitForSelector('.rmx .rm-out:not([hidden])', { timeout: 120000 }); await page.waitForTimeout(500);
  const m = (await t('.rm-big')).match(/<r> = ([0-9.]+)/);
  check(m && Math.abs(Number(m[1]) - 0.53) < 0.02, 'random-matrices: default GOE shows <r> near 0.53 (' + (m && m[1]) + ')');
  await page.selectOption('.rmx .rm-pre', '4'); await page.waitForFunction(() => document.querySelector('.rmx .rm-big')?.textContent.includes('1500 samples'), null, { timeout: 120000 });
  check((await t('.rm-facts')).includes('Tracy-Widom') && await page.isVisible('.rmx .rm-twbox'), 'random-matrices: GUE edge example shows the Tracy-Widom comparison');
  await page.fill('.rmx .rm-N', '5'); await page.click('.rmx .rm-run'); await page.waitForTimeout(500);
  check((await t('.rm-err')).includes('at least 10'), 'random-matrices: size 5 gives a friendly message');
  await page.fill('.rmx .rm-paste', Array.from({ length: 80 }, (_, i) => (i * i * 0.01 + ((i * 7919) % 13) * 0.3).toFixed(4)).join('\n'));
  await page.click('.rmx .rm-classify'); await page.waitForSelector('.rmx .rm-cout:not([hidden])', { timeout: 30000 });
  check((await t('.rm-cbig')).includes('<r>'), 'random-matrices: pasted spectrum is classified');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rmx .rm-csv')]); const f = OUT + 'rm.csv'; await d.saveAs(f); check(readFileSync(f, 'utf8').startsWith('table,'), 'random-matrices: CSV download'); }
};
