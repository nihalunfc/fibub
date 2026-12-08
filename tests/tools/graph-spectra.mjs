// #T1392 Graph spectra
export const path = '/science/graph-spectra/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/graph-spectra/`); await page.waitForTimeout(1200);
  const facts = async () => (await page.textContent('.gs .gs-facts')).replace(/\s+/g, ' ');
  // path of 7: lambda2 = 2 - 2cos(pi/7) = 0.1981
  check((await facts()).includes('0.1981') && (await facts()).includes('Vertices7'), 'graph-spectra: path of 7 has lambda2 0.1981');
  await page.selectOption('.gs .gs-ex', 'petersen'); await page.waitForTimeout(300);
  check((await facts()).includes('2000'), 'graph-spectra: Petersen has 2000 spanning trees');
  check((await page.textContent('.gs .gs-vals')).includes('×5') && (await page.textContent('.gs .gs-cheeger')).includes('bounds hold'), 'graph-spectra: Petersen spectrum repeats and Cheeger bounds hold');
  await page.selectOption('.gs .gs-ex', 'two'); await page.waitForTimeout(300);
  check((await page.textContent('.gs .gs-status')).includes('Disconnected') && (await facts()).includes('Separate pieces2') && (await facts()).includes('none'), 'graph-spectra: two triangles are disconnected, no spanning tree');
  await page.selectOption('.gs .gs-ex', 'cospec5'); await page.waitForTimeout(300);
  check((await page.textContent('.gs .gs-note')).includes('Same adjacency eigenvalues as its twin: yes'), 'graph-spectra: star and square share the adjacency spectrum');
  await page.click('.gs .gs-twin'); await page.waitForTimeout(300);
  check((await page.textContent('.gs .gs-note')).includes('Same Laplacian eigenvalues: no'), 'graph-spectra: twin has a different Laplacian spectrum');
  await page.fill('.gs .gs-text', '1-2, 2-3, 3-1, 3-4'); await page.waitForTimeout(300);
  check((await facts()).includes('Vertices4') && (await facts()).includes('Edges4') && (await facts()).includes('Spanning trees3'), 'graph-spectra: typed edge list is read (triangle with a tail, 3 trees)');
  await page.fill('.gs .gs-text', '1-1'); await page.waitForTimeout(300);
  check((await page.textContent('.gs .gs-err')).includes('itself') && !(await page.textContent('.gs')).includes('NaN'), 'graph-spectra: a loop gives a friendly message, no NaN');
};
