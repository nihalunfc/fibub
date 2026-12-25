// #T1284 Eigen visualiser
export const path = '/science/eigen-visualiser/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/eigen-visualiser/`); await page.waitForTimeout(800);
  const txt = async (s) => (await page.textContent(s)).replace(/\s+/g, ' ').trim();
  const pick = async (id) => { await page.selectOption('.ev-ex', id); await page.waitForTimeout(500); };
  check((await txt('.ev-tbl')).includes('2(1, 0)') && (await txt('.ev-facts')).includes('Singular values2, 0.5'), 'eigen-visualiser: diag(2, 0.5) has eigenvalues 2 and 0.5 and singular values 2, 0.5');
  await pick('fib');
  check((await txt('.ev-tbl')).includes('1.618') && (await txt('.ev-pt')).includes('|λ2/λ1| = 0.38197'), 'eigen-visualiser: Fibonacci matrix has eigenvalue 1.618 and power-method rate 0.38197');
  await pick('jordan');
  check((await txt('.ev-pills')).includes('Defective') && (await txt('.ev-tbl')).includes('1 independent of 2'), 'eigen-visualiser: Jordan block [[1,1],[0,1]] is defective with one eigenvector');
  await page.fill('.ev-eps', '1e-8');
  check((await txt('.ev-sens')).includes('up to 0.0001 '), 'eigen-visualiser: perturbing the Jordan block by 1e-8 moves the eigenvalues by 1e-4 (square root)');
  await pick('rotate');
  check((await txt('.ev-pills')).includes('Complex eigenvalues') && (await txt('.ev-tbl')).includes('no real vector'), 'eigen-visualiser: a 45 degree rotation has complex eigenvalues and no real eigenvector');
  await pick('singular');
  check((await txt('.ev-pills')).includes('Determinant 0') && (await txt('.ev-tbl')).includes('5(') && (await txt('.ev-tbl')).includes('0('), 'eigen-visualiser: [[1,2],[2,4]] collapses: eigenvalues 5 and 0');
  await pick('nearly');
  check((await txt('.ev-pills')).includes('Nearly defective'), 'eigen-visualiser: the nearly defective matrix is flagged');
  // Typed entries and a bad entry
  await page.fill('.ev-mat input >> nth=0', 'abc');
  check((await page.locator('.ev-err').isVisible()) && (await txt('.ev-err')).includes('Row 1, column 1') && !(await page.textContent('.ev')).includes('NaN'), 'eigen-visualiser: a bad entry gives a message, no NaN');
  // 3 x 3
  await page.click('.ev-n[data-n="3"]'); await page.waitForTimeout(600);
  check((await txt('.ev-tbl')).includes('3.4142') && (await txt('.ev-tbl')).includes('0.58579'), 'eigen-visualiser: 3x3 [[2,1,0],[1,2,1],[0,1,2]] has eigenvalues 2 + sqrt 2, 2, 2 - sqrt 2');
  await pick('jordan3');
  check((await txt('.ev-pills')).includes('Defective') && (await txt('.ev-tbl')).includes('1 independent of 3'), 'eigen-visualiser: 3x3 Jordan block has 1 eigenvector for a triple eigenvalue');
};
