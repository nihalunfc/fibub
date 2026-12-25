// #T2032 Polymer SCFT
export const path = '/science/polymer-scft/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/polymer-scft/`);
  const t = (c) => page.textContent('.pst ' + c);
  const ready = () => document.querySelector('.pst .ps-stat')?.textContent === 'Ready' && !document.querySelector('.pst .ps-out')?.hidden;
  await page.waitForFunction(ready, null, { timeout: 180000 });
  check((await t('.ps-big')).includes('Lamellae') && (await t('.ps-big')).includes('2.95'), 'polymer-scft: chi N = 12 lamellae, F about 2.95 kT');
  check((await t('.ps-facts')).includes('10.495'), 'polymer-scft: Leibler ODT 10.495 shown');
  check(await page.$eval('.pst .ps-f1', (c) => c.width > 100), 'polymer-scft: profile figure drawn');
  await page.selectOption('.pst .ps-pre', 'below');
  await page.waitForFunction(() => /disordered/i.test(document.querySelector('.pst .ps-big')?.textContent ?? '') && document.querySelector('.pst .ps-stat')?.textContent === 'Ready', null, { timeout: 180000 });
  check(/disordered/i.test(await t('.ps-big')), 'polymer-scft: chi N = 9 is disordered');
  await page.selectOption('.pst .ps-pre', 'brushw');
  await page.waitForFunction(() => /Brush height/.test(document.querySelector('.pst .ps-big')?.textContent ?? '') && document.querySelector('.pst .ps-stat')?.textContent === 'Ready', null, { timeout: 180000 });
  check((await t('.ps-facts')).includes('Strong-stretching'), 'polymer-scft: brush shows height and strong-stretching limit');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pst .ps-csv1')]);
  check(d.suggestedFilename().endsWith('.csv'), 'polymer-scft: profile CSV downloads');
};
