// Table grid <-> Markdown, HTML and LaTeX text. Pure text, no DOM.
import { parseDelimited, detectDelimiter } from './csvsql';
export type Align = 'l' | 'c' | 'r' | 'n';
export type Grid = { cells: string[][]; aligns: Align[] };

const splitRow = (line: string): string[] => {
  let s = line.trim(); if (s.startsWith('|')) s = s.slice(1); if (s.endsWith('|') && !s.endsWith('\\|')) s = s.slice(0, -1);
  const out: string[] = []; let cur = '';
  for (let i = 0; i < s.length; i++) { if (s[i] === '\\' && s[i + 1] === '|') { cur += '|'; i++; } else if (s[i] === '|') { out.push(cur.trim()); cur = ''; } else cur += s[i]; }
  out.push(cur.trim()); return out;
};
export function isMarkdownTable(text: string): boolean {
  const L = text.trim().split(/\r?\n/); return L.length >= 2 && L[0].includes('|') && /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(L[1]) && L[1].includes('-');
}
export function parseTable(text: string): Grid | null {
  const t = text.replace(/\s+$/, '').replace(/^\s*\n/, '');
  if (!t.trim()) return null;
  let cells: string[][]; let aligns: Align[] = [];
  if (isMarkdownTable(t)) {
    const L = t.split(/\r?\n/).filter((l) => l.trim());
    const sep = splitRow(L[1]); aligns = sep.map((c) => (c.startsWith(':') && c.endsWith(':') ? 'c' : c.endsWith(':') ? 'r' : c.startsWith(':') ? 'l' : 'n'));
    cells = [splitRow(L[0]), ...L.slice(2).map(splitRow)];
  } else {
    cells = parseDelimited(t, detectDelimiter(t));
  }
  const w = Math.max(1, ...cells.map((r) => r.length));
  cells = cells.map((r) => { const x = r.slice(); while (x.length < w) x.push(''); return x; });
  while (aligns.length < w) aligns.push('n'); aligns = aligns.slice(0, w);
  return { cells, aligns };
}
const mdEsc = (s: string) => s.replace(/\|/g, '\\|').replace(/\r?\n/g, '<br>');
export function toMarkdown(g: Grid, header: boolean, pretty: boolean): string {
  const w = g.aligns.length; const rows = g.cells.map((r) => r.map(mdEsc));
  const head = header ? rows[0] : Array(w).fill('');
  const body = header ? rows.slice(1) : rows;
  const width = Array.from({ length: w }, (_, i) => Math.max(3, ...(pretty ? [head[i], ...body.map((r) => r[i])].map((x) => [...x].length) : [0])));
  const pad = (s: string, i: number) => { if (!pretty) return s; const n = width[i] - [...s].length; const a = g.aligns[i]; return a === 'r' ? ' '.repeat(n) + s : a === 'c' ? ' '.repeat(Math.floor(n / 2)) + s + ' '.repeat(n - Math.floor(n / 2)) : s + ' '.repeat(n); };
  const line = (r: string[]) => '| ' + r.map(pad).join(' | ') + ' |';
  const sep = '| ' + g.aligns.map((a, i) => { const d = pretty ? width[i] : 3; return a === 'c' ? ':' + '-'.repeat(d - 2) + ':' : a === 'r' ? '-'.repeat(d - 1) + ':' : a === 'l' ? ':' + '-'.repeat(d - 1) : '-'.repeat(d); }).join(' | ') + ' |';
  return [line(head), sep, ...body.map(line)].join('\n');
}
const hEsc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/\r?\n/g, '<br>');
export function toHtml(g: Grid, header: boolean): string {
  const st = (i: number) => (g.aligns[i] === 'l' ? ' style="text-align:left"' : g.aligns[i] === 'c' ? ' style="text-align:center"' : g.aligns[i] === 'r' ? ' style="text-align:right"' : '');
  const row = (r: string[], tag: string) => `    <tr>\n${r.map((c, i) => `      <${tag}${st(i)}>${hEsc(c)}</${tag}>`).join('\n')}\n    </tr>`;
  const L = ['<table>'];
  if (header) { L.push('  <thead>', row(g.cells[0], 'th'), '  </thead>'); }
  const body = header ? g.cells.slice(1) : g.cells;
  if (body.length) L.push('  <tbody>', ...body.map((r) => row(r, 'td')), '  </tbody>');
  L.push('</table>'); return L.join('\n');
}
// One pass, so the braces of \textbackslash{} are not escaped again. | < > print as other symbols in LaTeX's default font encoding, so they get text commands too.
const TEX: Record<string, string> = { '\\': '\\textbackslash{}', '~': '\\textasciitilde{}', '^': '\\textasciicircum{}', '|': '\\textbar{}', '<': '\\textless{}', '>': '\\textgreater{}' };
const tex = (s: string) => s.replace(/[\\#$%&_{}~^|<>]/g, (c) => TEX[c] ?? '\\' + c).replace(/\r?\n/g, ' ');
export function toLatex(g: Grid, header: boolean): string {
  const spec = g.aligns.map((a) => (a === 'c' ? 'c' : a === 'r' ? 'r' : 'l')).join(' ');
  const row = (r: string[]) => '  ' + r.map(tex).join(' & ') + ' \\\\';
  const L = ['\\begin{tabular}{' + spec + '}', '  \\hline'];
  if (header) { L.push(row(g.cells[0]), '  \\hline'); L.push(...g.cells.slice(1).map(row)); } else L.push(...g.cells.map(row));
  L.push('  \\hline', '\\end{tabular}'); return L.join('\n');
}
