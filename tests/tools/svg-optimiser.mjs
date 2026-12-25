// #T2384 svg-optimiser
export const path = '/everyday/svg-optimiser/';
export default async ({ page, check, BASE, OUT, readFileSync }) => {
  await page.goto(`${BASE}${path}`); await page.waitForTimeout(400);
  const t = async (c) => (await page.textContent(`.svo .${c}`)).trim();
  await page.click('.svo .svo-ex'); await page.waitForFunction(() => /smaller$/.test(document.querySelector('.svo-big').textContent) && document.querySelector('.svo-mean').textContent, null, { timeout: 20000 });
  check(/: [5-9]\d% smaller$/.test(await t('svo-big')), 'svg: ' + (await t('svo-big')));
  check((await t('svo-mean')).includes('look the same'), 'svg: looks the same');
  const out = await page.inputValue('.svo .svo-out'); check(out.includes('<title>Bubble</title>') && !out.includes('inkscape'), 'svg: title kept, editor data gone');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.svo .svo-dl')]); check(d.suggestedFilename() === 'example.min.svg', 'svg: download name');
  await page.uncheck('.svo [data-k="keepText"]'); await page.waitForFunction(() => !document.querySelector('.svo-out').value.includes('<title>')); check(true, 'svg: title can be dropped');
  await page.setInputFiles('.svo .svo-file', [{ name: 'a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(out) }, { name: 'a.svg', mimeType: 'image/svg+xml', buffer: Buffer.from(out) }, { name: 'b.svg', mimeType: 'image/svg+xml', buffer: Buffer.from('hello') }]);
  await page.waitForSelector('.svo .svo-list:not([hidden])'); check((await t('svo-list')).includes('b.svg: This is not an SVG'), 'svg: a wrong file is named, the rest go on');
  const [z] = await Promise.all([page.waitForEvent('download'), page.click('.svo .svo-dl')]); await z.saveAs(`${OUT}svgs.zip`); const zip = readFileSync(`${OUT}svgs.zip`).toString('latin1'); check(zip.startsWith('PK') && zip.includes('a-2.svg'), 'svg: ZIP keeps both files of the same name');
  await page.fill('.svo .svo-in', '<svg><g></svg>'); await page.waitForFunction(() => /mistake/.test(document.querySelector('.svo-big').textContent)); check(true, 'svg: broken code gives a message');
};
