// #T2210 DMFT solver
export const path = '/science/dmft-solver/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const R = '.dmf ';
  const txt = (c) => page.textContent(R + c);
  await page.goto(`${BASE}/science/dmft-solver/`);
  await page.waitForFunction(() => (document.querySelector('.dmf .dm-wfacts')?.textContent ?? '').includes('Coexistence'), null, { timeout: 60000 });
  { const t = await txt('.dm-facts'); check(t.includes('0.3456') && t.includes('metal') && t.includes('0.09108'), `dmft: U = 2 IPT gives Z = 0.3456, d = 0.0911 (${t.slice(0, 160)})`); }
  { const t = await txt('.dm-sfacts'); check(t.includes('0.635') || t.includes('0.634'), `dmft: A(0) pinned near 2/pi (${t.slice(0, 80)})`); }
  { const t = await txt('.dm-wfacts'); check(t.includes('2.60 to 3.20'), `dmft: coexistence 2.6 to 3.2 D at T = 0.01 (${t.slice(0, 120)})`); }
  check(await page.isVisible(R + '.dm-f1') && await page.isVisible(R + '.dm-f3'), 'dmft: plots drawn');
  await page.selectOption(R + '.dm-pre', 'mott');
  await page.waitForFunction(() => (document.querySelector('.dmf .dm-facts')?.textContent ?? '').includes('Mott insulator'), null, { timeout: 30000 });
  check(true, 'dmft: U = 4 is a Mott insulator');
  await page.fill(R + '.dm-u', '-1'); await page.waitForTimeout(700);
  check((await txt('.dm-err')).includes('U:') && !(await page.textContent('body')).includes('NaN'), 'dmft: friendly message for negative U, no NaN');
  await page.selectOption(R + '.dm-pre', 'ed');
  await page.waitForFunction(() => (document.querySelector('.dmf .dm-facts')?.textContent ?? '').includes('Bath levels'), null, { timeout: 60000 });
  { const t = await txt('.dm-facts'); check(t.includes('0.26'), `dmft: ED 4 bath sites Z about 0.265 (${t.slice(0, 120)})`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dm-csv3')]); const f = OUT + 'dmft.csv'; await d.saveAs(f); const rows = readFileSync(f, 'utf8').trim().split('\n'); check(rows[0].startsWith('U,Z_up') && rows.length === 27, `dmft: sweep CSV (${rows.length} rows)`); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click(R + '.dl [data-f=png]')]); check(d.suggestedFilename() === 'dmft-solver.png', 'dmft: report image download'); }
};
