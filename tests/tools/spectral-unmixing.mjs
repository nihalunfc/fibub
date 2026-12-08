// #T1887 Spectral unmixing
export const path = '/science/spectral-unmixing/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}/science/spectral-unmixing/`); await page.waitForTimeout(5000);
  const t = (c) => page.textContent('.su ' + c), wait = (ms = 900) => page.waitForTimeout(ms);
  await wait(3000);
  check((await t('.su-prog')).startsWith('Done'), 'spectral-unmixing: the example is unmixed');
  check((await page.locator('.su .su-grid canvas').count()) === 5, 'spectral-unmixing: three unmixed channels, the residual and the merged picture are shown');
  check((await t('.su-diag')).includes('Condition number 2') || (await t('.su-diag')).includes('Condition number 3'), 'spectral-unmixing: the condition number is reported');
  { const xt = await t('.su-xt'); check(xt.includes('Dye A') && xt.includes('100'), 'spectral-unmixing: crosstalk matrix has 100 % on its diagonal'); }
  await page.fill('.su .su-ref', 'channel\tA\tB\n1\t1\t2\n2\t2\t4\n3\t3\t6\n4\t4\t8'); await wait(1500);
  check((await t('.su-err3')).includes('cannot be separated'), 'spectral-unmixing: proportional references are explained');
  await page.click('.su .su-ex'); await wait(3500);
  { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.su .su-tif')]); const f = OUT + 'su.tif'; await d.saveAs(f); const b = readFileSync(f); check(b.length > 96 * 96 * 4 * 4 && b[0] === 0x49, 'spectral-unmixing: the TIFF stack downloads'); }
  await page.click('.su .su-modes button[data-m=spec]'); await wait(1200);
  { const tab = await t('.su-stab'); check(tab.includes('0.8') && tab.includes('0.3') && tab.includes('0.5'), 'spectral-unmixing: the spectrum example recovers 0.8, 0.3 and 0.5'); }
  await page.fill('.su .su-st', 'x y\n1 2'); await wait(); check((await t('.su-err2')).length > 0, 'spectral-unmixing: a too-small table gives a friendly message');
};
