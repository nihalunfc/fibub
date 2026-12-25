// #T1337 PINN playground
export const path = '/science/physics-informed-nets/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/physics-informed-nets/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.pn ${s}`)).trim();
  const go = async (i, k) => { await page.evaluate(([i, k]) => { window.__pinn.select(i); window.__pinn.train(k); }, [i, k]); await page.waitForTimeout(300); };
  await go(0, 1500);
  check((await txt('.pn-status')).includes('Learned') && !(await page.textContent('.pn')).includes('NaN'), 'pinn: decay is learned: ' + (await txt('.pn-status')));
  check((await txt('.pn-facts')).includes('RK4'), 'pinn: RK4 comparison shown');
  const nonblank = await page.evaluate(() => { const c = document.querySelector('.pn-main'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let k = 0; for (let i = 0; i < d.length; i += 4) if (d[i] !== d[0]) k++; return k; });
  check(nonblank > 500, 'pinn: the solution plot is drawn');
  await go(4, 2500); check(/Fooled|Failed/.test(await txt('.pn-status')) && (await txt('.pn-why')).includes('Why'), 'pinn: stiff decay fails and says why: ' + (await txt('.pn-status')));
  await go(6, 1800); check((await txt('.pn-status')).includes('Fooled'), 'pinn: no starting condition gives a fooled network: ' + (await txt('.pn-status')));
  await go(5, 2500); check(/Fooled|Failed/.test(await txt('.pn-status')), 'pinn: fast oscillation fails');
  await go(3, 400); check(!(await page.$eval('.pn-view', (e) => e.hidden)) && (await page.$$('.pn-prof')).length === 1, 'pinn: heat equation shows map and slice');
  await page.click('.pn-view button[data-v=err]'); await page.waitForTimeout(300);
  check((await txt('.pn-cap1')).includes('Network minus exact'), 'pinn: error view available');
};
