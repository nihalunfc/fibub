// #T1296 Cluster heatmap
export const path = '/science/cluster-heatmap/';
export default async ({ page, check, BASE, OUT }) => {
  const fs = await import('node:fs');
  await page.goto(`${BASE}/science/cluster-heatmap/`); await page.waitForTimeout(1200);
  const t = (s) => page.textContent(`.ch ${s}`), wait = () => page.waitForTimeout(700);
  check((await t('.ch-big')).startsWith('24 rows by 9 columns, average linkage'), 'cluster-heatmap: example 24 x 9, average linkage');
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ch .dl [data-f=csv]')]); const f = OUT + 'ch.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n');
    check(r.length === 25 && r[0] === ',DrugA_3,DrugA_1,DrugA_2,DrugB_3,DrugB_1,DrugB_2,Ctrl_2,Ctrl_1,Ctrl_3' && r[1].startsWith('HIF1A,') && r[24].startsWith('MKI67,'), 'cluster-heatmap: CSV lists rows and columns in dendrogram order (checked against scipy order)'); }
  await page.fill('.ch .ch-kr', '4'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ch .dl [data-f=csv]')]); const f = OUT + 'ch2.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n'); check(r[0].endsWith(',kmeans_group') && r.slice(1).map((l) => l.split(',').pop()).join('') === '333333442222244444411111'.slice(0, 0) + '333333442222244444411111', 'cluster-heatmap: k-means 4 groups added as a CSV column'); }
  await page.selectOption('.ch .ch-link', 'ward'); await page.selectOption('.ch .ch-metric', 'correlation'); await wait();
  check((await t('.ch-sub')).includes('Ward linkage needs Euclidean') && (await t('.ch-big')).includes('ward linkage'), 'cluster-heatmap: Ward with Pearson switches to Euclidean and says so');
  await page.selectOption('.ch .ch-link', 'complete'); await page.selectOption('.ch .ch-metric', 'manhattan'); await page.uncheck('.ch .ch-crow'); await wait();
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ch .dl [data-f=csv]')]); const f = OUT + 'ch3.csv'; await d.saveAs(f); const r = fs.readFileSync(f, 'utf8').trim().split('\n'); check(r[1].startsWith('GAPDH,') && (await t('.ch-big')).includes('manhattan'), 'cluster-heatmap: rows left in input order when not clustered'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ch .dl [data-f=svg]')]); const f = OUT + 'ch.svg'; await d.saveAs(f); const s = fs.readFileSync(f, 'utf8'); check(s.startsWith('<?xml') && s.includes('Ctrl_1') && s.includes('<polyline'), 'cluster-heatmap: SVG with labels and dendrogram lines'); }
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.ch .dl [data-f=png]')]); check(d.suggestedFilename() === 'cluster-heatmap-300dpi.png', 'cluster-heatmap: PNG 300 dpi download'); }
  await page.fill('.ch .ch-data', 'g\ts1\ts2\nA\t1\t-5'); await wait();
  check((await t('.ch-err')).includes('header row and at least 2 rows'), 'cluster-heatmap: too little data message');
  await page.fill('.ch .ch-data', 'g\ts1\ts2\nA\t1\t-5\nB\t2\t3\nC\t3\t9'); await wait();
  check((await t('.ch-err')).includes('log2(x + 1) needs values of -1 or more') && !(await page.textContent('.ch')).includes('NaN'), 'cluster-heatmap: negative values with log2 give a message');
  await page.selectOption('.ch .ch-log', '0'); await wait();
  check((await t('.ch-big')).startsWith('3 rows by 2 columns'), 'cluster-heatmap: small matrix, no transform');
};
