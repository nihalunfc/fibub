// #T1642 Sankey diagram
export const path = '/science/sankey-diagram/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/sankey-diagram/`); await page.waitForSelector('.sk .sk-fig', { state: 'visible', timeout: 60000 });
  const txt = async (s) => (await page.textContent(`.sk ${s}`)).trim();
  check((await txt('.sk-summary')).includes('9 nodes, 15 flows, 3 columns'), 'sankey-diagram: example has 9 nodes, 15 flows, 3 columns');
  check((await txt('.sk-tab')).includes('Government1–730') && (await txt('.sk-tab')).includes('Papers3850–'), 'sankey-diagram: node totals Government out 730, Papers in 850');
  check((await page.locator('.sk .sk-fig').evaluate((c) => c.width)) >= 640, 'sankey-diagram: canvas drawn');
  const px = await page.locator('.sk .sk-fig').evaluate((c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 240 || d[i + 1] < 240 || d[i + 2] < 240) n++; return n / (d.length / 4); });
  check(px > 0.1, 'sankey-diagram: diagram fills a good part of the canvas (' + px.toFixed(2) + ')');
  // Downloads
  const svgP = page.waitForEvent('download'); await page.locator('.sk [data-f="svg"]').scrollIntoViewIfNeeded(); await page.locator('.sk [data-f="svg"]').click();
  const svgD = await svgP; const svg = await (await import('node:fs')).promises.readFile(await svgD.path(), 'utf8');
  check(svgD.suggestedFilename() === 'sankey-diagram.svg' && svg.includes('width="960pt"') && svg.includes('Government 730') && svg.includes('<polygon'), 'sankey-diagram: SVG has the slide size in pt and the labels with values');
  const pdfP = page.waitForEvent('download'); await page.locator('.sk [data-f="pdf"]').click();
  const pdfD = await pdfP; const pdf = await (await import('node:fs')).promises.readFile(await pdfD.path());
  check(pdf.subarray(0, 5).toString() === '%PDF-' && pdf.length > 1500, 'sankey-diagram: PDF downloads');
  const pngP = page.waitForEvent('download'); await page.locator('.sk [data-f="png"]').click();
  const pngD = await pngP; const png = await (await import('node:fs')).promises.readFile(await pngD.path());
  check(pngD.suggestedFilename() === 'sankey-diagram-300dpi.png' && png[1] === 0x50, 'sankey-diagram: PNG downloads at 300 dpi');
  // Controls
  await page.selectOption('.sk .sk-size', 'single'); await page.waitForTimeout(500);
  check((await txt('.sk-note')).includes('85 mm wide') && (await page.inputValue('.sk .sk-font')) === '7.5', 'sankey-diagram: journal one-column size sets 7.5 pt text');
  await page.locator('.sk .sk-val').uncheck(); await page.waitForTimeout(400);
  const svg2P = page.waitForEvent('download'); await page.locator('.sk [data-f="svg"]').click();
  const svg2 = await (await import('node:fs')).promises.readFile(await (await svg2P).path(), 'utf8');
  check(!svg2.includes('Government 730') && svg2.includes('>Government<') && svg2.includes('width="241pt"'), 'sankey-diagram: values off gives plain labels, size 241 pt');
  // Loop
  await page.fill('.sk .sk-in', 'A,B,5\nB,C,5\nC,A,2'); await page.waitForTimeout(600);
  check((await txt('.sk-err')).includes('A → B → C → A') && !(await page.textContent('.sk')).includes('NaN'), 'sankey-diagram: loop gives a friendly message naming it');
  await page.fill('.sk .sk-in', 'a,b,0'); await page.waitForTimeout(600);
  check((await txt('.sk-err')).includes('No usable rows'), 'sankey-diagram: all-zero rows give a message');
};
