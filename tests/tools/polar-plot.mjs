// #T1593 Polar plot
export const path = '/science/polar-plot/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/polar-plot/`); await page.waitForSelector('.pp .pp-fig', { state: 'visible', timeout: 60000 });
  const txt = async (s) => (await page.textContent(`.pp ${s}`)).trim();
  const ink = () => page.locator('.pp .pp-fig').evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200 || d[i + 1] < 200 || d[i + 2] < 200) n++; return n; });
  check((await txt('.pp-summary')).includes('2 series, 36 points each') && (await ink()) > 2000, 'polar-plot: antenna example draws 2 series x 36 points');
  check((await txt('.pp-note')).includes('dB') && (await txt('.pp-help')).includes('6.02'), 'polar-plot: dB scale note shown');
  await page.selectOption('.pp .pp-scale', 'linear'); await page.waitForTimeout(400);
  check((await txt('.pp-note')).includes('Radius is drawn from 0'), 'polar-plot: linear scale');
  await page.selectOption('.pp .pp-unit', 'rad'); await page.waitForTimeout(400);
  check((await ink()) > 500, 'polar-plot: radians still draws');
  // Rose
  await page.locator('.pp .pp-mode [data-m="rose"]').click(); await page.waitForTimeout(600);
  check((await txt('.pp-summary')).includes('160 records in 16 direction bins and 5 speed classes'), 'polar-plot: wind rose counts 160 records, 16 bins, 5 classes');
  check((await txt('.pp-tab')).includes('225° SW') && (await txt('.pp-tab')).includes('4649') === false && (await page.locator('.pp .pp-tab tbody tr').count()) === 16, 'polar-plot: table has 16 bins with compass names');
  const row = await page.locator('.pp .pp-tab tbody tr').nth(11).innerText(); // 247.5 bin
  check(row.replace(/\s+/g, ' ').includes('31') && row.includes('19.38'), 'polar-plot: 247.5 degree bin has 31 records, 19.38 %');
  await page.selectOption('.pp .pp-bins', '8'); await page.waitForTimeout(400);
  check((await page.locator('.pp .pp-tab tbody tr').nth(5).innerText()).includes('49'), 'polar-plot: 8 bins: south-west bin has 49 records');
  await page.selectOption('.pp .pp-bins', '36'); await page.waitForTimeout(400);
  check((await page.locator('.pp .pp-tab tbody tr').count()) === 36, 'polar-plot: 36 bins');
  const csvP = page.waitForEvent('download'); await page.locator('.pp .pp-csv').scrollIntoViewIfNeeded(); await page.locator('.pp .pp-csv').click();
  check((await csvP).suggestedFilename() === 'wind-rose-bins.csv', 'polar-plot: bin counts CSV downloads');
  const svgP = page.waitForEvent('download'); await page.locator('.pp [data-f="svg"]').click();
  const svg = await (await import('node:fs')).promises.readFile(await (await svgP).path(), 'utf8');
  check(svg.includes('width="432pt"') && svg.includes('>SW<') && svg.includes('0 to 2 m/s'), 'polar-plot: SVG has the size in pt, compass letters and speed classes');
  const pdfP = page.waitForEvent('download'); await page.locator('.pp [data-f="pdf"]').click();
  const pdf = await (await import('node:fs')).promises.readFile(await (await pdfP).path());
  check(pdf.subarray(0, 5).toString() === '%PDF-', 'polar-plot: PDF downloads');
  const pngP = page.waitForEvent('download'); await page.locator('.pp [data-f="png"]').click();
  check((await pngP).suggestedFilename() === 'wind-rose-300dpi.png', 'polar-plot: PNG downloads');
  // Edge cases
  await page.fill('.pp .pp-in', 'dir\nabc\nxyz'); await page.waitForTimeout(600);
  check((await txt('.pp-err')).length > 5 && !(await page.textContent('.pp')).includes('NaN'), 'polar-plot: text-only directions give a message');
  await page.fill('.pp .pp-edges', '0, 4, 2'); await page.fill('.pp .pp-in', 'dir\tspeed\n10\t3\n20\t5'); await page.waitForTimeout(600);
  check((await txt('.pp-err')).includes('go up'), 'polar-plot: speed edges that do not go up give a message');
};
