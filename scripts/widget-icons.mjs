// Makes the app icons of fibub's home screen widgets (public/widgets/<id>/): icon.svg, icon-192.png,
// icon-512.png, icon-maskable-512.png and icon-180.png (iPhone). Plain black on white, like the site.
// Run: node scripts/widget-icons.mjs   (commit the files it writes)
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');

// Drawn on a 100 x 100 box; the shape stays inside the middle 64 so Android's round crop keeps it.
const S = 'fill="none" stroke="#0a0a0a" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"';
const ICONS = {
  clock: `<circle cx="50" cy="50" r="29" ${S}/><path d="M50 32v18l12 8" ${S}/><circle cx="50" cy="50" r="2.5" fill="#0a0a0a"/>`,
  weather: `<path d="M32 58a12 12 0 0 1 2-23.8A17 17 0 0 1 66 36a11 11 0 0 1 2 22z" ${S}/><path d="M42 68v12M36 71l12 6M36 77l12-6M60 68v12M54 71l12 6M54 77l12-6" fill="none" stroke="#0a0a0a" stroke-width="4" stroke-linecap="round"/>`,
  list: `<path d="M30 36l4 4 8-8M30 52l4 4 8-8M30 68l4 4 8-8" ${S}/><path d="M50 36h22M50 52h22M50 68h14" ${S}/>`,
};
const svg = (body, bg = true) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100">${bg ? '<rect width="100" height="100" rx="22" fill="#fff"/>' : ''}${body}</svg>`;
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
for (const [id, body] of Object.entries(ICONS)) {
  writeFileSync(`public/widgets/${id}/icon.svg`, svg(body));
  for (const [file, size, pad] of [['icon-192.png', 192, 0], ['icon-512.png', 512, 0], ['icon-180.png', 180, 0], ['icon-maskable-512.png', 512, 0.12]]) {
    await page.setViewportSize({ width: size, height: size });
    const inner = Math.round(size * (1 - pad * 2));
    await page.setContent(`<body style="margin:0;width:${size}px;height:${size}px;background:#fff;display:grid;place-items:center">${svg(body, false).replace('<svg ', `<svg width="${inner}" height="${inner}" `)}</body>`);
    await page.screenshot({ path: `public/widgets/${id}/${file}`, omitBackground: false });
  }
}
await browser.close();
console.log('Made widget icons for', Object.keys(ICONS).join(', '));
