// Words to pages estimate. Plain TypeScript, no DOM.
// An estimate from typical average character widths (in em) and line heights of each font; real documents vary with the words used, headings and paragraph breaks.
export type Font = { id: string; name: string; em: number; line: number };
export const FONTS: Font[] = [
  { id: 'times', name: 'Times New Roman', em: 0.44, line: 1.15 },
  { id: 'arial', name: 'Arial', em: 0.5, line: 1.15 },
  { id: 'calibri', name: 'Calibri', em: 0.46, line: 1.22 },
  { id: 'georgia', name: 'Georgia', em: 0.5, line: 1.14 },
  { id: 'verdana', name: 'Verdana', em: 0.58, line: 1.215 },
  { id: 'courier', name: 'Courier New', em: 0.6, line: 1.13 },
];
export const PAPERS = { letter: { name: 'US Letter', w: 8.5, h: 11 }, a4: { name: 'A4', w: 8.27, h: 11.69 } } as const;
export const CHARS_PER_WORD = 6;   // average word plus its space
export const FILL = 0.85;          // share of each line really filled (ragged ends, short paragraph lines)
export const MANUSCRIPT_WORDS = 250; // the classic standard manuscript page

export type In = { font: string; size: number; spacing: number; margin: number; paper: keyof typeof PAPERS };
export type Out = { ok: true; perPage: number; perLine: number; lines: number } | { ok: false; msg: string };

export function wordsPerPage(i: In): Out {
  const f = FONTS.find((x) => x.id === i.font);
  if (!f) return { ok: false, msg: 'Choose a font.' };
  if (!(i.size >= 6 && i.size <= 72)) return { ok: false, msg: 'Type a font size from 6 to 72 points.' };
  if (!(i.spacing >= 0.8 && i.spacing <= 4)) return { ok: false, msg: 'Line spacing should be between 0.8 and 4 (1 is single, 2 is double).' };
  const p = PAPERS[i.paper];
  if (!(i.margin >= 0) || 2 * i.margin >= p.w - 1 || 2 * i.margin >= p.h - 1) return { ok: false, msg: 'The margins leave no room for text. Try smaller margins.' };
  const widthPt = (p.w - 2 * i.margin) * 72, heightPt = (p.h - 2 * i.margin) * 72;
  const perLine = (widthPt / (f.em * i.size) / CHARS_PER_WORD) * FILL;
  const lines = Math.floor(heightPt / (f.line * i.size * i.spacing));
  if (lines < 1) return { ok: false, msg: 'Not even one line fits on a page. Check the size and spacing.' };
  return { ok: true, perPage: Math.round(perLine * lines), perLine, lines };
}
export const pagesFor = (words: number, perPage: number) => words / perPage;
export const wordsFor = (pages: number, perPage: number) => Math.round(pages * perPage);
export function countWords(text: string): number {
  const m = text.trim().match(/\S+/g);
  return m ? m.length : 0;
}
