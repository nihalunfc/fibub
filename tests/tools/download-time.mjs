// #T1453 Download time
export const path = '/everyday/download-time/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/download-time/`); await page.waitForTimeout(300);
  const big = async () => (await page.innerText('.dt .dt-res .dt-big')).trim();
  check((await big()) === '1 minute 29 seconds', 'download-time: 1 GB at 100 Mbps, 10% overhead = 1 minute 29 seconds');
  await page.fill('.dt .dt-oh', '0');
  check((await big()) === '1 minute 20 seconds', 'download-time: no overhead = 1 minute 20 seconds');
  await page.selectOption('.dt .dt-su', 'MB/s'); await page.fill('.dt .dt-sp', '100');
  check((await big()) === '10 seconds', 'download-time: 100 MB/s for 1 GB = 10 seconds');
  await page.click('.dt .dt-add');
  check((await page.locator('.dt .dt-file').count()) === 2, 'download-time: add a second file');
  check((await big()) === '11 seconds', 'download-time: two files are summed (1.1 GB = 11 seconds)');
  check(!(await page.innerText('.dt')).includes('NaN'), 'download-time: no NaN shown');
};
