// #T1557 Image colour picker
export const path = '/everyday/image-colour-picker/';
export default async ({ page, check, BASE }) => {
  await page.goto(`${BASE}/everyday/image-colour-picker/`); await page.waitForTimeout(500);
  const t = async (s) => (await page.textContent(`.cp ${s}`)).trim();
  const tap = async (fx, fy) => { await page.locator('.cp .cp-cv').scrollIntoViewIfNeeded(); let b = await page.locator('.cp .cp-cv').boundingBox();
    // The canvas can be taller than the window: bring the tapped point to the middle of the screen first.
    await page.evaluate((y) => window.scrollBy(0, y - innerHeight / 2), b.y + b.height * fy); b = await page.locator('.cp .cp-cv').boundingBox(); await page.mouse.click(b.x + b.width * fx, b.y + b.height * fy); };
  await tap(0.25, 0.25);
  check((await t('.cp-hex')) === '#1E90FF' && (await t('.cp-rgb')) === 'rgb(30, 144, 255)' && (await t('.cp-hsl')) === 'hsl(210, 100%, 56%)', 'image-colour-picker: tap on blue block -> #1E90FF, rgb(30, 144, 255), hsl(210, 100%, 56%)');
  await tap(0.75, 0.25);
  check((await t('.cp-hex')) === '#E53935', 'image-colour-picker: tap on red block -> #E53935');
  await tap(0.75, 0.75);
  check((await t('.cp-hsl')) === 'hsl(0, 0%, 100%)' && (await page.locator('.cp .cp-hist button').count()) === 3, 'image-colour-picker: white is hsl(0, 0%, 100%), history holds 3 picks');
  check((await page.locator('.cp .cp-pal button').count()) === 4, 'image-colour-picker: palette of the 4-block example has 4 colours (fewer than the 5 asked)');
  check((await t('.cp-pal button')).includes('25%'), 'image-colour-picker: each block covers 25%');
  await page.selectOption('.cp .cp-n', '3');
  check((await page.locator('.cp .cp-pal button').count()) === 3, 'image-colour-picker: asking for 3 colours gives 3');
  // a real file: a 2x1 red/blue PNG made in the page
  const buf = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 20; const x = c.getContext('2d'); x.fillStyle = '#ff0000'; x.fillRect(0, 0, 20, 20); x.fillStyle = '#0000ff'; x.fillRect(20, 0, 20, 20); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles('.cp .cp-in', { name: 'two.png', mimeType: 'image/png', buffer: Buffer.from(buf, 'base64') });
  await page.waitForTimeout(300); await page.evaluate(() => window.scrollTo(0, 0)); await tap(0.9, 0.5);
  check((await t('.cp-hex')) === '#0000FF' && (await page.locator('.cp .cp-pal button').count()) === 2, 'image-colour-picker: uploaded file picks #0000FF, palette has 2 colours');
  await page.setInputFiles('.cp .cp-in', { name: 'bad.png', mimeType: 'image/png', buffer: Buffer.from('not an image') });
  await page.waitForTimeout(300);
  check((await t('.cp-msg')).includes('could not be opened'), 'image-colour-picker: a broken file gives a friendly message');
};
