// Gradebook maths: weighted categories, drop-lowest, letter scale and CSV in and out. Plain TypeScript, no DOM.
export type Cat = { name: string; weight: number; drop: number };
export type Assign = { name: string; cat: number; max: number };
export type Student = { name: string; scores: (number | null)[] };
export type Book = { cats: Cat[]; assigns: Assign[]; students: Student[]; scale: string };
export type ScaleRow = { min: number; letter: string };
export const DEFAULT_SCALE = '90 A\n80 B\n70 C\n60 D\n0 F';

/** One line per grade: the lowest percentage that earns it, then the letter ("90 A"). Sorted high to low. */
export function parseScale(text: string): { rows: ScaleRow[]; error: string } {
  const rows: ScaleRow[] = [];
  for (const ln of text.split(/\r?\n/).map((x) => x.trim()).filter(Boolean)) {
    const m = /^(\d+(?:\.\d+)?)\s*%?\s*[:=,-]?\s*(\S.{0,5})$/.exec(ln);
    if (!m) return { rows: [], error: `Could not read "${ln}". Write the lowest percentage then the grade, like "90 A".` };
    rows.push({ min: +m[1], letter: m[2].trim() });
  }
  if (!rows.length) return { rows: [], error: 'Add at least one line, like "0 F".' };
  rows.sort((a, b) => b.min - a.min);
  if (rows[rows.length - 1].min > 0) return { rows, error: 'Add a line starting at 0 (for example "0 F") so every score gets a grade.' };
  return { rows, error: '' };
}
export const letterFor = (pct: number, rows: ScaleRow[]) => (isFinite(pct) ? (rows.find((r) => pct + 1e-9 >= r.min)?.letter ?? '-') : '-');

/** Percentage for one category: total points over total possible after dropping the lowest `drop` (by percentage). NaN when nothing is graded. */
export function catPercent(items: { score: number; max: number }[], drop: number): number {
  let l = items.filter((i) => i.max > 0);
  if (!l.length) return NaN;
  const n = Math.max(0, Math.min(Math.floor(drop) || 0, l.length - 1));
  if (n) l = [...l].sort((a, b) => a.score / a.max - b.score / b.max).slice(n);
  const got = l.reduce((s, i) => s + i.score, 0), tot = l.reduce((s, i) => s + i.max, 0);
  return (got / tot) * 100;
}

export type Result = { cats: number[]; overall: number; letter: string };
/** Overall = weighted mean of the category percentages. Categories with nothing graded yet are left out and the other weights are scaled up, so ungraded work does not count as zero. */
export function grade(b: Book, s: Student, rows: ScaleRow[]): Result {
  const cats = b.cats.map((c, ci) => catPercent(b.assigns.flatMap((a, ai) => (a.cat === ci && s.scores[ai] !== null && s.scores[ai] !== undefined ? [{ score: s.scores[ai] as number, max: a.max }] : [])), c.drop));
  let w = 0, sum = 0;
  cats.forEach((p, i) => { if (isFinite(p) && b.cats[i].weight > 0) { w += b.cats[i].weight; sum += p * b.cats[i].weight; } });
  const overall = w > 0 ? sum / w : NaN;
  return { cats, overall, letter: letterFor(overall, rows) };
}
export const weightTotal = (b: Book) => b.cats.reduce((s, c) => s + (c.weight > 0 ? c.weight : 0), 0);

export type Summary = { graded: number; mean: number; high: number; low: number; byLetter: [string, number][] };
export function summary(rs: Result[], rows: ScaleRow[]): Summary {
  const v = rs.filter((r) => isFinite(r.overall));
  const byLetter = rows.map((r) => [r.letter, v.filter((x) => x.letter === r.letter).length] as [string, number]);
  return { graded: v.length, mean: v.length ? v.reduce((s, r) => s + r.overall, 0) / v.length : NaN, high: v.length ? Math.max(...v.map((r) => r.overall)) : NaN, low: v.length ? Math.min(...v.map((r) => r.overall)) : NaN, byLetter };
}

const q = (s: string) => (/[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s);
const r1 = (x: number) => (isFinite(x) ? String(Math.round(x * 10) / 10) : '');
export function toCsv(b: Book): string {
  const rows = parseScale(b.scale).rows;
  const out: string[][] = [
    ['Student', ...b.assigns.map((a) => a.name), 'Overall %', 'Grade'],
    ['Category', ...b.assigns.map((a) => b.cats[a.cat]?.name ?? ''), '', ''],
    ['Max points', ...b.assigns.map((a) => String(a.max)), '', ''],
    ...b.students.map((s) => { const g = grade(b, s, rows); return [s.name, ...b.assigns.map((_, i) => (s.scores[i] === null || s.scores[i] === undefined ? '' : String(s.scores[i]))), r1(g.overall), g.letter === '-' ? '' : g.letter]; }),
  ];
  return out.map((r) => r.map(q).join(',')).join('\n');
}

export function csvRows(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cell = '', inq = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inq) { if (c === '"') { if (text[i + 1] === '"') { cell += '"'; i++; } else inq = false; } else cell += c; }
    else if (c === '"' && !cell) inq = true;
    else if (c === ',') { row.push(cell.trim()); cell = ''; }
    else if (c === '\n' || c === '\r') { if (c === '\r' && text[i + 1] === '\n') i++; row.push(cell.trim()); if (row.some(Boolean)) rows.push(row); row = []; cell = ''; }
    else cell += c;
  }
  row.push(cell.trim()); if (row.some(Boolean)) rows.push(row);
  return rows;
}

/** Read a CSV like the one toCsv writes. "Category" and "Max points" rows are optional (otherwise max 100 and the first category). Columns called Overall or Grade are ignored. New category names are added with weight 0. */
export function fromCsv(text: string, base: Book): { book?: Book; error: string; notes: string[] } {
  const rows = csvRows(text);
  if (rows.length < 2) return { error: 'The file needs a heading row and at least one student.', notes: [] };
  const head = rows[0];
  const cols: number[] = [];
  head.forEach((h, i) => { if (i > 0 && h && !/^(overall.*|grade|letter|total)$/i.test(h)) cols.push(i); });
  if (!cols.length) return { error: 'No assignment columns found. Put the student names in the first column and one assignment per column.', notes: [] };
  let next = 1; const notes: string[] = [];
  const cats = base.cats.map((c) => ({ ...c }));
  let catRow: string[] | null = null, maxRow: string[] | null = null;
  if (/^category$/i.test(rows[next]?.[0] ?? '')) catRow = rows[next++];
  if (/^max( points)?$/i.test(rows[next]?.[0] ?? '')) maxRow = rows[next++];
  const assigns: Assign[] = cols.map((ci) => {
    let cat = 0;
    const cn = catRow?.[ci]?.trim();
    if (cn) { cat = cats.findIndex((c) => c.name.toLowerCase() === cn.toLowerCase()); if (cat < 0) { cats.push({ name: cn, weight: 0, drop: 0 }); cat = cats.length - 1; notes.push(`Category "${cn}" was new, so its weight is 0. Set a weight to count it.`); } }
    const mx = parseFloat(maxRow?.[ci] ?? '');
    return { name: head[ci], cat, max: mx > 0 ? mx : 100 };
  });
  const students: Student[] = rows.slice(next).filter((r) => r[0]).map((r) => ({ name: r[0], scores: cols.map((ci) => { const v = parseFloat(r[ci] ?? ''); return isFinite(v) && r[ci] !== '' ? v : null; }) }));
  if (!students.length) return { error: 'No student rows found under the headings.', notes };
  return { book: { cats, assigns, students, scale: base.scale }, error: '', notes };
}

export const sampleBook = (): Book => ({
  cats: [{ name: 'Homework', weight: 20, drop: 1 }, { name: 'Quizzes', weight: 30, drop: 0 }, { name: 'Exams', weight: 50, drop: 0 }],
  assigns: [{ name: 'HW 1', cat: 0, max: 10 }, { name: 'HW 2', cat: 0, max: 10 }, { name: 'HW 3', cat: 0, max: 10 }, { name: 'Quiz 1', cat: 1, max: 20 }, { name: 'Midterm', cat: 2, max: 100 }],
  students: [
    { name: 'Ava Brooks', scores: [10, 9, 2, 18, 88] },
    { name: 'Ben Carter', scores: [8, 7, 9, 12, 71] },
    { name: 'Chen Li', scores: [10, 10, 10, 20, 95] },
    { name: 'Dina Patel', scores: [5, null, 6, 9, 48] },
  ],
  scale: DEFAULT_SCALE,
});
