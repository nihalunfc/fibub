// #T1549 Name badge maker
export const path = '/documents/name-badge-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/name-badge-maker/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.nb ${s}`)).trim();
  const dl = async () => { const [d] = await Promise.all([page.waitForEvent('download'), page.click('.nb .nb-pdf')]); const chunks = []; for await (const c of await d.createReadStream()) chunks.push(c); return Buffer.concat(chunks); };
  const { PDFDocument } = await import('pdf-lib');
  check((await t('.nb-line')).startsWith('4 badges, 10 per sheet (2 x 5), so 1 sheet.') && (await page.locator('.nb .nb-b').count()) === 4, 'name-badge-maker: 4 names, 90 x 55 on A4 = 10 per sheet, 1 sheet');
  check((await page.locator('.nb .nb-br').count()) === 3, 'name-badge-maker: 3 of 4 have a role line');
  await page.fill('.nb [data-k="list"]', Array.from({ length: 25 }, (_, i) => `Person ${i + 1}`).join('\n'));
  check((await t('.nb-line')).includes('25 badges') && (await t('.nb-line')).includes('3 sheets'), 'name-badge-maker: 25 names = 3 sheets');
  const doc = await PDFDocument.load(await dl());
  check(doc.getPageCount() === 3, 'name-badge-maker: PDF has 3 pages');
  await page.fill('.nb [data-k="list"]', 'name,title\n"Doe, Jane",Chair\nRam Singh,Treasurer'); await page.fill('.nb [data-k="role"]', 'Guest');
  check((await t('.nb-line')).startsWith('2 badges') && (await page.locator('.nb .nb-bn').first().textContent()) === 'Doe, Jane' && (await page.locator('.nb .nb-br').nth(1).textContent()) === 'Treasurer', 'name-badge-maker: CSV with heading, quoted comma, role column');
  await page.selectOption('.nb [data-k="size"]', '99x68'); check((await t('.nb-line')).includes('8 per sheet (2 x 4)'), 'name-badge-maker: 99 x 68 mm gives 8 per A4');
  await page.selectOption('.nb [data-k="size"]', 'custom'); await page.fill('.nb [data-k="cw"]', '300');
  check((await t('.nb-msg')).includes('does not fit') && !(await page.textContent('.nb')).includes('NaN'), 'name-badge-maker: too-big badge gives a message');
  await page.fill('.nb [data-k="list"]', '');
  await page.selectOption('.nb [data-k="size"]', '90x55'); check((await t('.nb-msg')).includes('at least one name'), 'name-badge-maker: empty list message');
};
