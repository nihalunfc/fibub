// #T2096 JPEG compression
export const path = '/science/jpeg-compression/';
export default async ({ page, check, BASE, OUT }) => {
  await page.goto(`${BASE}/science/jpeg-compression/`); await page.waitForTimeout(1500);
  const txt = async (s) => ((await page.textContent(s)) || '').trim();
  const fact = async (name) => page.$$eval('.jp-facts div', (ds, n) => { const d = ds.find((x) => x.querySelector('dt').textContent === n); return d ? d.querySelector('dd').firstChild.textContent : null; }, name);
  const num = async (n) => parseFloat(await fact(n));
  const pick = async (id) => { await page.selectOption('.jp-exs', id); await page.waitForTimeout(900); };
  const p75 = await num('PSNR'), r75 = await num('Smaller than raw by');
  check(p75 > 30 && r75 > 10, `jpeg-compression: photo at 75 (PSNR ${p75}, ${r75} times smaller)`);
  await page.fill('.jp-q', '95'); await page.dispatchEvent('.jp-q', 'input'); await page.waitForTimeout(500);
  check((await num('PSNR')) > p75 && (await num('Smaller than raw by')) < r75, 'jpeg-compression: higher quality is closer and bigger');
  await pick('block10');
  check((await txt('.jp-over')).includes('blocks show') && (await num('PSNR')) < 28, `jpeg-compression: quality 8 warns about blocks (${await fact('PSNR')})`);
  await pick('text');
  check((await num('PSNR')) < p75 && (await txt('.jp-exn')).includes('PNG'), `jpeg-compression: text is less accurate than the photo (${await fact('PSNR')})`);
  await pick('colour');
  const sub = await num('Smaller than raw by'); await page.uncheck('.jp-sub'); await page.waitForTimeout(500);
  check((await num('Smaller than raw by')) < sub, 'jpeg-compression: 4:2:0 off makes the file bigger');
  // block inspector
  await pick('photo75');
  await page.locator('.jp-cv').evaluate((e) => e.scrollIntoView({ block: 'center' })); await page.waitForTimeout(100);
  const b = await page.locator('.jp-cv').boundingBox(); await page.mouse.click(b.x + b.width * 0.1, b.y + b.height * 0.1); await page.waitForTimeout(300);
  check((await txt('.jp-read')).includes('column 2, row 2') && (await page.$$('.jp-tbl td')).length === 64, `jpeg-compression: tapping selects block 2,2 and shows 64 numbers (${await txt('.jp-read')})`);
  await page.click('.jp-tv [data-t=zz]'); await page.waitForTimeout(200);
  check((await txt('.jp-tn')).includes('zeros'), 'jpeg-compression: zigzag view explains the zero run');
  await page.click('.jp-tv [data-t=q]'); await page.waitForTimeout(200);
  check((await txt('.jp-tbl')).includes('16') , 'jpeg-compression: quantiser table shown');
  // generations
  await pick('resave');
  const g = await txt('.jp-gn');
  check(g.includes('Lined up') && /falls to \d+\.\d+ dB/.test(g), `jpeg-compression: re-save comparison (${g.slice(0, 80)})`);
  await page.locator('.jp-cv').evaluate((e) => e.scrollIntoView({ block: 'start' })); await page.screenshot({ path: (OUT ?? '/tmp/') + 'jpeg-375.png' });
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.jp-png')]);
  check(dl.suggestedFilename().endsWith('.png'), 'jpeg-compression: PNG downloads');
};
