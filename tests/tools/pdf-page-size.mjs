// #T1444 PDF page size
export const path = '/documents/pdf-page-size/';
const mkPdf = () => { // one US Letter page, built by hand
  const objs = ['<< /Type /Catalog /Pages 2 0 R >>', '<< /Type /Pages /Kids [3 0 R] /Count 1 >>', '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << >> >>', '<< /Length 0 >>\nstream\n\nendstream'];
  let s = '%PDF-1.4\n', off = []; objs.forEach((o, i) => { off.push(s.length); s += `${i + 1} 0 obj\n${o}\nendobj\n`; });
  const x = s.length; s += `xref\n0 5\n0000000000 65535 f \n` + off.map((o) => String(o).padStart(10, '0') + ' 00000 n \n').join('') + `trailer\n<< /Size 5 /Root 1 0 R >>\nstartxref\n${x}\n%%EOF`;
  return Buffer.from(s);
};
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/documents/pdf-page-size/`); await page.waitForTimeout(300);
  check(!(await page.isVisible('.pps .pps-go')), 'pdf size: options hidden until a PDF is opened');
  await page.setInputFiles('.pps [data-k="file"]', { name: 'a.pdf', mimeType: 'application/pdf', buffer: mkPdf() }); await page.waitForTimeout(800);
  check((await page.textContent('.pps .pps-tbl')).includes('US Letter') && (await page.textContent('.pps .pps-sum')).includes('1 pages'), 'pdf size: lists the page as US Letter');
  await page.click('.pps .pps-go'); await page.waitForTimeout(800);
  check(await page.isVisible('.pps .pps-dl') && (await page.textContent('.pps .pps-msg')).includes('Done: 1 page'), 'pdf size: makes the A4 PDF');
  await page.selectOption('.pps [data-k="size"]', 'custom');
  check(await page.isVisible('.pps [data-k="cw"]'), 'pdf size: custom size boxes appear');
  await page.fill('.pps [data-k="cw"]', '5'); await page.click('.pps .pps-go');
  check((await page.textContent('.pps .pps-err')).includes('at least 25 mm'), 'pdf size: tiny custom size gives a message');
};
