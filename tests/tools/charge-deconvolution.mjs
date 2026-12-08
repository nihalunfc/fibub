// #T1593 Charge deconvolution
export const path = '/science/charge-deconvolution/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/charge-deconvolution/`); await page.waitForTimeout(1500);
  const txt = async (s) => (await page.textContent(`.cd ${s}`)).trim();
  const big = await txt('.cd-big');
  const m = /Neutral mass ([\d,.]+) u/.exec(big);
  check(m && Math.abs(Number(m[1].replace(/,/g, '')) - 16951.49) < 0.2, 'charge-deconvolution: example protein gives 16,951.5 u (' + big + ')');
  check((await txt('.cd-sub')).includes('16 charge states (z = 10 to 25)'), 'charge-deconvolution: 16 charge states, z 10 to 25');
  check((await page.locator('.cd .cd-mtab tbody tr').count()) === 16, 'charge-deconvolution: charge-state table has 16 rows');
  check((await page.locator('.cd .cd-dtab tbody tr').first().textContent()).startsWith('16,951'), 'charge-deconvolution: zero-charge spectrum peak at 16,951');
  await page.locator('.cd-ex button[data-ex="two"]').scrollIntoViewIfNeeded(); await page.click('.cd-ex button[data-ex="two"]'); await page.waitForTimeout(800);
  check((await page.locator('.cd .cd-stab tbody tr').count()) === 2 && (await page.locator('.cd .cd-which option').count()) === 2, 'charge-deconvolution: mixture gives two series');
  await page.click('.cd-ex button[data-ex="profile"]'); await page.waitForTimeout(1500);
  check((await txt('.cd-sub')).startsWith('Profile data:') && /16,951\.\d+ u/.test(await txt('.cd-big')), 'charge-deconvolution: profile data is centroided and gives 16,951 u');
  await page.click('.cd-ex button[data-ex="hr"]'); await page.waitForTimeout(800);
  const env = await page.locator('.cd .cd-etab tbody tr').allTextContents();
  check(env.length === 3 && env.some((r) => r.startsWith('8')) && env.some((r) => r.startsWith('5')), 'charge-deconvolution: isotope spacing finds three envelopes (z 8, 7, 5)');
  await page.fill('.cd [data-k="exp"]', '16951.49'); await page.fill('.cd .cd-in', '100 5\n200 5'); await page.waitForTimeout(500);
  check((await txt('.cd-err')).includes('at least 4 peaks') && !(await page.textContent('.cd')).includes('NaN'), 'charge-deconvolution: too few peaks gives a message, no NaN');
  await page.fill('.cd [data-k="zmax"]', '0'); await page.fill('.cd .cd-in', '100 5\n200 5\n300 5\n400 5\n500 5'); await page.waitForTimeout(500);
  check((await txt('.cd-err')).includes('Charges must run'), 'charge-deconvolution: bad charge range gives a message');
};
