// #T2370 rental-condition-report
export const path = '/documents/rental-condition-report/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.rcr .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.rcr ${s}`)).trim(), all = () => page.textContent('.rcr .ft-report');
  check((await t('.ft-big')) === '0 of 21 items checked at move-in', 'condition: 21 items to start');
  const png = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==';
  await page.selectOption('.rcr .ft-row >> nth=0 >> [data-r="in"]', 'Good'); await page.selectOption('.rcr .ft-row >> nth=0 >> [data-r="out"]', 'Damaged');
  check((await t('.ft-mean')).includes('1 with new damage') && (await all()).includes('Damage'), 'condition: good to damaged is new damage');
  await page.setInputFiles('.rcr-file', [{ name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }, { name: 'b.jpg', mimeType: 'image/jpeg', buffer: Buffer.from('nope') }]);
  await page.waitForSelector('.rcr-shots figure'); check((await t('.rcr-msg')).includes('b.jpg could not be opened') && (await all()).includes('Photo 1'), 'condition: photo joins the report, a broken one is named');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rcr [data-f="pdf"]')]);
  await d.saveAs(`${OUT}rental-condition-report.pdf`); check(readFileSync(`${OUT}rental-condition-report.pdf`).subarray(0, 4).toString('latin1') === '%PDF', 'rental-condition-report: pdf downloads');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-condition-report-v1'));
  check((await kept()) === null, 'condition: nothing kept until the box is ticked');
  await page.check('.rcr .ft-keep'); check((await kept()) !== null, 'condition: kept when ticked');
  await page.click('.rcr .ft-clear'); check((await kept()) === null, 'condition: Clear removes it');
  check(!(await page.textContent('.rcr .ft-out')).includes('NaN'), 'rental-condition-report: no NaN');
};
