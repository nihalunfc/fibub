// #T1548 Letterhead maker
export const path = '/documents/letterhead-maker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/letterhead-maker/`); await page.waitForTimeout(400);
  const t = async (s) => (await page.textContent(`.lh ${s}`)).trim();
  check((await t('.lh-n')) === 'Maple Street Dental' && (await t('.lh-c')) === '555 0142  ·  hello@maplestreet.example  ·  maplestreet.example', 'letterhead-maker: preview shows name and one contact line');
  const dl = async (sel) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); const chunks = []; for await (const c of await d.createReadStream()) chunks.push(c); return { name: d.suggestedFilename(), buf: Buffer.concat(chunks) }; };
  const pdf = await dl('.lh .lh-pdf');
  const { PDFDocument } = await import('pdf-lib');
  const doc = await PDFDocument.load(pdf.buf), sz = doc.getPage(0).getSize();
  check(pdf.name === 'letterhead.pdf' && doc.getPageCount() === 1 && Math.abs(sz.width - 595.28) < 0.1 && Math.abs(sz.height - 841.89) < 0.1, 'letterhead-maker: PDF is one A4 page');
  await page.selectOption('.lh [data-k="paper"]', 'letter');
  const pdf2 = await dl('.lh .lh-pdf'); const s2 = (await PDFDocument.load(pdf2.buf)).getPage(0).getSize();
  check(Math.abs(s2.width - 612) < 0.5 && Math.abs(s2.height - 792) < 0.5, 'letterhead-maker: Letter is 612 x 792 pt');
  const dx = await dl('.lh .lh-docx'); const { unzipSync, strFromU8 } = await import('fflate'); const z = unzipSync(new Uint8Array(dx.buf));
  check(strFromU8(z['word/header1.xml']).includes('Maple Street Dental') && strFromU8(z['word/footer1.xml']).includes('Registered in England') && strFromU8(z['word/header1.xml']).includes('w:color w:val="1f5fae"'), 'letterhead-maker: Word header has the name and colour, footer has the footer text');
  await page.fill('.lh [data-k="name"]', ''); await page.fill('.lh [data-k="address"]', ''); await page.fill('.lh [data-k="phone"]', ''); await page.fill('.lh [data-k="email"]', ''); await page.fill('.lh [data-k="web"]', ''); await page.fill('.lh [data-k="tagline"]', '');
  check((await t('.lh-msg')).includes('Type a name') && !(await page.textContent('.lh')).includes('NaN'), 'letterhead-maker: blank form gives a friendly message');
  await page.fill('.lh [data-k="name"]', 'Zoë Ünal 漢'); await page.selectOption('.lh [data-k="layout"]', 'center');
  const pdf3 = await dl('.lh .lh-pdf'); check((await page.textContent('.lh .lh-warn')).includes('漢') && pdf3.buf.length > 500, 'letterhead-maker: unsupported character reported, PDF still made');
};
