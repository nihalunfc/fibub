// #T1140 QR and barcode reader. Fixtures (tests/fixtures/qr-*.png) were made once with the Python `qrcode` package.
// The built-in BarcodeDetector is not in headless Chromium, so these tests exercise the jsQR backup; 1D barcodes need a real browser.
import { readFileSync } from 'node:fs';
import { linkWarnings } from '../../src/lib/qr/classify.ts';
export const path = '/everyday/qr-code-reader/';
export default async ({ page, check, BASE }) => {
  page.setDefaultTimeout(15000);
  { const short = (u) => linkWarnings(u).some((w) => w.includes('shortener'));
    check(short('https://bit.ly/3xYzAbc') && short('https://www.bit.ly/x') && !short('https://notbit.ly/x') && !short('https://react.co/'), 'qr-code-reader: link shorteners matched by whole site name, not by ending letters'); }
  await page.goto(`${BASE}/everyday/qr-code-reader/`); await page.waitForTimeout(500);
  const fx = (n) => ({ name: `qr-${n}.png`, mimeType: 'image/png', buffer: readFileSync(process.cwd() + `/tests/fixtures/qr-${n}.png`) });
  const read = async (n) => { await page.setInputFiles('.qr-input', fx(n)); await page.waitForFunction(() => !document.querySelector('.qr-res').hidden || /No QR|not a picture/.test(document.querySelector('.qr-say').textContent)); };
  await read('url');
  check((await page.textContent('.qr-kind')) === 'Web link' && (await page.textContent('.qr-raw')) === 'https://example.com/fibub-test?a=1', 'qr-code-reader: URL QR read and typed as a web link');
  check((await page.textContent('.qr-fields')).includes('example.com') && (await page.locator('.qr-warns p').count()) === 0, 'qr-code-reader: https link shows the site, no warnings');
  check(await page.locator('.qr-confirm').isHidden(), 'qr-code-reader: link is not opened or offered before the warning step');
  await page.click('.qr-open');
  check(await page.locator('.qr-confirm').isVisible() && (await page.getAttribute('.qr-go', 'href')) === 'https://example.com/fibub-test?a=1' && (await page.getAttribute('.qr-go', 'rel')).includes('noopener'), 'qr-code-reader: warning panel then Open anyway with noopener');
  await read('wifi');
  check((await page.textContent('.qr-kind')) === 'Wi-Fi network' && (await page.textContent('.qr-fields')).includes('HomeNet') && (await page.textContent('.qr-fields')).includes('secret123') && (await page.locator('.qr-open').isHidden()), 'qr-code-reader: Wi-Fi QR split into name, password, security');
  await read('contact');
  check((await page.textContent('.qr-kind')) === 'Contact card' && (await page.textContent('.qr-fields')).includes('Sam Rao') && (await page.textContent('.qr-fields')).includes('+14165550123'), 'qr-code-reader: vCard QR shows name and phone');
  // edge: a picture with no code, and a non-picture
  const blank = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 120; c.height = 120; const x = c.getContext('2d'); x.fillStyle = '#888'; x.fillRect(0, 0, 120, 120); return c.toDataURL().split(',')[1]; });
  await page.setInputFiles('.qr-input', { name: 'blank.png', mimeType: 'image/png', buffer: Buffer.from(blank, 'base64') });
  await page.waitForFunction(() => /No QR/.test(document.querySelector('.qr-say').textContent));
  check(true, 'qr-code-reader: picture with no code says so');
  await page.setInputFiles('.qr-input', { name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('hi') });
  await page.waitForFunction(() => /not a picture/.test(document.querySelector('.qr-say').textContent));
  check(true, 'qr-code-reader: non-picture gives a friendly message');
  // camera with no device: friendly message, no crash
  await page.click('.qr-start'); await page.waitForTimeout(800);
  check((await page.textContent('.qr-say')).length > 10 && !(await page.textContent('.qr')).includes('undefined'), 'qr-code-reader: camera failure gives a friendly message');
  // classifier unit checks through a dynamic import of the lib in the page
  const k = await (async () => { const m = await import(new URL('../../src/lib/qr/classify.ts', import.meta.url).href); return [m.classify('javascript:alert(1)').kind, m.classify('tel:+911234').kind, m.linkWarnings('http://192.168.0.1/x').length, m.linkWarnings('https://bit.ly/abc').length]; })();
  check(k[0] === 'unsafe' && k[1] === 'phone' && k[2] === 2 && k[3] === 1, `qr-code-reader: classifier flags script links, IP and shortener links ${JSON.stringify(k)}`);
};
