// #T1152 E-book reader: builds a small EPUB in the test and checks it is shown safely.
import fs from 'node:fs';
import { createRequire } from 'node:module';
export const path = '/documents/ebook-reader/';
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mP8z8BQDwAEhQGAhKmMIQAAAABJRU5ErkJggg==', 'base64');
function epub({ drm = false } = {}) {
  const { zipSync, strToU8 } = createRequire(process.cwd() + '/package.json')('fflate');
  const files = {
    mimetype: strToU8('application/epub+zip'),
    'META-INF/container.xml': strToU8('<?xml version="1.0"?><container version="1.0" xmlns="urn:oasis:names:tc:opendocument:xmlns:container"><rootfiles><rootfile full-path="OEBPS/content.opf" media-type="application/oebps-package+xml"/></rootfiles></container>'),
    'OEBPS/content.opf': strToU8('<?xml version="1.0"?><package xmlns="http://www.idpf.org/2007/opf" version="3.0"><metadata xmlns:dc="http://purl.org/dc/elements/1.1/"><dc:title>Test Book</dc:title><dc:creator>A. Writer</dc:creator><dc:language>en</dc:language></metadata><manifest><item id="nav" href="nav.xhtml" media-type="application/xhtml+xml" properties="nav"/><item id="c1" href="text/ch1.xhtml" media-type="application/xhtml+xml"/><item id="c2" href="text/ch2.xhtml" media-type="application/xhtml+xml"/><item id="im" href="img/dot.png" media-type="image/png"/></manifest><spine><itemref idref="c1"/><itemref idref="c2"/></spine></package>'),
    'OEBPS/nav.xhtml': strToU8('<html xmlns="http://www.w3.org/1999/xhtml" xmlns:epub="http://www.idpf.org/2007/ops"><body><nav epub:type="toc"><ol><li><a href="text/ch1.xhtml">First chapter</a></li><li><a href="text/ch2.xhtml">Second chapter</a></li></ol></nav></body></html>'),
    'OEBPS/text/ch1.xhtml': strToU8('<html xmlns="http://www.w3.org/1999/xhtml"><head><title>x</title><style>body{display:none}</style><script>window.__pwned=1</script></head><body><h1>Chapter One</h1><p onclick="window.__pwned=2" style="background:url(http://evil.example/a.png)">It was a <b>dark</b> night.</p><img src="http://evil.example/track.png" alt="tracker"/><img src="../img/dot.png" alt="dot"/><iframe src="http://evil.example"></iframe><p><a href="ch2.xhtml">next</a> <a href="javascript:alert(1)">bad</a> <a href="https://example.org/">web</a></p></body></html>'),
    'OEBPS/text/ch2.xhtml': strToU8('<html xmlns="http://www.w3.org/1999/xhtml"><body><h1>Chapter Two</h1><p>The end of the story, in a few words.</p></body></html>'),
    'OEBPS/img/dot.png': new Uint8Array(PNG),
  };
  if (drm) files['META-INF/encryption.xml'] = strToU8('<encryption xmlns="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:enc="http://www.w3.org/2001/04/xmlenc#"><enc:EncryptedData><enc:EncryptionMethod Algorithm="http://www.w3.org/2001/04/xmlenc#aes128-cbc"/></enc:EncryptedData></encryption>');
  return Buffer.from(zipSync(files));
}
export default async ({ page, check, BASE, OUT }) => {
  fs.mkdirSync(OUT, { recursive: true });
  await page.goto(`${BASE}/documents/ebook-reader/`); await page.waitForTimeout(400);
  await page.setInputFiles('.er .er-file', { name: 'test.epub', mimeType: 'application/epub+zip', buffer: epub() });
  await page.waitForSelector('.er .er-work:not([hidden])');
  check((await page.textContent('.er .er-title')) === 'Test Book' && (await page.textContent('.er .er-meta')).includes('A. Writer'), 'ebook-reader: shows title and author');
  check((await page.textContent('.er .er-page')).includes('Chapter One') && (await page.textContent('.er .er-page')).includes('dark night'), 'ebook-reader: chapter 1 text shown');
  check((await page.locator('.er .er-toc-list button').allTextContents()).join('|') === 'First chapter|Second chapter', 'ebook-reader: contents has 2 entries');
  const safe = await page.evaluate(() => ({ s: document.querySelectorAll('.er-page script, .er-page iframe, .er-page style').length, on: document.querySelectorAll('.er-page [onclick], .er-page [style]').length, pwn: window.__pwned, imgs: [...document.querySelectorAll('.er-page img')].map((i) => i.src.slice(0, 5)), bad: document.querySelectorAll('.er-page a[href^="javascript"]').length, web: document.querySelector('.er-page a[target=_blank]')?.rel }));
  check(safe.s === 0 && safe.on === 0 && safe.pwn === undefined && safe.bad === 0, 'ebook-reader: no scripts, frames, styles, inline handlers or javascript: links');
  check(safe.imgs.length === 1 && safe.imgs[0] === 'blob:' && (safe.web || '').includes('noopener'), 'ebook-reader: only the picture inside the book loads; web link has noopener');
  await page.locator('.er .er-page a[data-ch]').first().click();
  check((await page.textContent('.er .er-page')).includes('end of the story') && (await page.textContent('.er .er-pos')).startsWith('2 of 2'), 'ebook-reader: internal link goes to chapter 2');
  check(await page.locator('.er .er-next').isDisabled(), 'ebook-reader: Next is off on the last part');
  const before = await page.$eval('.er .er-page', (e) => getComputedStyle(e).fontSize);
  await page.click('.er .er-bigger');
  check((await page.$eval('.er .er-page', (e) => getComputedStyle(e).fontSize)) === '20px' && before === '18px', 'ebook-reader: A+ makes the text 18 px -> 20 px');
  await page.selectOption('.er .er-theme', 'sepia');
  check((await page.$eval('.er .er-page', (e) => getComputedStyle(e).backgroundColor)) === 'rgb(244, 236, 216)', 'ebook-reader: sepia theme background');
  check(await page.evaluate(() => localStorage.getItem('fibub-ebook-v1')) === null, 'ebook-reader: nothing stored by default');
  await page.check('.er .er-save');
  check(await page.evaluate(() => (localStorage.getItem('fibub-ebook-v1') || '').includes('"ch":1')), 'ebook-reader: place stored once ticked');
  await page.click('.er .er-forget');
  check(await page.evaluate(() => localStorage.getItem('fibub-ebook-v1')) === null, 'ebook-reader: Clear removes it');
  await page.click('.er .er-other');
  await page.setInputFiles('.er .er-file', { name: 'drm.epub', mimeType: 'application/epub+zip', buffer: epub({ drm: true }) });
  await page.waitForSelector('.er .er-err:not([hidden])');
  check((await page.textContent('.er .er-err')).includes('DRM'), 'ebook-reader: a DRM book is refused with a clear message');
  await page.setInputFiles('.er .er-file', { name: 'junk.epub', mimeType: 'application/epub+zip', buffer: Buffer.from('not a zip') });
  await page.waitForTimeout(500);
  check((await page.textContent('.er .er-err')).includes('not an EPUB'), 'ebook-reader: a junk file gives a friendly message');
};
