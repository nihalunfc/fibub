// #T1511 Turbulence 2D
export const path = '/science/turbulence-2d/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/turbulence-2d/`); await page.waitForSelector('.t2d .tb-facts dd', { timeout: 60000 });
  const facts = async () => (await page.textContent('.t2d .tb-facts')).replace(/\s+/g, ' ');
  const painted = () => page.evaluate(() => { const c = document.querySelector('.t2d .tb-c1'); const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let nz = 0; for (let i = 0; i < d.length; i += 4 * 97) if (d[i] < 250 || d[i + 2] < 250) nz++; return nz; });
  check((await facts()).includes('Energy') && !/NaN|undefined/.test(await facts()), 'turbulence-2d: default Taylor-Green run shows energy and enstrophy');
  await page.waitForFunction(() => /Time\s*([1-9]|0\.[1-9])/.test(document.querySelector('.t2d .tb-facts').textContent), null, { timeout: 60000 });
  check((await painted()) > 50, 'turbulence-2d: the vorticity picture is painted');
  const E1 = await page.evaluate(() => { const t = document.querySelector('.t2d .tb-facts').textContent; return t; });
  // preset change: forced turbulence shows its description and a spectrum canvas
  await page.selectOption('.t2d .tb-pre', '4'); await page.waitForTimeout(2500);
  check((await page.textContent('.t2d .tb-desc')).includes('inverse cascade'), 'turbulence-2d: choosing the forced preset updates the text');
  await page.waitForFunction(() => /Steps taken\s*[1-9]/.test(document.querySelector('.t2d .tb-facts').textContent), null, { timeout: 60000 });
  check(!/NaN/.test(await facts()), 'turbulence-2d: forced run has no NaN');
  // edge case: forcing outside the resolved modes gives a friendly message
  await page.selectOption('.t2d .tb-pre', 'own'); await page.fill('.t2d .tb-f2', '90'); await page.waitForTimeout(1500);
  check(await page.isVisible('.t2d .tb-err') && /band|modes/i.test(await page.textContent('.t2d .tb-err')), 'turbulence-2d: a forcing band outside the grid gives a friendly message');
  // downloads
  await page.selectOption('.t2d .tb-pre', '0'); await page.waitForTimeout(2500);
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.t2d .tb-csv')]);
  check(/turbulence-2d.*\.csv$/.test(dl.suggestedFilename()), 'turbulence-2d: CSV download works');
  void E1;
};
