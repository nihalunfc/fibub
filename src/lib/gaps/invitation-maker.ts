// Pure logic for the Invitation maker: sizes, templates, designs, date/time wording and the page layout (as drawing steps).
export type Size = { id: string; label: string; w: number; h: number; page: string };
export const SIZES: Size[] = [
  { id: '5x7', label: '5 x 7 in card', w: 1500, h: 2100, page: '5in 7in' },
  { id: 'a5', label: 'A5 card', w: 1748, h: 2480, page: '148mm 210mm' },
  { id: 'square', label: 'Square (WhatsApp, Instagram)', w: 1080, h: 1080, page: '150mm 150mm' },
  { id: 'story', label: 'Story 9:16 (phone screen)', w: 1080, h: 1920, page: '90mm 160mm' },
];

export type Fields = { lead: string; title: string; names: string; date: string; time: string; place: string; rsvp: string; note: string };
export type Template = { id: string; label: string; defaults: Fields };
const F = (lead: string, title: string, names: string, place: string, rsvp: string, note: string): Fields => ({ lead, title, names, date: '', time: '', place, rsvp, note });
export const TEMPLATES: Template[] = [
  { id: 'birthday', label: 'Birthday', defaults: F('Join us to celebrate', 'Sam is turning 10', 'Cake, games and music', '12 Park Lane', 'RSVP to Priya on 555 0142 by 1 March', 'Please let us know about any food allergies.') },
  { id: 'wedding', label: 'Wedding', defaults: F('Together with their families', 'Asha and Daniel', 'invite you to their wedding', 'The Garden Hall, Rose Street', 'Kindly reply by 15 April', 'Dinner and dancing to follow.') },
  { id: 'baby', label: 'Baby shower', defaults: F('Please join us for a baby shower', 'Baby Lee is on the way', 'in honour of Maya and Chris', 'Maya\'s home, 8 Elm Road', 'RSVP to Jo by 5 May', 'Games, snacks and good company.') },
  { id: 'party', label: 'Party', defaults: F('You are invited', 'Summer garden party', 'Hosted by the Rao family', '21 Orchard Close', 'Let us know if you can come', 'Bring a friend and a smile.') },
  { id: 'graduation', label: 'Graduation', defaults: F('Please join us to celebrate', 'Leila\'s graduation', 'Bachelor of Science', 'The Community Centre, Main Street', 'RSVP to Amir by 1 June', 'Light lunch will be served.') },
  { id: 'meeting', label: 'Meeting', defaults: F('You are invited to', 'Neighbourhood meeting', 'Agenda: parking, garden, repairs', 'Room 2, Library, High Street', 'Reply to the committee by Friday', 'Tea and coffee provided.') },
];

export type Design = { id: string; label: string; bg: string; ink: string; accent: string; font: 'serif' | 'sans'; frame: 'double' | 'bars' | 'thick' | 'single' | 'thin' | 'band' };
export const DESIGNS: Design[] = [
  { id: 'classic', label: 'Classic', bg: '#fffdf7', ink: '#1f2937', accent: '#7a1f3d', font: 'serif', frame: 'double' },
  { id: 'modern', label: 'Modern', bg: '#ffffff', ink: '#111111', accent: '#1d4ed8', font: 'sans', frame: 'bars' },
  { id: 'party', label: 'Party', bg: '#fde047', ink: '#111111', accent: '#dc2626', font: 'sans', frame: 'thick' },
  { id: 'garden', label: 'Garden', bg: '#f0fdf4', ink: '#14532d', accent: '#15803d', font: 'serif', frame: 'single' },
  { id: 'night', label: 'Night', bg: '#0f172a', ink: '#f8fafc', accent: '#fbbf24', font: 'sans', frame: 'thin' },
  { id: 'soft', label: 'Soft', bg: '#fdf2f8', ink: '#4a044e', accent: '#be185d', font: 'serif', frame: 'band' },
];
export const FONTS = { serif: "Georgia, 'Times New Roman', Times, serif", sans: "system-ui, -apple-system, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif" };

const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
/** "2026-03-14" to "Saturday 14 March 2026". Returns the input unchanged if it is not a date. */
export function formatDate(iso: string): string {
  const m = iso.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!m) return iso.trim();
  const y = +m[1], mo = +m[2], d = +m[3];
  const dt = new Date(Date.UTC(y, mo - 1, d));
  if (dt.getUTCMonth() !== mo - 1 || dt.getUTCDate() !== d) return iso.trim();
  return `${DAYS[dt.getUTCDay()]} ${d} ${MONTHS[mo - 1]} ${y}`;
}
/** "14:30" to "2:30 pm". Returns the input unchanged if it is not a time. */
export function formatTime(t: string): string {
  const m = t.match(/^(\d{1,2}):(\d{2})$/);
  if (!m || +m[1] > 23 || +m[2] > 59) return t.trim();
  const h = +m[1], ap = h >= 12 ? 'pm' : 'am';
  return `${h % 12 === 0 ? 12 : h % 12}:${m[2]} ${ap}`;
}

export type Measure = (text: string, px: number, bold: boolean) => number;
/** Wrap text to a width using the supplied measuring function. Long single words stay whole. */
export function wrapLines(text: string, px: number, bold: boolean, maxW: number, measure: Measure): string[] {
  const out: string[] = [];
  for (const para of text.split('\n')) {
    let cur = '';
    for (const w of para.split(/\s+/).filter(Boolean)) {
      const t = cur ? cur + ' ' + w : w;
      if (cur && measure(t, px, bold) > maxW) { out.push(cur); cur = w; } else cur = t;
    }
    out.push(cur);
  }
  return out.filter((l, i, a) => l !== '' || (i > 0 && i < a.length - 1));
}

export type Op =
  | { t: 'rect'; x: number; y: number; w: number; h: number; fill: string }
  | { t: 'frame'; x: number; y: number; w: number; h: number; stroke: string; lw: number; r: number }
  | { t: 'text'; text: string; x: number; y: number; px: number; bold: boolean; color: string; font: 'serif' | 'sans'; caps: boolean }
  | { t: 'photo'; x: number; y: number; w: number; h: number; r: number };

/** Lay the invitation out as simple drawing steps. All numbers are pixels of the finished picture. */
export function buildLayout(size: { w: number; h: number }, d: Design, f: Fields, measure: Measure, hasPhoto: boolean) {
  const { w, h } = size;
  const u = Math.min(w, h * 0.72) / 100; // one "unit"
  const ops: Op[] = [{ t: 'rect', x: 0, y: 0, w, h, fill: d.bg }];
  const m = 5 * u; // margin to the frame
  const pad = 9 * u; // frame to text
  if (d.frame === 'double') { ops.push({ t: 'frame', x: m, y: m, w: w - 2 * m, h: h - 2 * m, stroke: d.accent, lw: 0.5 * u, r: 0 }, { t: 'frame', x: m + 1.6 * u, y: m + 1.6 * u, w: w - 2 * m - 3.2 * u, h: h - 2 * m - 3.2 * u, stroke: d.accent, lw: 0.25 * u, r: 0 }); }
  else if (d.frame === 'single') ops.push({ t: 'frame', x: m, y: m, w: w - 2 * m, h: h - 2 * m, stroke: d.accent, lw: 0.6 * u, r: 2 * u });
  else if (d.frame === 'thin') ops.push({ t: 'frame', x: m, y: m, w: w - 2 * m, h: h - 2 * m, stroke: d.accent, lw: 0.25 * u, r: 0 });
  else if (d.frame === 'thick') ops.push({ t: 'frame', x: m * 0.7, y: m * 0.7, w: w - 1.4 * m, h: h - 1.4 * m, stroke: d.accent, lw: 1.6 * u, r: 0 });
  else if (d.frame === 'bars') ops.push({ t: 'rect', x: 0, y: 0, w, h: 3 * u, fill: d.accent }, { t: 'rect', x: 0, y: h - 3 * u, w, h: 3 * u, fill: d.accent });
  else ops.push({ t: 'rect', x: 0, y: h - 9 * u, w, h: 9 * u, fill: d.accent });

  const when = [formatDate(f.date), formatTime(f.time)].filter(Boolean).join(' at ');
  type Block = { text: string; k: number; bold: boolean; caps: boolean; color: string; gapAfter: number };
  const blocks: Block[] = ([
    { text: f.lead, k: 3.6, bold: false, caps: true, color: d.accent, gapAfter: 3 },
    { text: f.title, k: 10, bold: true, caps: false, color: d.ink, gapAfter: 3 },
    { text: f.names, k: 5, bold: false, caps: false, color: d.ink, gapAfter: 5 },
    { text: when, k: 4.4, bold: true, caps: false, color: d.accent, gapAfter: 2 },
    { text: f.place, k: 4.2, bold: false, caps: false, color: d.ink, gapAfter: 5 },
    { text: f.note, k: 3.6, bold: false, caps: false, color: d.ink, gapAfter: 3 },
    { text: f.rsvp, k: 3.6, bold: true, caps: false, color: d.ink, gapAfter: 0 },
  ] as Block[]).filter((b) => b.text.trim());
  const photoH = hasPhoto ? Math.min(h * 0.26, 46 * u) : 0;
  const maxW = w - 2 * pad - (d.frame === 'thick' ? 2 * u : 0);
  const availH = h - 2 * pad - (d.frame === 'band' ? 4 * u : 0) - (d.frame === 'bars' ? 3 * u : 0);
  const lead = 1.25; // line height
  const make = (scale: number) => {
    let total = hasPhoto ? photoH + 4 * u * scale : 0;
    const lines = blocks.map((b) => {
      const px = b.k * u * scale; const ls = wrapLines(b.caps ? b.text.toUpperCase() : b.text, px, b.bold, maxW, measure);
      total += ls.length * px * lead + b.gapAfter * u * scale; return { b, px, ls };
    });
    return { total, lines };
  };
  let scale = 1, r = make(scale);
  for (let i = 0; i < 12 && r.total > availH && scale > 0.35; i++) { scale *= Math.max(0.5, (availH / r.total) * 0.98); r = make(scale); }
  let y = (h - r.total) / 2 - (d.frame === 'band' ? 4.5 * u : 0) + (d.frame === 'bars' ? 0 : 0);
  if (hasPhoto) { const s = Math.min(photoH, maxW); ops.push({ t: 'photo', x: (w - s) / 2, y, w: s, h: s, r: s / 2 }); y += photoH + 4 * u * scale; }
  for (const { b, px, ls } of r.lines) {
    for (const l of ls) { ops.push({ t: 'text', text: l, x: w / 2, y, px, bold: b.bold, color: b.color, font: d.font, caps: b.caps }); y += px * lead; }
    y += b.gapAfter * u * scale;
  }
  return { w, h, ops, scale, contentTop: (h - r.total) / 2, contentBottom: (h - r.total) / 2 + r.total };
}
