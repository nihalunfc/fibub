// #T1348 Colocalisation
export const path = '/science/colocalisation/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/colocalisation/`); await page.waitForTimeout(500);
  await page.click('.cl .cl-ex'); await page.waitForTimeout(800);
  const tab = async () => (await page.textContent('.cl .cl-tab')).replace(/\s+/g, ' ');
  check((await page.textContent('.cl .cl-big')).includes('0.463'), 'colocalisation: example Pearson r is 0.463');
  check((await tab()).includes('0.4216') && (await tab()).includes('0.2469'), 'colocalisation: Spearman 0.4216 and ICQ 0.2469');
  check((await tab()).includes('Threshold, channel 128') && (await tab()).includes('0.77'), 'colocalisation: Costes threshold 28 and tM2 0.77');
  await page.fill('.cl .cl-bga', '1000'); await page.waitForTimeout(500);
  check((await page.textContent('.cl .cl-big')).includes('flat'), 'colocalisation: subtracting everything gives a plain message, no NaN');
  check(!(await page.textContent('.cl')).includes('NaN'), 'colocalisation: no NaN on the page');
  await page.fill('.cl .cl-bga', '0'); await page.waitForTimeout(500);
  await page.click('.cl .cl-tools [data-t="rect"]');
  const box = await page.locator('.cl .cl-cv').boundingBox();
  await page.mouse.move(box.x + box.width * 0.3, box.y + box.height * 0.3); await page.mouse.down(); await page.mouse.move(box.x + box.width * 0.7, box.y + box.height * 0.7, { steps: 4 }); await page.mouse.up(); await page.waitForTimeout(500);
  check(/Pixels used2[5-7][0-9]{2}/.test(await tab()), 'colocalisation: a rectangle over 40% of a 128 px picture uses about 2,600 pixels');
  await page.fill('.cl .cl-nr', '20'); await page.click('.cl .cl-rand'); await page.waitForFunction(() => document.querySelector('.cl .cl-rout')?.textContent?.startsWith('P ='), null, { timeout: 30000 });
  check((await page.textContent('.cl .cl-rout')).includes('20 shuffles'), 'colocalisation: randomisation reports its shuffles');
  const dl = page.waitForEvent('download'); await page.click('.cl .cl-csv'); check((await dl).suggestedFilename().endsWith('.csv'), 'colocalisation: CSV downloads');
  const { fileURLToPath: f2p } = await import('node:url'); const fx = (n) => f2p(new URL('../fixtures/' + n, import.meta.url));
  await page.setInputFiles('.cl .cl-file', fx('microscopy-tiff/ome-two-series.ome.tif')); await page.waitForFunction(() => /holds 2 images/.test(document.querySelector('.cl .cl-info')?.textContent || ''), null, { timeout: 60000 }).catch(() => {});
  const inf = await page.textContent('.cl .cl-info'); check(inf.length > 60 && /image|series/i.test(inf), 'colocalisation: an OME-TIFF with two images shows a note under the open button: ' + inf.slice(0, 200));
};
