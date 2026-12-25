// #T2381 care-rota-maker
export const path = '/everyday/care-rota-maker/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.crm .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.crm ${s}`)).trim(), all = () => page.textContent('.crm .ft-report');
  check((await t('.ft-big')) === 'All 12 visits are covered', 'rota: 12 covered');
  await page.fill('.crm [data-r="max"] >> nth=0', '1'); check(/visits still need someone/.test(await t('.ft-big')) && (await all()).includes('NEEDS SOMEONE'), 'rota: gaps shown');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.crm [data-f="pdf"]')]);
  await d.saveAs(`${OUT}care-rota-maker.pdf`); check(readFileSync(`${OUT}care-rota-maker.pdf`).subarray(0, 4).toString('latin1') === '%PDF', 'care-rota-maker: pdf downloads');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-care-rota-v1'));
  check((await kept()) === null, 'rota: nothing kept until the box is ticked');
  await page.check('.crm .ft-keep'); check((await kept()) !== null, 'rota: kept when ticked');
  await page.click('.crm .ft-clear'); check((await kept()) === null, 'rota: Clear removes it');
  check(!(await page.textContent('.crm .ft-out')).includes('NaN'), 'care-rota-maker: no NaN');
};
