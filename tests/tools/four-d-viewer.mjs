// #T1331 4D viewer
export const path = '/science/four-d-viewer/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/science/four-d-viewer/`); await page.waitForTimeout(500);
  await page.uncheck('.fdv-spin');
  const rows = async () => page.$$eval('.fdv-st tr', (r) => Object.fromEntries(r.map((x) => [x.cells[0].textContent, x.cells[1].textContent])));
  let t = await rows();
  check(t['Vertices'] === '16' && t['Edges'] === '32' && t['Cells'] === '8', `four-d-viewer: tesseract 16 vertices, 32 edges, 8 cells (${t['Vertices']}/${t['Edges']}/${t['Cells']})`);
  await page.selectOption('.fdv-ex', 'c600'); await page.waitForTimeout(400);
  t = await rows();
  check(t['Vertices'] === '120' && t['Edges'] === '720' && t['V − E + F − C'] === '0', '4D viewer: 600-cell 120 vertices, 720 edges, Euler 0');
  await page.selectOption('.fdv-ex', 'c24'); await page.waitForTimeout(300);
  t = await rows(); check(t['Vertices'] === '24' && t['Edges'] === '96', 'four-d-viewer: 24-cell 24 vertices, 96 edges');
  // slice of a tesseract at w = 0 is a cube
  await page.selectOption('.fdv-ex', 'slice'); await page.waitForTimeout(400);
  check((await page.textContent('.fdv-explain')).includes('8 corners, 12 edges'), 'four-d-viewer: slice w = 0 of the tesseract is a cube (8 corners, 12 edges)');
  // empty slice
  await page.selectOption('.fdv-ex', 'empty'); await page.waitForTimeout(400);
  check((await page.textContent('.fdv-explain')).includes('empty'), 'four-d-viewer: slice that misses the shape says it is empty');
  // broken note
  check((await page.textContent('.fdv-note')).includes('Broken'), 'four-d-viewer: broken example explains itself');
  // rotation slider changes the picture
  await page.selectOption('.fdv-ex', 'tes'); await page.waitForTimeout(300);
  const a = await page.$eval('.fdv-cv', (c) => c.toDataURL().length + c.toDataURL().slice(-200));
  await page.$eval('.fdv-r:nth-child(3) input[type=range]', (r) => { r.value = '60'; r.dispatchEvent(new Event('input', { bubbles: true })); });
  await page.waitForTimeout(200);
  const b = await page.$eval('.fdv-cv', (c) => c.toDataURL().length + c.toDataURL().slice(-200));
  check(a !== b, 'four-d-viewer: turning in the XW plane changes the picture');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.fdv-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'four-d-viewer: PNG downloads');
};
