// Add fillable form fields (AcroForm) to a PDF with pdf-lib. No DOM, so it can be tested in Node.
// A field's spot is given as fractions of the page as shown (from the top left), the same way the page pictures are laid out.
import { PDFDocument, PDFName, PDFString, degrees, rgb } from 'pdf-lib';

export type Kind = 'text' | 'check' | 'drop' | 'radio' | 'date';
export interface FieldSpec {
  kind: Kind; name: string; page: number; fx: number; fy: number; fw: number; fh: number;
  options?: string[];            // dropdown choices
  value?: string;                // radio: the choice this circle stands for
  multiline?: boolean;           // text
  dateFmt?: string;              // date: dd/mm/yyyy, mm/dd/yyyy or yyyy-mm-dd
  required?: boolean;
}
export const DATE_FORMATS = ['dd/mm/yyyy', 'mm/dd/yyyy', 'yyyy-mm-dd'];
export const KIND_LABEL: Record<Kind, string> = { text: 'Text box', check: 'Checkbox', drop: 'Dropdown', radio: 'Radio button', date: 'Date field' };

type Geo = { x: number; y: number; width: number; height: number; rot: number };
const geo = (p: any): Geo => { const b = p.getCropBox ? p.getCropBox() : p.getMediaBox(); return { x: b.x, y: b.y, width: b.width, height: b.height, rot: p.getRotation().angle }; };
function pt(g: Geo, fx: number, fy: number) {
  const { x, y, width: w, height: h } = g;
  switch (((g.rot % 360) + 360) % 360) {
    case 90: return { x: x + fy * w, y: y + fx * h };
    case 180: return { x: x + (1 - fx) * w, y: y + fy * h };
    case 270: return { x: x + (1 - fy) * w, y: y + (1 - fx) * h };
    default: return { x: x + fx * w, y: y + (1 - fy) * h };
  }
}
/** A field's rectangle in PDF user space. */
export function rectFor(g: Geo, s: { fx: number; fy: number; fw: number; fh: number }) {
  const a = pt(g, s.fx, s.fy), b = pt(g, s.fx + s.fw, s.fy + s.fh);
  return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), width: Math.abs(b.x - a.x), height: Math.abs(b.y - a.y) };
}

/** Problems with the field list, in plain words. An empty list means it can be saved. */
export function check(specs: FieldSpec[], existing: string[] = []): string[] {
  const out: string[] = [], seen = new Map<string, Kind>(), taken = new Set(existing), rv = new Map<string, Set<string>>();
  for (const s of specs) {
    const n = s.name.trim();
    if (!n) { out.push('Every field needs a name.'); continue; }
    if (/[.]/.test(n)) out.push(`The name "${n}" cannot contain a full stop.`);
    if (taken.has(n)) out.push(`The PDF already has a field called "${n}". Choose another name.`);
    const prev = seen.get(n);
    if (prev && !(prev === 'radio' && s.kind === 'radio')) out.push(`Two fields are called "${n}". Names must be different (only radio buttons in one group share a name).`);
    seen.set(n, s.kind);
    if (s.kind === 'radio') {
      const v = (s.value ?? '').trim(); if (!v) out.push(`The radio button in "${n}" needs a choice name.`);
      const set = rv.get(n) ?? new Set<string>(); if (v && set.has(v)) out.push(`Two radio buttons in "${n}" have the same choice "${v}".`); set.add(v); rv.set(n, set);
    }
    if (s.kind === 'drop' && !(s.options ?? []).map((o) => o.trim()).filter(Boolean).length) out.push(`The dropdown "${n}" needs at least one choice.`);
  }
  return [...new Set(out)];
}

export async function existingNames(bytes: Uint8Array): Promise<string[]> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  try { return doc.getForm().getFields().map((f) => f.getName()); } catch { return []; }
}

const BG = rgb(0.93, 0.95, 1), BORDER = rgb(0.2, 0.3, 0.75);

export async function buildForm(bytes: Uint8Array, specs: FieldSpec[]): Promise<Uint8Array> {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  const problems = check(specs, await existingNames(bytes));
  if (problems.length) throw new Error(problems[0]);
  const form = doc.getForm(), pages = doc.getPages(), radios = new Map<string, any>();
  for (const s of specs) {
    const page = pages[s.page]; if (!page) continue;
    const g = geo(page), r = rectFor(g, s), name = s.name.trim();
    const opts = { ...r, rotate: degrees(g.rot), borderWidth: 1, borderColor: BORDER, backgroundColor: BG };
    if (s.kind === 'text' || s.kind === 'date') {
      const f = form.createTextField(name);
      if (s.kind === 'text' && s.multiline) f.enableMultiline();
      f.addToPage(page, opts);
      if (s.kind === 'date') {
        const fmt = DATE_FORMATS.includes(s.dateFmt ?? '') ? s.dateFmt! : DATE_FORMATS[0], ctx = doc.context;
        const js = (code: string) => ctx.obj({ S: 'JavaScript', JS: PDFString.of(code) });
        f.acroField.dict.set(PDFName.of('AA'), ctx.obj({ F: js(`AFDate_FormatEx("${fmt}");`), K: js(`AFDate_KeystrokeEx("${fmt}");`) }));
      }
      if (s.required) f.enableRequired();
    } else if (s.kind === 'check') {
      const f = form.createCheckBox(name); f.addToPage(page, opts); if (s.required) f.enableRequired();
    } else if (s.kind === 'drop') {
      const f = form.createDropdown(name); f.addOptions((s.options ?? []).map((o) => o.trim()).filter(Boolean)); f.addToPage(page, opts); if (s.required) f.enableRequired();
    } else if (s.kind === 'radio') {
      let grp = radios.get(name); if (!grp) { grp = form.createRadioGroup(name); radios.set(name, grp); if (s.required) grp.enableRequired(); }
      grp.addOptionToPage((s.value ?? '').trim(), page, opts);
    }
  }
  form.updateFieldAppearances?.call(form);
  return doc.save({ useObjectStreams: false });
}

/** Read back what was written, for checks and for the summary. */
export async function listFields(bytes: Uint8Array) {
  const doc = await PDFDocument.load(bytes, { updateMetadata: false });
  return doc.getForm().getFields().map((f) => ({ name: f.getName(), type: f.constructor.name, widgets: f.acroField.getWidgets().length }));
}
