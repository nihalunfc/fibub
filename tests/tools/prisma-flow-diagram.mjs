// #T1290 PRISMA diagram
import { readFileSync } from 'node:fs';
import { compute, emptyModel, exampleModel, layout, toSvg } from '../../src/lib/sci/prisma-flow-diagram.ts';
export const path = '/science/prisma-flow-diagram/';
const R = '.pr ';
export default async ({ page, check, BASE, OUT }) => {
  // arithmetic from the library, worked by hand: 1330 + 64 = 1394 identified; 421 + 35 + 10 = 466 removed; 928 screened;
  // 870 excluded -> 58 sought; 4 not retrieved -> 54 assessed; 18 + 11 + 7 = 36 excluded -> 18 reports included
  { const c = compute(exampleModel()); check(c.identified === 1394 && c.removed === 466 && c.screened === 928 && c.sought === 58 && c.assessed === 54 && c.reasonsTotal === 36 && c.includedReports === 18 && c.warnings.length === 0, 'prisma: example sums 1394, 466, 928, 58, 54, 36, 18 and no warnings'); }
  { const m = exampleModel(); m.variant = 'other'; const c = compute(m); check(c.otherIdentified === 25 && c.otherAssessed === 23 && c.otherIncluded === 20 && c.totalReports === 38, 'prisma: other sources 25 -> 23 assessed -> 20 included; 38 reports in all'); }
  { const m = exampleModel(); m.duplicates = 5000; const m2 = exampleModel(); m2.studies = 99; const w = compute(m).warnings.concat(compute(m2).warnings).join(' | '); check(/removed before screening \(5045\) are more than the records identified \(1394\)/.test(w) && /Studies included \(99\) are more than the reports included/.test(w), 'prisma: warns when removed exceeds identified and studies exceed reports'); }
  { const d = layout(exampleModel(), compute(exampleModel())), s = toSvg(d); check(s.includes('(n = 928)') && s.includes('Reports assessed for eligibility') && s.includes('Wrong population') && !s.includes('NaN') && d.w > 500 && d.h > 400, 'prisma: library SVG holds the numbers and reasons'); }
  check(compute(emptyModel()).warnings.some((w) => w.includes('Type how many records')), 'prisma: an empty form asks for counts');

  await page.goto(BASE + path); await page.waitForTimeout(400);
  const d = (k) => page.textContent(`${R}.pr-calc dd[data-k="${k}"]`);
  check((await d('identified')) === '1394' && (await d('screened')) === '928' && (await d('sought')) === '58' && (await d('assessed')) === '54' && (await d('included')) === '18', 'prisma: page shows the example sums');
  check((await page.locator(R + '.pr-svg svg').count()) === 1 && (await page.locator(R + '.pr-warn li').count()) === 0 && (await page.textContent(R + '.pr-svg')).includes('Records screened'), 'prisma: diagram drawn, no warnings');
  // typing changes the sums: duplicates 421 -> 400 means 949 screened and 79 sought
  await page.fill(R + '[data-k="duplicates"]', '400'); check((await d('screened')) === '949' && (await d('sought')) === '79' && (await d('included')) === '39', 'prisma: duplicates 400 -> screened 949, sought 79, included 39');
  await page.fill(R + '[data-k="duplicates"]', '5000'); check((await page.textContent(R + '.pr-warn')).includes('more than the records identified (1394)'), 'prisma: too many removed gives a warning');
  await page.fill(R + '[data-k="duplicates"]', '421'); await page.fill(R + '[data-k="studies"]', '50'); check((await page.textContent(R + '.pr-warn')).includes('Studies included (50) are more than the reports included (18)'), 'prisma: more studies than reports warns');
  await page.fill(R + '[data-k="studies"]', '16');
  // variant with other sources
  await page.click(R + '.pr-v[data-v="other"]'); check((await d('included')) === '38' && await page.isVisible(R + '.pr-oth') && (await page.textContent(R + '.pr-svg')).includes('Identification of studies via other methods'), 'prisma: other-sources version adds the column; 38 reports included');
  // downloads
  const dl = async (sel, name) => { const [x] = await Promise.all([page.waitForEvent('download'), page.click(sel)]); await x.saveAs(OUT + name); return readFileSync(OUT + name); };
  const svg = (await dl(R + '.pr-dsvg', 'prisma.svg')).toString(); const W = Number(svg.match(/<svg[^>]* width="(\d+)"/)[1]), H = Number(svg.match(/<svg[^>]* height="(\d+)"/)[1]);
  check(svg.includes('<svg') && svg.includes('Reports assessed for eligibility') && W > 1000, `prisma: SVG downloaded (${W} x ${H})`);
  { const b = await dl(R + '.pr-dpng', 'prisma.png'); check(b.readUInt32BE(16) === Math.round(W * 300 / 96) && b.readUInt32BE(20) === Math.round(H * 300 / 96) && b.indexOf('pHYs') > 0, `prisma: PNG at 300 dpi is ${b.readUInt32BE(16)} x ${b.readUInt32BE(20)}`); }
  { const b = (await dl(R + '.pr-dpdf', 'prisma.pdf')).toString('latin1'); const mb = b.match(/\/MediaBox \[ ?0 0 ([\d.]+) ([\d.]+) ?\]/); check(b.startsWith('%PDF') && mb && Math.abs(mb[1] - W * 0.75) < 0.1 && Math.abs(mb[2] - H * 0.75) < 0.1 && b.includes('Helvetica'), `prisma: vector PDF page ${mb && mb[1]} x ${mb && mb[2]} pt`); }
  // edge: clear, blank and zero counts, no NaN
  await page.click(R + '.pr-clr'); check((await page.textContent(R + '.pr-warn')).includes('Type how many records') && !(await page.textContent('.pr')).includes('NaN') && (await d('identified')) === '0', 'prisma: clear everything gives a prompt, no NaN');
  await page.fill(R + '.pr-list[data-l="databases"] input[type=number]', '-4'); check((await page.textContent(R + '.pr-warn')).includes('whole numbers'), 'prisma: a negative count warns');
};
