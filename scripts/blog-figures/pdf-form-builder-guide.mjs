// Figure for src/blog/guides/pdf-form-builder.md, made with the PDF form builder's own code (src/lib/docs/pdfform.ts: buildForm, check, listFields).
// Run: node --experimental-transform-types scripts/blog-figures/pdf-form-builder-guide.mjs
import fs from 'node:fs';
import { PDFDocument } from 'pdf-lib';
import { buildForm, check, listFields } from '../../src/lib/docs/pdfform.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/guides/pdf-form-builder.md', import.meta.url);
const d = await PDFDocument.create(); d.addPage([595.28, 841.89]); const src = new Uint8Array(await d.save());

// Worked example: a club membership form.
const at = (i) => ({ page: 0, fx: 0.1, fy: 0.08 + i * 0.07, fw: 0.4, fh: 0.04 });
const specs = [
  { kind: 'text', name: 'full_name', ...at(0) },
  { kind: 'text', name: 'email', ...at(1) },
  { kind: 'date', name: 'date_of_birth', dateFmt: 'dd/mm/yyyy', ...at(2) },
  { kind: 'drop', name: 'plan', options: ['Junior', 'Adult', 'Family'], ...at(3) },
  { kind: 'radio', name: 'paid', value: 'Yes', ...at(4), fw: 0.03, fh: 0.03 },
  { kind: 'radio', name: 'paid', value: 'No', ...at(4), fx: 0.2, fw: 0.03, fh: 0.03 },
  { kind: 'check', name: 'agree_rules', required: true, ...at(5), fw: 0.03, fh: 0.03 },
];
const out = await buildForm(src, specs), fl = await listFields(out);
console.log('widgets', specs.length, 'fields', fl.length, JSON.stringify(fl));
console.log('blank page', src.length, 'bytes; form', out.length, 'bytes');
console.log('problems:', JSON.stringify(check([{ ...specs[0], name: 'full.name' }, { ...specs[1], name: 'email' }, { ...specs[1], name: 'email' }, { ...specs[4], value: '' }])));
console.log('rect of full_name on A4:', JSON.stringify((await PDFDocument.load(out)).getForm().getTextField('full_name').acroField.getWidgets()[0].getRectangle()));

// Figure: size of the saved file as text boxes are added to one blank A4 page.
const N = [0, 5, 10, 20, 30, 40, 50, 60];
const sizes = [];
for (const n of N) {
  const sp = Array.from({ length: n }, (_, i) => ({ kind: 'text', name: 'field_' + (i + 1), page: 0, fx: 0.05 + (i % 2) * 0.48, fy: 0.03 + Math.floor(i / 2) * 0.032, fw: 0.42, fh: 0.025 }));
  sizes.push(n ? (await buildForm(src, sp)).length : (await PDFDocument.load(src)).save({ useObjectStreams: false }).then((b) => b.length));
}
const kb = (await Promise.all(sizes)).map((b) => +(b / 1024).toFixed(2));
const per = ((kb.at(-1) - kb[1]) / (N.at(-1) - N[1])).toFixed(2);
console.log('sizes KB', kb.join(','), 'per field KB', per);
const fig = chart({
  title: 'File size as text boxes are added to a blank A4 page', xLabel: 'Text boxes on the page', yLabel: 'Saved PDF (KB)',
  series: [{ name: 'Saved size', kind: 'line', x: N, y: kb }, { name: '', kind: 'dots', x: N, y: kb, size: 3.5, noLegend: true, colour: 'var(--c-blog)' }],
  xDomain: [0, 60], yDomain: [0, Math.ceil(kb.at(-1) / 10) * 10], height: 250,
  desc: `A blank A4 page saved with 0 to 60 text boxes: ${kb.join(', ')} KB. After the form set-up each box adds about ${per} KB.`,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'size', figure(fig, `Saved file size for a blank A4 page with 0 to 60 text boxes, built with buildForm() from the PDF form builder in Node. The form set-up costs a few KB once; after that each box adds about ${per} KB, so even a long form stays small.`));
  fs.writeFileSync(ART, md); console.log('Chart written:', (fig.length / 1024).toFixed(1) + ' KB');
}
