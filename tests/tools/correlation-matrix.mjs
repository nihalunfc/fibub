// #T1295 Correlation matrix
export const path = '/science/correlation-matrix/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  const fs = await import('node:fs');
  await page.goto(`${BASE}/science/correlation-matrix/`); await page.waitForTimeout(1200);
  const t = (s) => page.textContent(`.cm ${s}`), wait = () => page.waitForTimeout(600);
  check((await t('.cm-big')).includes('Age (years) and Systolic BP') && (await t('.cm-big')).includes('r = 0.47') && (await t('.cm-big')).includes('p = 0.010'), 'correlation-matrix: strongest pair Age and Systolic BP, r 0.47, p 0.010 (scipy.stats.pearsonr 0.46813, 0.010435)');
  { const row = (await page.locator('.cm .cm-tab tbody tr').first().innerText()).replace(/\s+/g, ' '); check(row.includes('0.468') && row.includes('0.010') && row.endsWith('29'), 'correlation-matrix: first table row has r 0.468, p 0.010, n 29 (blank dropped pairwise)'); }
  check((await page.locator('.cm .cm-tab tbody tr').count()) === 15, 'correlation-matrix: 6 columns give 15 pairs');
  check(await page.evaluate(() => { const c = document.querySelector('.cm .cm-fig'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let colored = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - d[i + 2]) > 60) colored++; return colored > 2000; }), 'correlation-matrix: heatmap canvas is coloured');
  await page.selectOption('.cm .cm-adj', 'holm'); await wait();
  { const row = (await page.locator('.cm .cm-tab tbody tr').first().innerText()).replace(/\s+/g, ' '); check(row.includes('0.157'), 'correlation-matrix: Holm adjusted p = 0.157 for the strongest pair'); }
  await page.selectOption('.cm .cm-adj', 'none'); await page.selectOption('.cm .cm-method', 'spearman'); await wait();
  check((await t('.cm-big')).includes('rho = 0.45') && (await t('.cm-pairline')).includes('Spearman rho'), 'correlation-matrix: Spearman strongest rho 0.45');
  await page.selectOption('.cm .cm-method', 'kendall'); await wait();
  check((await t('.cm-pairline')).includes('Kendall tau-b'), 'correlation-matrix: Kendall chosen');
  await page.selectOption('.cm .cm-method', 'pearson'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cm .dl [data-f=pcsv]')]); const f = OUT + 'corr-pairs.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n'); check(r.length === 16 && r[0] === 'x,y,method,r,p,p_adjusted,n' && r[1].startsWith('Age (years),Systolic BP,pearson,0.468'), 'correlation-matrix: pairs CSV'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.cm .dl [data-f=svg]')]); const f = OUT + 'corr.svg'; await d.saveAs(f); const s = fs.readFileSync(f, 'utf8'); check(s.startsWith('<?xml') && s.includes('Systolic BP'), 'correlation-matrix: SVG download'); }
  await page.fill('.cm .cm-data', 'a\tb\n1\t5\n2\t5\n3\t5\n4\t5'); await wait();
  check((await t('.cm-big')).includes('No pair had enough varying numbers') && !(await page.textContent('.cm')).includes('NaN'), 'correlation-matrix: constant column gives a message, no NaN');
  await page.fill('.cm .cm-data', 'a\n1'); await wait();
  check((await t('.cm-err')).includes('at least 3 rows') && await page.isHidden('.cm .cm-big'), 'correlation-matrix: too little data gives a message');
  await page.fill('.cm .cm-data', 'a;b\n1;2\n2;4\n3;7\n4;8\n5;11'); await wait();
  check((await t('.cm-big')).includes('r = 0.99'), 'correlation-matrix: semicolon data works (r 0.99)');
};
