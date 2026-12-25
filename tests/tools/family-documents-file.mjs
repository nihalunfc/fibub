// #T2382 family-documents-file
export const path = '/documents/family-documents-file/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.fdf .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.fdf ${s}`)).trim(), all = () => page.textContent('.fdf .ft-report');
  check((await t('.ft-big')) === '2 listed, 7 common ones not covered yet', 'family file: 7 missing');
  await page.fill('.fdf [data-r="where"] >> nth=0', 'PIN: 4821'); check((await t('.ft-big')).includes('a password or PIN') && (await page.isDisabled('.fdf [data-f="pdf"]')), 'family file: a PIN stops the download');
  await page.fill('.fdf [data-r="where"] >> nth=0', 'The password is in the safe'); check((await t('.ft-big')).startsWith('2 listed'), 'family file: saying where it is kept is fine');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.fdf [data-f="pdf"]')]);
  await d.saveAs(`${OUT}family-documents-file.pdf`); check(readFileSync(`${OUT}family-documents-file.pdf`).subarray(0, 4).toString('latin1') === '%PDF', 'family-documents-file: pdf downloads');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-family-file-v1'));
  check((await kept()) === null, 'family file: nothing kept until the box is ticked');
  await page.check('.fdf .ft-keep'); check((await kept()) !== null, 'family file: kept when ticked');
  await page.click('.fdf .ft-clear'); check((await kept()) === null, 'family file: Clear removes it');
  check(!(await page.textContent('.fdf .ft-out')).includes('NaN'), 'family-documents-file: no NaN');
};
