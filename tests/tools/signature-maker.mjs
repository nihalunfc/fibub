// #T1102 Signature maker
import { readFileSync } from 'node:fs';
import { smoothPath, thin, bounds, svgFromStrokes, svgFromText } from '../../src/lib/web/signature.ts';
export const path = '/documents/signature-maker/';
export default async ({ page, check, BASE, OUT }) => {
  check(smoothPath([{ x: 0, y: 0 }]) === 'M0 0l0.01 0' && smoothPath([{ x: 0, y: 0 }, { x: 10, y: 5 }]) === 'M0 0L10 5' && smoothPath([{ x: 0, y: 0 }, { x: 10, y: 10 }, { x: 20, y: 0 }]) === 'M0 0Q10 10 15 5L20 0', 'signature-maker: smooth path for 1, 2 and 3 points');
  check(thin([{ x: 0, y: 0 }, { x: 0.5, y: 0.5 }, { x: 10, y: 0 }, { x: 10.2, y: 0 }]).length === 3, 'signature-maker: thinning drops near-duplicate points but keeps the last');
  const b = bounds([{ pts: [{ x: 10, y: 20 }, { x: 50, y: 40 }], w: 4, color: '#000' }]);
  check(b.x === 8 && b.y === 18 && b.w === 44 && b.h === 24 && bounds([]) === null, 'signature-maker: bounds include half the pen width');
  const svg = svgFromStrokes([{ pts: [{ x: 10, y: 20 }, { x: 50, y: 40 }], w: 4, color: '#123456' }], 6);
  check(svg.includes('viewBox="2 12 56 36"') && svg.includes('stroke="#123456"') && svgFromText('A & B', 'cursive', 50, '#000', 100, true).includes('A &amp; B'), 'signature-maker: SVG viewBox is the ink plus 6 padding; text is escaped');

  await page.goto(`${BASE}/documents/signature-maker/`); await page.waitForFunction(() => document.querySelector('.sg-png')?.disabled === true); await page.waitForTimeout(200);
  check(await page.locator('.sg .sg-png').isDisabled() && (await page.textContent('.sg .sg-info')) === '', 'signature-maker: nothing to download before signing');
  await page.evaluate(() => document.querySelector('.sg-canvas').scrollIntoView({ block: 'center' })); await page.waitForTimeout(200); const box = await page.locator('.sg .sg-canvas').boundingBox();
  await page.mouse.move(box.x + 30, box.y + 100); await page.mouse.down();
  for (let i = 1; i <= 20; i++) await page.mouse.move(box.x + 30 + i * 8, box.y + 100 + Math.sin(i / 2) * 40);
  await page.mouse.up(); await page.waitForTimeout(150);
  check(await page.locator('.sg .sg-png').isEnabled() && (await page.textContent('.sg .sg-info')).includes('see-through'), 'signature-maker: drawing enables downloads');
  const [d1] = await Promise.all([page.waitForEvent('download'), page.click('.sg .sg-png')]); await d1.saveAs(OUT + 'sg.png');
  const url = 'data:image/png;base64,' + readFileSync(OUT + 'sg.png').toString('base64');
  const r = await page.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let ink = 0; for (let i = 3; i < d.length; i += 4) if (d[i] > 200) ink++; return { w: im.width, h: im.height, corner: d[3], ink }; }, url);
  check(d1.suggestedFilename() === 'signature.png' && r.corner === 0 && r.ink > 200 && r.w > 150 && r.w < 420, `signature-maker: PNG is trimmed (${r.w}x${r.h}), corner is see-through, has ink`);
  const [d2] = await Promise.all([page.waitForEvent('download'), page.click('.sg .sg-svg')]); await d2.saveAs(OUT + 'sg.svg');
  const s = readFileSync(OUT + 'sg.svg', 'utf8'); check(s.includes('<path d="M') && s.includes('stroke-linecap="round"'), 'signature-maker: SVG has the stroke path');
  await page.click('.sg .sg-undo'); check(await page.locator('.sg .sg-png').isDisabled(), 'signature-maker: undo removes the only stroke');
  await page.click('.sg-mode[data-mode="type"]'); await page.waitForTimeout(100);
  check(await page.locator('.sg .sg-png').isEnabled(), 'signature-maker: typed name is ready to download');
  await page.fill('.sg .sg-text', 'Anna Lee'); await page.click('.sg-sw[data-c="#1a4fd6"]');
  const [d3] = await Promise.all([page.waitForEvent('download'), page.click('.sg .sg-png')]); await d3.saveAs(OUT + 'sg2.png');
  const r2 = await page.evaluate(async (u) => { const im = new Image(); im.src = u; await im.decode(); const c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d'); g.drawImage(im, 0, 0); const d = g.getImageData(0, 0, c.width, c.height).data; let blue = 0; for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i + 2] > d[i] + 80) blue++; return { corner: d[3], blue }; }, 'data:image/png;base64,' + readFileSync(OUT + 'sg2.png').toString('base64'));
  check(r2.corner === 0 && r2.blue > 100, 'signature-maker: typed signature is blue on see-through');
  await page.fill('.sg .sg-text', '   '); check(await page.locator('.sg .sg-svg').isDisabled(), 'signature-maker: blank name disables downloads');
  check((await page.getAttribute('.sg a[href="/documents/sign-pdf/"]', 'href')) === '/documents/sign-pdf/', 'signature-maker: links to Sign PDF');
};
