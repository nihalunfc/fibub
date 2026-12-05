// #T1156 Handwriting worksheet maker
export const path = '/everyday/handwriting-worksheet-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/handwriting-worksheet-maker/`); await page.waitForTimeout(500);
  const line = async () => (await page.textContent('.hwm .hwm-line')).trim();
  check((await line()) === '10 rows on a page, 1 page, 4 lines to trace.', 'handwriting-worksheet-maker: A4 medium 3-line = 10 rows, 1 page');
  await page.selectOption('.hwm [data-k="size"]', 'l');
  check((await line()).startsWith('7 rows on a page'), 'handwriting-worksheet-maker: large rows = 7 per page');
  await page.fill('.hwm [data-k="text"]', Array.from({ length: 10 }, (_, i) => 'Word' + i).join('\n'));
  check((await line()) === '7 rows on a page, 3 pages, 10 lines to trace.', 'handwriting-worksheet-maker: 10 lines + 1 blank each = 20 rows over 3 pages');
  await page.selectOption('.hwm [data-k="guide"]', 'wide'); await page.selectOption('.hwm [data-k="size"]', 'm');
  check((await line()).startsWith('27 rows on a page'), 'handwriting-worksheet-maker: wide ruled 8.7 mm = 27 rows');
  // the canvas really has ink: dotted letters and lines
  const ink = await page.$eval('.hwm .hwm-cv', (c) => { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; let n = 0; for (let i = 0; i < d.length; i += 4) if (d[i] < 200) n++; return n; });
  check(ink > 500, 'handwriting-worksheet-maker: preview has drawn lines and letters');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.hwm .hwm-pdf')]);
  check(dl.suggestedFilename() === 'handwriting-worksheet.pdf', 'handwriting-worksheet-maker: PDF downloads');
  await page.fill('.hwm [data-k="text"]', '');
  check((await page.textContent('.hwm .hwm-msg')).includes('No text to trace') && !(await page.textContent('.hwm')).includes('NaN'), 'handwriting-worksheet-maker: no text gives a message and blank lines');
  await page.fill('.hwm [data-k="blank"]', '-3');
  check((await line()).includes('0 lines'), 'handwriting-worksheet-maker: negative blank rows are treated as 0');
};
