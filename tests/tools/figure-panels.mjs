// #T1287 Figure panels
import { readFileSync } from 'node:fs';
import { gridLayout, mmToPx, panelLabel, placeImage, wrapText } from '../../src/lib/sci/figure-panels.ts';
export const path = '/science/figure-panels/';
const R = '.fp ';
export default async ({ page, check, BASE, OUT }) => {
  { const L = gridLayout(4, 2, 174, 2, 4 / 3); check(L.cellW === 86 && Math.abs(L.cellH - 64.5) < 1e-9 && Math.abs(L.gridH - 131) < 1e-9 && mmToPx(174, 300) === 2055 && mmToPx(85, 600) === 2008, 'figure-panels: library grid 2x2 at 174 mm: cells 86 x 64.5, height 131 mm; 174 mm = 2055 px at 300 dpi'); }
  check(panelLabel(0, 'A') === 'A' && panelLabel(2, '(a)') === '(c)' && panelLabel(1, 'A.') === 'B.' && panelLabel(27, 'A') === '28', 'figure-panels: labels A, (c), B., 28th is a number');
  { const c = placeImage(400, 200, 100, 100, 'cover'), r = placeImage(400, 200, 100, 100, 'cover', 1, 1, 0), f = placeImage(400, 200, 100, 100, 'contain'); check(c.w === 200 && c.x === -50 && r.x === -100 && f.w === 100 && f.h === 50 && f.y === 25, 'figure-panels: cover crops (centre, right edge), contain letterboxes'); }
  check(wrapText('aaa bbb ccc', 7, (s) => s.length).join('|') === 'aaa bbb|ccc', 'figure-panels: caption wrap');

  await page.goto(BASE + path); await page.waitForTimeout(400);
  const size = () => page.textContent(R + '.fp-size');
  check((await size()).includes('Add images'), 'figure-panels: asks for images first');
  await page.click(R + '.fp-ex'); await page.waitForTimeout(600);
  check((await size()) === '174 × 131 mm · 2055 × 1547 px at 300 dpi', `figure-panels: 4 panels, 2 columns, 174 mm: 174 x 131 mm (${await size()})`);
  await page.selectOption(R + '.fp-wp', '85'); check((await size()).startsWith('85 × 64.3 mm · 1004 × 759 px'), `figure-panels: single column 85 mm (${await size()})`);
  await page.selectOption(R + '.fp-wp', '174'); await page.fill(R + '.fp-cols', '3'); check((await size()).startsWith('174 × 87 mm'), `figure-panels: 3 columns, 2 rows: 174 x 87 mm (${await size()})`);
  await page.fill(R + '.fp-cols', '2');
  const dl = async (sel, name) => { const [d] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); await d.saveAs(OUT + name); return readFileSync(OUT + name); };
  { const b = await dl(R + '.fp-png', 'fp.png'); const i = b.indexOf('pHYs'); check(b.readUInt32BE(16) === 2055 && b.readUInt32BE(20) === 1547 && i > 0 && b.readUInt32BE(i + 4) === 11811, `figure-panels: PNG is 2055 x 1547 and records 300 dpi (11811 px/m)`); }
  await page.selectOption(R + '.fp-dpi', '600'); { const b = await dl(R + '.fp-png', 'fp6.png'); check(b.readUInt32BE(16) === 4110 && b.readUInt32BE(20) === 3094 && b.readUInt32BE(b.indexOf('pHYs') + 4) === 23622, 'figure-panels: 600 dpi PNG is 4110 x 3094'); }
  await page.selectOption(R + '.fp-dpi', '300');
  // SVG: size, 4 images, labels, font size 10 pt = 3.5278 mm
  let svg = (await dl(R + '.fp-svg', 'fp.svg')).toString();
  const hrefs = (s) => [...s.matchAll(/xlink:href="([^"]{0,80})/g)].map((m) => m[1]);
  check(svg.includes('width="174mm"') && svg.includes('height="131mm"') && (svg.match(/<image /g) || []).length === 4 && ['>A<', '>B<', '>C<', '>D<'].every((t) => svg.includes(t)) && svg.includes('font-size="3.5278"'), 'figure-panels: SVG is 174 x 131 mm with 4 images, labels A to D, 10 pt text');
  const full = (s) => [...s.matchAll(/xlink:href="([^"]+)"/g)].map((m) => m[1]);
  const before = full(svg);
  await page.selectOption(R + '.fp-ls', '(a)'); svg = (await dl(R + '.fp-svg', 'fp2.svg')).toString(); check(svg.includes('>(a)<') && svg.includes('>(d)<'), 'figure-panels: label style (a) (b) ...');
  // reorder: select panel 1, move later; first image becomes the old second
  await page.click(R + '.fp-strip button >> nth=0'); await page.click(R + '.fp-right'); svg = (await dl(R + '.fp-svg', 'fp3.svg')).toString(); const after = full(svg);
  check(after[0] === before[1] && after[1] === before[0] && after[2] === before[2], 'figure-panels: Move later swaps panels 1 and 2');
  // crop: zoom a panel and the picture shows more than the cell (image rectangle larger than cell 86 x 64.5)
  await page.fill(R + '.fp-zoom', '2'); await page.dispatchEvent(R + '.fp-zoom', 'input'); svg = (await dl(R + '.fp-svg', 'fp4.svg')).toString();
  { const m = svg.match(/<image x="([-\d.]+)" y="([-\d.]+)" width="([\d.]+)" height="([\d.]+)"/g)[1].match(/width="([\d.]+)" height="([\d.]+)"/); check(Math.abs(Number(m[1]) - 172) < 0.01 && Math.abs(Number(m[2]) - 129) < 0.01, `figure-panels: zoom 2 makes the panel's image 172 x 129 mm inside an 86 x 64.5 cell (${m[1]} x ${m[2]})`); }
  // caption adds height
  await page.fill(R + '.fp-cap', 'Figure 1. Four example panels with a caption that is long enough to wrap onto a second line when it is written at eight points across the whole figure width for sure.'); { const s = await size(); check(!s.startsWith('174 × 131 mm') && s.startsWith('174 × '), `figure-panels: a caption makes the figure taller (${s})`); }
  // PDF: page size in points = 174 mm x height
  { const b = (await dl(R + '.fp-pdf', 'fp.pdf')).toString('latin1'); const mb = b.match(/\/MediaBox \[ ?0 0 ([\d.]+) ([\d.]+) ?\]/); const hmm = Number((await size()).match(/× ([\d.]+) mm/)[1]); check(b.startsWith('%PDF') && mb && Math.abs(mb[1] - 174 / 25.4 * 72) < 0.1 && Math.abs(mb[2] / 72 * 25.4 - hmm) < 0.1, `figure-panels: PDF page is 174 mm wide (${mb && mb[1]} x ${mb && mb[2]} pt)`); }
  // edge: custom width, 13th image refused, no labels
  await page.fill(R + '.fp-cap', ''); await page.selectOption(R + '.fp-wp', 'custom'); await page.fill(R + '.fp-wc', '100'); check((await size()).startsWith('100 × '), 'figure-panels: custom width 100 mm');
  await page.selectOption(R + '.fp-ls', 'none'); svg = (await dl(R + '.fp-svg', 'fp5.svg')).toString(); check(!svg.includes('<text'), 'figure-panels: no labels means no text in the SVG');
  const png = await page.evaluate(() => { const c = document.createElement('canvas'); c.width = 40; c.height = 30; const x = c.getContext('2d'); x.fillStyle = '#c00'; x.fillRect(0, 0, 40, 30); return c.toDataURL('image/png').split(',')[1]; });
  await page.setInputFiles(R + '.fp-file', Array.from({ length: 9 }, (_, i) => ({ name: `p${i}.png`, mimeType: 'image/png', buffer: Buffer.from(png, 'base64') }))); await page.waitForTimeout(500);
  check((await page.textContent(R + '.fp-err')).includes('up to 12 panels') && (await page.locator(R + '.fp-strip button').count()) === 12, 'figure-panels: a 13th image is refused with a message (12 panels kept)');
  await page.click(R + '.fp-clear'); check((await size()).includes('Add images') && (await page.isDisabled(R + '.fp-png')), 'figure-panels: remove all resets, downloads disabled');
};
