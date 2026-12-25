// #T2375 roommate-agreement-maker
export const path = '/documents/roommate-agreement-maker/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForFunction(() => document.querySelector('.rma .ft-big')?.textContent);
  const t = async (s) => (await page.textContent(`.rma ${s}`)).trim(), all = () => page.textContent('.rma .ft-report');
  check((await t('.ft-big')) === 'Ready: 2 housemates, $2,100.00 a month', 'agreement: shares match');
  await page.fill('.rma [data-k="rent"]', '2250'); check((await t('.ft-big')) === 'Rent shares are $150.00 less than the rent', 'agreement: shares short');
  check((await all()).includes('Quiet hours'), 'agreement: rules are in the text'); await page.fill('.rma [data-k="quiet"]', ''); check(!(await all()).includes('Quiet hours'), 'agreement: an empty rule is left out');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.rma [data-f="docx"]')]);
  await d.saveAs(`${OUT}roommate-agreement-maker.docx`); check(readFileSync(`${OUT}roommate-agreement-maker.docx`).subarray(0, 2).toString('latin1') === 'PK', 'roommate-agreement-maker: docx downloads');
  const kept = () => page.evaluate(() => localStorage.getItem('fibub-roommate-agreement-v1'));
  check((await kept()) === null, 'agreement: nothing kept until the box is ticked');
  await page.check('.rma .ft-keep'); check((await kept()) !== null, 'agreement: kept when ticked');
  await page.click('.rma .ft-clear'); check((await kept()) === null, 'agreement: Clear removes it');
  check(!(await page.textContent('.rma .ft-out')).includes('NaN'), 'roommate-agreement-maker: no NaN');
};
