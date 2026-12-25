// Figure for src/blog/guides/sitter-info-sheet.md, made with the Sitter info sheet's own code (src/lib/documents/sitter-info-sheet.ts: blankSheet, sheetPdf).
// Run: node --experimental-transform-types --no-warnings scripts/blog-figures/sitter-info-sheet-guide.mjs   (rechecks the worked example and rewrites the chart)
import fs from 'node:fs';
import { registerHooks } from 'node:module';
// Some libs import siblings without an extension (fine for the site bundler); let Node find the .ts file too.
registerHooks({ resolve(s, c, next) { try { return next(s, c); } catch (e) { if (/^\.\.?\//.test(s) && !/\.\w+$/.test(s)) return next(s + '.ts', c); throw e; } } });
const { chart, figure, inject } = await import('./svg.mjs');
const { blankSheet, sheetPdf } = await import('../../src/lib/documents/sitter-info-sheet.ts');

const ART = new URL('../../src/blog/guides/sitter-info-sheet.md', import.meta.url);
// A made-up babysitter sheet. Every child gets a health note and a routine of about 45 words. Pages come from the tool's own sheetPdf (pdf-lib).
const routine = 'Dinner at 6 with a small glass of milk, then a bath, two stories and lights out at 7:30. She sleeps with the green rabbit and the hall light on, and wakes once for water. Please do not give her sweets after dinner.';
const sheet = (mode, kids) => {
  const s = blankSheet(mode); Object.assign(s, { family: 'The Lees', address: '12 Example Street', dates: 'Saturday 6 pm to midnight', sitter: 'Sam', emergency: '911', house: 'Torch in the kitchen drawer. Spare key with the neighbour.', rules: 'No visitors. Screens off at 7.' });
  s.contacts[0].name = 'Jo Lee'; s.contacts[0].phone = '555-0101'; s.contacts[3].name = 'Dr Patel'; s.contacts[3].phone = '555-0199';
  s.dependents = Array.from({ length: kids }, (_, i) => ({ name: 'Child ' + (i + 1), age: String(3 + i), health: 'peanut allergy, carries an inhaler', routine }));
  return s;
};
const ns = Array.from({ length: 16 }, (_, i) => i + 1);
const pages = { letter: [], a4: [] };
for (const n of ns) for (const p of ['letter', 'a4']) { const r = await sheetPdf(sheet('baby', n), p); pages[p].push(r.pages); }
const firstTwo = (p) => ns[pages[p].findIndex((v) => v > 1)];
console.log('letter', pages.letter.join(','), '\na4    ', pages.a4.join(','), '\nfirst 2-page at', firstTwo('letter'), firstTwo('a4'));
const one = await sheetPdf(sheet('baby', 1), 'letter'); const pet = await sheetPdf(sheet('pet', 1), 'a4'); console.log('1 child letter', one.pages, one.lost, 'pet a4', pet.pages);
const fig = chart({
  title: 'Pages in the PDF as children are added', xLabel: 'Children on the sheet (each with a routine of about 45 words)', yLabel: 'PDF pages',
  series: [{ name: 'US Letter', kind: 'line', x: ns, y: pages.letter }, { name: 'A4', kind: 'line', x: ns, y: pages.a4, dash: '5 4' }],
  xDomain: [1, 16], yDomain: [0, Math.max(...pages.letter, ...pages.a4) + 1], yTicks: [0, 1, 2, 3, 4, 5].filter((v) => v <= Math.max(...pages.letter, ...pages.a4) + 1), height: 280,
  desc: `A one-child sheet is ${one.pages} page. The PDF first needs a second page at ${firstTwo('letter')} children on US Letter and ${firstTwo('a4')} on A4; 16 children need ${pages.letter[15]} pages on Letter and ${pages.a4[15]} on A4.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'pages', figure(fig, 'A made-up sheet (family, address, dates, emergency number, two contacts, house notes, rules) with 1 to 16 children, each with a health note and a routine of about 45 words. The PDF is built by sheetPdf() from the Sitter info sheet and its pages counted. It shows how much fits on one page, which is the point of the sheet. Real families rarely need more than three or four.'));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
