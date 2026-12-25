// #T2339 Thumbnail preview
export const path = '/everyday/thumbnail-preview/';
export default async ({ page, check, BASE }) => {
  // Phone-sized, as the checks below expect; the page's old size comes back at the end.
  const oldSize = page.viewportSize(); await page.setViewportSize({ width: 375, height: 812 });
  try {
  await page.goto(`${BASE}/everyday/thumbnail-preview/`); await page.waitForTimeout(300);
  const png = (w, h, c) => page.evaluate(([w, h, c]) => { const k = document.createElement('canvas'); k.width = w; k.height = h; const x = k.getContext('2d'); x.fillStyle = c; x.fillRect(0, 0, w, h); return k.toDataURL('image/png').split(',')[1]; }, [w, h, c]);
  check((await page.locator('.tp-stage').isHidden()), 'thumbnail-preview: nothing shown before a picture is added');
  await page.setInputFiles('.tp-slot[data-i="0"] input', { name: 'a.png', mimeType: 'image/png', buffer: Buffer.from(await png(1280, 720, '#d03030'), 'base64') });
  await page.waitForTimeout(500);
  check((await page.locator('.tp-place').count()) === 5, 'thumbnail-preview: five places');
  const w = await page.evaluate(() => [...document.querySelectorAll('.tp-place')].map((p) => Math.round(p.querySelector('.tp-th').getBoundingClientRect().width)));
  check(w.every((x) => x > 40 && x <= 343), 'thumbnail-preview: thumbnails fit a 375 px phone, widths ' + w);
  check((await page.textContent('.tp-checkrow')).includes('Fits the usual limits') && (await page.textContent('.tp-checkrow')).includes('83 px'), 'thumbnail-preview: file checks pass and give 69 px text height, got ' + await page.textContent('.tp-checkrow'));
  await page.setInputFiles('.tp-slot[data-i="1"] input', { name: 'b.png', mimeType: 'image/png', buffer: Buffer.from(await png(500, 500, '#3050d0'), 'base64') });
  await page.waitForTimeout(500);
  const rows = await page.locator('.tp-checkrow div').allTextContents();
  check(rows.length === 2 && rows[1].includes('narrower than the 640 px') && rows[1].includes('not 16:9'), 'thumbnail-preview: a 500 x 500 version is flagged, got ' + rows[1]);
  check((await page.locator('.tp-place:first-child .tp-th').count()) === 2, 'thumbnail-preview: two versions side by side');
  await page.fill('.tp-title', 'Hello world'); await page.fill('.tp-dur', '0:59');
  check((await page.textContent('.tp-place .tp-tt')) === 'Hello world' && (await page.textContent('.tp-place .tp-dbadge')) === '0:59', 'thumbnail-preview: title and length follow what is typed');
  await page.check('.tp-dark'); check(await page.locator('.tp-place.dark').count() === 5, 'thumbnail-preview: dark mode');
  await page.check('.tp-badge'); check(await page.locator('.tp-cover').count() === 10, 'thumbnail-preview: badge area shown');
  await page.click('.tp-sizes summary'); await page.fill('.tp-sizegrid label:nth-child(4) input', '200'); await page.waitForTimeout(200);
  check((await page.textContent('.tp-place:nth-child(4) h3')).includes('200 px'), 'thumbnail-preview: size can be edited');
  await page.click('.tp-clear'); check(await page.locator('.tp-stage').isHidden(), 'thumbnail-preview: Clear empties it');
  await page.click('.tp-sample'); await page.waitForFunction(() => document.querySelectorAll('.tp-place:first-child .tp-th').length === 3, null, { timeout: 15000 }).catch(() => {});
  check((await page.locator('.tp-place:first-child .tp-th').count()) === 3, 'thumbnail-preview: sample gives three versions');
  } finally { if (oldSize) await page.setViewportSize(oldSize); }
};
