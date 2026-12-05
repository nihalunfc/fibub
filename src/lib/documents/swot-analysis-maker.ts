// SWOT and Lean Canvas boards: each box is a list of bullet lines.
export type Box = { id: string; name: string; hint: string };
export const SWOT: Box[] = [
  { id: 's', name: 'Strengths', hint: 'What you do well. Internal.' },
  { id: 'w', name: 'Weaknesses', hint: 'What holds you back. Internal.' },
  { id: 'o', name: 'Opportunities', hint: 'Outside chances to use. External.' },
  { id: 't', name: 'Threats', hint: 'Outside risks. External.' },
];
// Lean Canvas: Ash Maurya's nine boxes.
export const LEAN: Box[] = [
  { id: 'problem', name: 'Problem', hint: 'Top 1 to 3 problems. Existing alternatives.' },
  { id: 'solution', name: 'Solution', hint: 'Top 3 features.' },
  { id: 'uvp', name: 'Unique value proposition', hint: 'One clear sentence on why you are different and worth buying.' },
  { id: 'unfair', name: 'Unfair advantage', hint: 'What cannot be copied or bought easily.' },
  { id: 'segments', name: 'Customer segments', hint: 'Target customers. Early adopters.' },
  { id: 'metrics', name: 'Key metrics', hint: 'The numbers that show it works.' },
  { id: 'channels', name: 'Channels', hint: 'How you reach customers.' },
  { id: 'cost', name: 'Cost structure', hint: 'Fixed and variable costs.' },
  { id: 'revenue', name: 'Revenue streams', hint: 'Revenue model, price, margin.' },
];
export type Board = Record<string, string>; // box id -> text, one bullet per line
export const bullets = (s: string) => (s || '').split(/\r?\n/).map((l) => l.replace(/^\s*[-*•]\s*/, '').trim()).filter(Boolean);
export const count = (b: Board, boxes: Box[]) => boxes.reduce((n, x) => n + bullets(b[x.id] || '').length, 0);
export const filled = (b: Board, boxes: Box[]) => boxes.filter((x) => bullets(b[x.id] || '').length).length;
export function summary(b: Board, boxes: Box[]) {
  const n = count(b, boxes), f = filled(b, boxes);
  if (!n) return `Empty. Type a point in any box (one per line).`;
  const empty = boxes.filter((x) => !bullets(b[x.id] || '').length).map((x) => x.name);
  return `${n} point${n === 1 ? '' : 's'} in ${f} of ${boxes.length} boxes.` + (empty.length ? ` Still empty: ${empty.join(', ')}.` : ' Every box has something.');
}
export function toText(b: Board, boxes: Box[], title: string) {
  return [title, '', ...boxes.flatMap((x) => [x.name.toUpperCase(), ...(bullets(b[x.id]).map((l) => '- ' + l)), ''])].join('\n').trim() + '\n';
}
