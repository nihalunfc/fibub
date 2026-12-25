// #T1369 Calculus of variations
export const path = '/science/calculus-of-variations/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/calculus-of-variations/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const ex = async (label) => { await page.selectOption('.cv .cv-ex', { label }); await page.waitForTimeout(900); };
  // shortest path: action sqrt(2)
  await ex('Shortest path: L = √(1 + p²) is a straight line');
  check((await txt('.cv-facts')).includes('1.414214'), 'calculus-of-variations: shortest path action is sqrt 2');
  // trial wiggle raises the action
  await page.fill('.cv-eps', '0.3'); await page.dispatchEvent('.cv-eps', 'input'); await page.waitForTimeout(500);
  check((await txt('.cv-facts')).includes('action went up'), 'calculus-of-variations: wiggling the straight line raises the action');
  // catenary
  await ex('Catenary L = y √(1 + p²): the hanging chain or the soap film');
  check((await txt('.cv-facts')).includes('Legendre') && (await txt('.cv-note')).includes('differs from it by'), 'calculus-of-variations: catenary solved and compared with cosh');
  // brachistochrone race numbers
  await ex('Brachistochrone race: cycloid beats the straight chute');
  const f = await txt('.cv-facts'); check(f.includes('0.693') && f.includes('0.814'), 'calculus-of-variations: cycloid 0.6934 s vs straight 0.8141 s');
  await page.click('.cv-race'); await page.waitForTimeout(500);
  // soap film numbers
  await ex('Soap film between two rings: two catenoids');
  const g = await txt('.cv-facts'); check(g.includes('0.66274') && g.includes('0.52770'), 'calculus-of-variations: Goldschmidt limits 0.66274 and 0.5277');
  await ex('Broken: the soap film snaps at 0.6627 (Goldschmidt)');
  check((await txt('.cv-status')).includes('two flat discs'), 'calculus-of-variations: above the limit the film becomes two discs');
  // broken: conjugate point
  await ex('Broken: no solution at a conjugate point (y″ = −y over length π)');
  check((await txt('.cv-status')).includes('No stationary curve'), 'calculus-of-variations: conjugate point reported honestly');
  await ex('Broken: L = y′ has no equation to solve');
  check((await txt('.cv-note')).includes('L_pp = 0'), 'calculus-of-variations: L = y\' flagged');
  await ex('Broken: a chain shorter than the gap cannot hang');
  check((await txt('.cv-status')).includes('cannot hang'), 'calculus-of-variations: short chain cannot hang');
  await ex('Isoperimetric: a semicircle encloses the most area');
  check((await txt('.cv-facts')).includes('0.392699'), 'calculus-of-variations: semicircle area pi/8 for a wall of 1');
};
