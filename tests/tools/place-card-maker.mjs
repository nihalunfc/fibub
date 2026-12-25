// #T1722 Place card maker
export const path = '/documents/place-card-maker/';
export default async ({ page, check, BASE }) => {
  const lib = await import('../../src/lib/everyday/place-card-maker.ts');
  const G = lib.grid(90, 45, 'a4');
  check(G.cols === 2 && G.rows === 3 && G.per === 6 && Math.abs(G.x0 - 15) < 1e-9, 'place-card-maker: 90 x 45 folded on A4 = (210-16)/90 = 2 cols, (297-16)/90 = 3 rows, 6 per sheet (lib)');
  check(lib.grid(100, 55, 'a4').per === 2 && lib.grid(88.9, 50.8, 'letter').per === 2 * 2 && lib.grid(300, 45, 'a4').error.includes('does not fit'), 'place-card-maker: 100 x 55 gives 4 per A4; too big gives an error (lib)');
  const P = lib.parseGuests('name,table,meal\n"Doe, Jane",4,Veg\nRam Singh,,\n', 'Welcome');
  check(P.length === 2 && P[0].name === 'Doe, Jane' && P[0].extra === 'Table 4 · Veg' && P[1].extra === 'Welcome', 'place-card-maker: CSV with headings, quoted comma, "Table 4", default second line (lib)');
  check(lib.parseGuests('').length === 0 && lib.sheetCount(0, 6) === 0 && lib.sheetCount(13, 6) === 3, 'place-card-maker: empty list = no cards; 13 cards = 3 sheets (lib)');
  const { bytes, pages } = await lib.cardsPdf(Array.from({ length: 13 }, (_, i) => ({ name: 'Guest ' + (i + 1), extra: i % 2 ? 'Table 3' : '' })), { w: 90, h: 45, paper: 'a4', accent: '#1f5fae', font: 'sans', both: true, cut: true, rule: true });
  check(pages === 3 && bytes.length > 1000, 'place-card-maker: 13 cards make a 3-page PDF (lib)');
  await page.goto(`${BASE}/documents/place-card-maker/`); await page.waitForTimeout(500);
  const t = async (s) => (await page.textContent(`.pcm ${s}`)).trim();
  check((await t('.pcm-line')).startsWith('4 cards, 6 per sheet (2 x 3), so 1 sheet.') && (await page.locator('.pcm .pcm-c').count()) === 4, 'place-card-maker: 4 names, 6 per sheet, 1 sheet');
  check((await page.locator('.pcm .pcm-x').count()) === 4 * 2, 'place-card-maker: all 4 have a second line, shown on both halves');
  await page.fill('.pcm [data-k="list"]', Array.from({ length: 13 }, (_, i) => `Guest ${i + 1}`).join('\n'));
  check((await t('.pcm-line')).includes('13 cards') && (await t('.pcm-line')).includes('3 sheets'), 'place-card-maker: 13 names = 3 sheets');
  const [d] = await Promise.all([page.waitForEvent('download'), page.click('.pcm .pcm-pdf')]);
  const ch = []; for await (const c of await d.createReadStream()) ch.push(c);
  const { PDFDocument } = await import('pdf-lib'); check((await PDFDocument.load(Buffer.concat(ch))).getPageCount() === 3, 'place-card-maker: downloaded PDF has 3 pages');
  await page.fill('.pcm [data-k="list"]', '');
  check((await t('.pcm-msg')).includes('at least one name') && !(await page.textContent('.pcm')).includes('NaN'), 'place-card-maker: empty list message');
};
