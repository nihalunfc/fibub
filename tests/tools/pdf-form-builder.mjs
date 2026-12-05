// #T1154 PDF form builder. The field-writing logic is checked in Node; the page flow in the browser.
import fs from 'node:fs';
import { createRequire } from 'node:module';
import { pathToFileURL } from 'node:url';
export const path = '/documents/pdf-form-builder/';
export default async ({ page, check, BASE, OUT }) => {
  const { PDFDocument } = createRequire(process.cwd() + '/package.json')('pdf-lib');
  const L = await import(pathToFileURL(process.cwd() + '/src/lib/docs/pdfform.ts').href);
  const d = await PDFDocument.create(); d.addPage([600, 800]); const src = new Uint8Array(await d.save());
  const specs = [
    { kind: 'text', name: 'full_name', page: 0, fx: .1, fy: .1, fw: .4, fh: .04 },
    { kind: 'date', name: 'dob', page: 0, fx: .1, fy: .2, fw: .2, fh: .04, dateFmt: 'dd/mm/yyyy' },
    { kind: 'check', name: 'agree', page: 0, fx: .1, fy: .3, fw: .03, fh: .03 },
    { kind: 'drop', name: 'city', page: 0, fx: .1, fy: .4, fw: .3, fh: .04, options: ['Delhi', 'Toronto'] },
    { kind: 'radio', name: 'member', value: 'Yes', page: 0, fx: .1, fy: .5, fw: .03, fh: .03 },
    { kind: 'radio', name: 'member', value: 'No', page: 0, fx: .2, fy: .5, fw: .03, fh: .03 },
  ];
  const out = await L.buildForm(src, specs), fl = await L.listFields(out);
  check(fl.length === 5 && fl.find((f) => f.name === 'member').widgets === 2 && fl.find((f) => f.name === 'member').type === 'PDFRadioGroup', 'pdf-form-builder: 6 widgets make 5 fields, radio group has 2 buttons');
  const types = Object.fromEntries(fl.map((f) => [f.name, f.type]));
  check(types.full_name === 'PDFTextField' && types.agree === 'PDFCheckBox' && types.city === 'PDFDropdown' && types.dob === 'PDFTextField', 'pdf-form-builder: field types text, check, dropdown, date');
  const txt = Buffer.from(out).toString('latin1');
  check(txt.includes('AFDate_FormatEx("dd/mm/yyyy")'), 'pdf-form-builder: date field carries the date format script');
  // position: text box at fx .1 fy .1 fw .4 fh .04 on 600x800 => x 60, top 80 => y = 800-80-32 = 688, w 240, h 32
  const doc = await PDFDocument.load(out); const w = doc.getForm().getTextField('full_name').acroField.getWidgets()[0].getRectangle();
  check(Math.abs(w.x - 60) <= 1 && Math.abs(w.y - 688) <= 1 && Math.abs(w.width - 240) <= 1.5 && Math.abs(w.height - 32) <= 1.5, 'pdf-form-builder: text box rectangle about 60,688 240 x 32 (border adds half a point)');
  check(L.check([{ kind: 'text', name: 'a', page: 0, fx: 0, fy: 0, fw: 1, fh: 1 }, { kind: 'text', name: 'a', page: 0, fx: 0, fy: 0, fw: 1, fh: 1 }]).length === 1 && L.check([{ kind: 'drop', name: 'x', options: [], page: 0, fx: 0, fy: 0, fw: 1, fh: 1 }])[0].includes('at least one choice'), 'pdf-form-builder: duplicate names and empty dropdown are caught');
  // Browser flow
  fs.mkdirSync(OUT, { recursive: true }); const f = OUT + 'form-in.pdf'; fs.writeFileSync(f, src);
  await page.goto(`${BASE}/documents/pdf-form-builder/`); await page.waitForTimeout(400);
  await page.setInputFiles('.fb .fb-file', f); await page.waitForSelector('.fb .pv-layer');
  await page.click('.fb .fb-save');
  check((await page.textContent('.fb .fb-problem')).includes('Add at least one field'), 'pdf-form-builder: saving with no fields gives a message');
  const layer = page.locator('.fb .pv-layer').first(); const bb = await layer.boundingBox();
  const tap = (fx, fy) => layer.click({ position: { x: bb.width * fx, y: bb.height * fy } });
  await page.click('.fb .fb-kind[data-k="text"]'); await tap(0.4, 0.2);
  await page.click('.fb .fb-kind[data-k="radio"]'); await tap(0.2, 0.6);
  await page.click('.fb .fb-kind[data-k="radio"]'); await tap(0.6, 0.6);
  check((await page.textContent('.fb .fb-n')) === '3' && (await page.locator('.fb .fb-row').count()) === 3, 'pdf-form-builder: 3 fields listed after 3 taps');
  const names = await page.$$eval('.fb .fb-row', (r) => r.map((x) => x.querySelector('input[type=text]').value));
  check(names[0] === 'text1' && names[1] === names[2], 'pdf-form-builder: radios share a group name by default (' + names.join(',') + ')');
  await page.locator('.fb .fb-row').nth(0).locator('input[type=text]').first().fill('my.name');
  await page.click('.fb .fb-save');
  check((await page.textContent('.fb .fb-problem')).includes('full stop'), 'pdf-form-builder: a full stop in a name is refused');
  await page.locator('.fb .fb-row').nth(0).locator('input[type=text]').first().fill('first_name');
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('.fb .fb-save')]);
  const got = await L.listFields(new Uint8Array(fs.readFileSync(await dl.path())));
  check(got.length === 2 && got.some((x) => x.name === 'first_name') && got.find((x) => x.type === 'PDFRadioGroup')?.widgets === 2, 'pdf-form-builder: downloaded PDF has the text box and a 2-button radio group');
};
