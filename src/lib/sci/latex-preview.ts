// LaTeX preview: turns a practical subset of LaTeX (an article, a report or a short paper) into HTML, with numbered
// sections, equations, figures, tables and theorems, resolved \ref and \eqref, citations from a pasted .bib (or a
// thebibliography environment), footnotes, \newcommand macros, tables with booktabs rules and verbatim text.
// Maths is handed to a callback (temml in the page). Unsupported commands are reported with line numbers.
// Plain TypeScript, no DOM.
import { parseBib, toRef, apa, numbered, latexToText, type Entry, type Ref } from './bibtex.ts';

export type Warning = { line: number; msg: string };
export type Opts = {
  bib?: string;
  /** file name (any folder, with or without extension) -> URL or data URL */
  images?: Record<string, string>;
  cite?: 'auto' | 'numbered' | 'authoryear';
  /** Maths to HTML (MathML). May throw with a plain message. */
  math: (tex: string, display: boolean) => string;
  now?: Date;
};
export type Result = {
  html: string; markdown: string; warnings: Warning[]; title: string;
  labels: Record<string, { num: string; kind: string }>; cited: string[];
  stats: { words: number; sections: number; equations: number; figures: number; tables: number; citations: number; footnotes: number };
  citeStyle: 'numbered' | 'authoryear';
};

// ---------- syntax tree ----------
type Inline =
  | { k: 't'; s: string } | { k: 'sty'; st: string; c: Inline[] } | { k: 'm'; tex: string; disp: boolean; line: number }
  | { k: 'cite'; keys: string[]; mode: string; pre: string; post: string; line: number }
  | { k: 'ref'; key: string; mode: string; line: number } | { k: 'fn'; c: Inline[]; mark?: string }
  | { k: 'br' } | { k: 'and' } | { k: 'img'; file: string; opt: string; line: number } | { k: 'link'; url: string; c: Inline[] }
  | { k: 'code'; s: string } | { k: 'sp'; em: number } | { k: 'color'; color: string; c: Inline[] } | { k: 'pg' };
type Labelled = { labels: string[]; num?: string };
type Row = { cells: { c: Inline[]; span: number; align: string; border: string }[]; top: '' | 'thick' | 'thin'; bottom: '' | 'thick' | 'thin' };
type Block =
  | { k: 'p'; c: Inline[]; line: number }
  | ({ k: 'h'; level: number; star: boolean; c: Inline[]; line: number; app: boolean } & Labelled)
  | { k: 'list'; kind: 'ul' | 'ol' | 'dl'; items: ({ label: Inline[] | null; c: Block[] } & Labelled)[]; line: number }
  | { k: 'math'; env: string; rows: { tex: string; labels: string[]; nonum: boolean; tag?: string; num?: string }[]; numbered: boolean; line: number }
  | ({ k: 'float'; kind: 'figure' | 'table'; c: Block[]; cap: Inline[] | null; line: number } & Labelled)
  | { k: 'tab'; spec: string[]; rows: Row[]; line: number }
  | { k: 'box'; cls: string; c: Block[]; width?: string }
  | { k: 'verb'; text: string }
  | ({ k: 'thm'; env: string; title: Inline[] | null; c: Block[]; line: number } & Labelled)
  | { k: 'proof'; c: Block[]; title: Inline[] | null }
  | { k: 'bibl'; items: { key: string; label: string; c: Inline[] }[] }
  | { k: 'maketitle' } | { k: 'toc' } | { k: 'refs'; star?: boolean } | { k: 'pagebreak' }
  | { k: 'keywords'; c: Inline[] };
type Ctx = {
  warns: Warning[]; seen: Set<string>;
  last: Labelled | null;
  theorems: Map<string, { title: string; counter: string; within: string }>;
  meta: { title: Inline[] | null; author: Inline[] | null; date: Inline[] | null; dateSet: boolean; cls: string; opts: string[]; pkgs: Set<string>; authoryear: boolean };
  numberWithin: Record<string, string>;
  bibStyle: string;
  hasThebib: boolean;
};

const gcdN = (a: number, b: number): number => (b ? gcdN(b, a % b) : a);
void gcdN;
const warn = (c: Ctx, line: number, msg: string) => { const k = line + '|' + msg; if (c.seen.has(k)) return; c.seen.add(k); c.warns.push({ line, msg }); };

// ---------- preprocessing: comments, macros ----------
type Seg = { text: string; verb: boolean };
function segments(src: string): Seg[] {
  const re = /\\begin\{(verbatim\*?|lstlisting|minted|Verbatim)\}[\s\S]*?\\end\{\1\}|\\verb\*?([^a-zA-Z\s*])[^\n]*?\2/g;
  const out: Seg[] = []; let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(src))) { if (m.index > last) out.push({ text: src.slice(last, m.index), verb: false }); out.push({ text: m[0], verb: true }); last = m.index + m[0].length; }
  if (last < src.length) out.push({ text: src.slice(last), verb: false });
  return out;
}
function stripComments(t: string): string {
  return t.split('\n').map((l) => { let bs = 0; for (let i = 0; i < l.length; i++) { const c = l[i]; if (c === '\\') { bs++; continue; } if (c === '%' && bs % 2 === 0) return l.slice(0, i); bs = 0; } return l; }).join('\n');
}
function braceEnd(s: string, i: number): number { // s[i] === '{'; index after the matching }
  let d = 0;
  for (let j = i; j < s.length; j++) { const c = s[j]; if (c === '\\') { j++; continue; } if (c === '{') d++; else if (c === '}') { d--; if (d === 0) return j + 1; } }
  return -1;
}
type Macro = { n: number; opt: string | null; body: string };
const nl = (s: string) => (s.match(/\n/g) ?? []).length;
function collectMacros(text: string, macros: Map<string, Macro>, c: Ctx, lineAt: (p: number) => number): string {
  const re = /\\(newcommand|renewcommand|providecommand|DeclareMathOperator|def|let|newenvironment|renewenvironment)(\*?)/g;
  let out = '', last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    let j = m.index + m[0].length;
    const skipWs = () => { while (/\s/.test(text[j] ?? '')) j++; };
    const kind = m[1]; let ok = false;
    if (kind === 'newcommand' || kind === 'renewcommand' || kind === 'providecommand') {
      skipWs(); let name = '';
      if (text[j] === '{') { const e = braceEnd(text, j); const inner = text.slice(j + 1, e - 1).trim(); name = inner.startsWith('\\') ? inner.slice(1) : ''; j = e; } else if (text[j] === '\\') { const mm = /^\\([A-Za-z]+|.)/.exec(text.slice(j, j + 40)); if (mm) { name = mm[1]; j += mm[0].length; } }
      skipWs(); let n = 0, opt: string | null = null;
      if (text[j] === '[') { const e = text.indexOf(']', j); n = parseInt(text.slice(j + 1, e), 10) || 0; j = e + 1; skipWs(); if (text[j] === '[') { const e2 = text.indexOf(']', j); opt = text.slice(j + 1, e2); j = e2 + 1; skipWs(); } }
      if (name && text[j] === '{') { const e = braceEnd(text, j); if (e > 0) { if (kind !== 'providecommand' || !macros.has(name)) macros.set(name, { n, opt, body: text.slice(j + 1, e - 1) }); j = e; ok = true; } }
    } else if (kind === 'DeclareMathOperator') {
      skipWs(); let name = '';
      if (text[j] === '{') { const e = braceEnd(text, j); name = text.slice(j + 1, e - 1).trim().replace(/^\\/, ''); j = e; } else { const mm = /^\\([A-Za-z]+)/.exec(text.slice(j, j + 40)); if (mm) { name = mm[1]; j += mm[0].length; } }
      skipWs();
      if (name && text[j] === '{') { const e = braceEnd(text, j); macros.set(name, { n: 0, opt: null, body: `\\operatorname${m[2]}{${text.slice(j + 1, e - 1)}}` }); j = e; ok = true; }
    } else if (kind === 'def') {
      skipWs(); const mm = /^\\([A-Za-z]+)/.exec(text.slice(j, j + 40));
      if (mm) { j += mm[0].length; let n = 0; while (text[j] === '#') { n++; j += 2; } skipWs(); if (text[j] === '{') { const e = braceEnd(text, j); macros.set(mm[1], { n, opt: null, body: text.slice(j + 1, e - 1) }); j = e; ok = true; } }
    } else if (kind === 'newenvironment' || kind === 'renewenvironment') {
      skipWs(); const e1 = text[j] === '{' ? braceEnd(text, j) : -1; let e = e1;
      for (let q = 0; q < 2 && e > 0; q++) { let k = e; while (/\s/.test(text[k] ?? '')) k++; if (text[k] === '[') { k = text.indexOf(']', k) + 1; while (/\s/.test(text[k] ?? '')) k++; } if (text[k] === '{') e = braceEnd(text, k); else break; }
      if (e > 0) { warn(c, lineAt(m.index), `Custom environments (\\newenvironment) are not supported; ${text.slice(j + 1, e1 - 1)} is shown as plain text.`); j = e; ok = true; }
    } else if (kind === 'let') { /* \let is left alone */ }
    if (ok) { out += text.slice(last, m.index) + '\n'.repeat(nl(text.slice(m.index, j))); last = j; re.lastIndex = j; }
  }
  return out + text.slice(last);
}
function expandMacros(text: string, macros: Map<string, Macro>, c: Ctx): string {
  if (!macros.size) return text;
  let cur = text;
  for (let pass = 0; pass < 12; pass++) {
    let out = '', i = 0, changed = false;
    while (i < cur.length) {
      const ch = cur[i];
      if (ch !== '\\') { const nx = cur.indexOf('\\', i); const e = nx < 0 ? cur.length : nx; out += cur.slice(i, e); i = e; continue; }
      const mm = /^\\([A-Za-z]+)/.exec(cur.slice(i, i + 60));
      if (!mm) { out += cur.slice(i, i + 2); i += 2; continue; }
      const mac = macros.get(mm[1]);
      if (!mac) { out += mm[0]; i += mm[0].length; continue; }
      let j = i + mm[0].length; const args: string[] = [];
      const readArg = (): string | null => {
        let k = j; while (/\s/.test(cur[k] ?? '')) k++;
        if (cur[k] === '{') { const e = braceEnd(cur, k); if (e < 0) return null; const a = cur.slice(k + 1, e - 1); j = e; return a; }
        if (cur[k] === '\\') { const m2 = /^\\([A-Za-z]+|.)/.exec(cur.slice(k, k + 60)); if (!m2) return null; j = k + m2[0].length; return m2[0]; }
        if (k < cur.length) { j = k + 1; return cur[k]; }
        return null;
      };
      let nreq = mac.n;
      if (mac.opt !== null && mac.n > 0) { let k = j; while (/\s/.test(cur[k] ?? '')) k++; if (cur[k] === '[') { const e = cur.indexOf(']', k); args.push(cur.slice(k + 1, e)); j = e + 1; } else args.push(mac.opt); nreq = mac.n - 1; }
      let bad = false; for (let a = 0; a < nreq; a++) { const v = readArg(); if (v === null) { bad = true; break; } args.push(v); }
      if (bad) { out += mm[0]; i += mm[0].length; continue; }
      out += mac.body.replace(/#(\d)/g, (_m, d: string) => args[+d - 1] ?? '');
      i = j; changed = true;
      if (out.length > 3_000_000) { warn(c, 1, 'A macro expands without end (it may call itself); expansion was stopped.'); return out + cur.slice(i); }
    }
    cur = out;
    if (!changed) break;
    if (pass === 11) warn(c, 1, 'Macros nest more than 12 levels deep; the rest is left unexpanded.');
  }
  return cur;
}

// ---------- the parser ----------
const SECTIONS: Record<string, number> = { part: -1, chapter: 0, section: 1, subsection: 2, subsubsection: 3, paragraph: 4, subparagraph: 5 };
const STYLE_CMDS: Record<string, string> = { textbf: 'b', textit: 'i', emph: 'i', textsl: 'i', texttt: 'tt', textsc: 'sc', textsf: 'sf', textrm: 'rm', textnormal: 'rm', underline: 'u', mbox: 'nb', hbox: 'nb', textup: 'rm', textmd: 'rm', textsuperscript: 'sup', textsubscript: 'sub', uline: 'u', st: 's', sout: 's', textcircled: 'rm' };
const SWITCH_CMDS: Record<string, string> = { bfseries: 'b', itshape: 'i', slshape: 'i', scshape: 'sc', ttfamily: 'tt', sffamily: 'sf', rmfamily: 'rm', bf: 'b', it: 'i', em: 'i', tt: 'tt', sc: 'sc', sl: 'i', rm: 'rm', sf: 'sf', tiny: 'xs', scriptsize: 'xs', footnotesize: 'sm', small: 'sm', large: 'lg', Large: 'xl', LARGE: 'xl', huge: 'xl', Huge: 'xl', normalsize: 'rm', mdseries: 'rm', upshape: 'rm' };
const SILENT = new Set(['noindent', 'indent', 'centering', 'raggedright', 'raggedleft', 'sloppy', 'fussy', 'ignorespaces', 'relax', 'protect', 'leavevmode', 'hfill', 'vfill', 'smallskip', 'medskip', 'bigskip', 'pagestyle', 'thispagestyle', 'clearpage', 'cleardoublepage', 'linebreak', 'nolinebreak', 'nopagebreak', 'allowbreak', 'selectfont', 'strut', 'null', 'unskip', 'ensuremath_', 'hrulefill', 'dotfill', 'noalign', 'bigstrut', 'footnotemark', 'tableofcontents_', 'frenchspacing', 'nonumber_', 'newpage_', 'singlespacing', 'doublespacing', 'onehalfspacing', 'raggedbottom', 'flushbottom', 'baselineskip']);
const SILENT_ARG = new Set(['vspace', 'hspace', 'setlength', 'setcounter', 'addtocounter', 'pagenumbering', 'phantom', 'hphantom', 'vphantom', 'rule', 'addcontentsline', 'index', 'graphicspath', 'geometry', 'hypersetup', 'captionsetup', 'linespread', 'renewcommand_', 'bibliographystyle', 'newgeometry', 'fancyhf', 'lhead', 'rhead', 'chead', 'lfoot', 'rfoot', 'cfoot', 'setlist', 'definecolor', 'bibliographystyle_', 'DeclareGraphicsExtensions', 'pdfinfo', 'urlstyle', 'newline_', 'raisebox', 'vskip', 'hskip', 'kern', 'abovedisplayskip', 'belowdisplayskip']);
const SPECIAL_TEXT: Record<string, string> = { LaTeX: 'LaTeX', TeX: 'TeX', LaTeXe: 'LaTeX2ε', ldots: '…', dots: '…', textellipsis: '…', cdots: '⋯', S: '§', P: '¶', dag: '†', ddag: '‡', copyright: '©', pounds: '£', textbackslash: '\\', textasciitilde: '~', textasciicircum: '^', textless: '<', textgreater: '>', textbar: '|', textbullet: '•', textdegree: '°', textmu: 'µ', textpm: '±', texttimes: '×', textquoteleft: '‘', textquoteright: '’', textquotedblleft: '“', textquotedblright: '”', textregistered: '®', texttrademark: '™', textperthousand: '‰', ss: 'ß', aa: 'å', AA: 'Å', o: 'ø', O: 'Ø', ae: 'æ', AE: 'Æ', oe: 'œ', OE: 'Œ', l: 'ł', L: 'Ł', i: 'ı', j: 'ȷ', textendash: '–', textemdash: '—', euro: '€', textdollar: '$', textunderscore: '_', ldotp: '.', '\\ldots': '…', degree: '°', ensuremath_: '', quad: ' ', qquad: '  ', enspace: ' ', thinspace: ' ', nobreakspace: ' ' };
const BLOCK_CMDS = new Set([...Object.keys(SECTIONS), 'maketitle', 'tableofcontents', 'appendix', 'bibliography', 'printbibliography', 'newpage', 'pagebreak', 'caption', 'captionof', 'item', 'title', 'author', 'date', 'keywords', 'begin', 'end', 'par', 'bibitem', 'listoffigures', 'listoftables', 'twocolumn', 'onecolumn', 'abstract_']);
const THM_DEFAULTS: Record<string, [string, boolean]> = { theorem: ['Theorem', true], lemma: ['Lemma', true], proposition: ['Proposition', true], corollary: ['Corollary', true], conjecture: ['Conjecture', true], claim: ['Claim', true], definition: ['Definition', false], remark: ['Remark', false], example: ['Example', false], observation: ['Observation', true], assumption: ['Assumption', false], notation: ['Notation', false], problem: ['Problem', false], fact: ['Fact', true] };
const KNOWN_PKGS = new Set(['amsmath', 'amssymb', 'amsthm', 'amsfonts', 'mathtools', 'graphicx', 'booktabs', 'hyperref', 'natbib', 'geometry', 'inputenc', 'fontenc', 'babel', 'xcolor', 'color', 'url', 'cite', 'caption', 'subcaption', 'subfigure', 'float', 'array', 'tabularx', 'multirow', 'enumitem', 'lmodern', 'times', 'mathptmx', 'microtype', 'setspace', 'siunitx', 'bm', 'physics', 'braket', 'cleveref', 'authblk', 'fancyhdr', 'lipsum', 'upgreek', 'textcomp', 'epsfig', 'wrapfig', 'longtable', 'makecell', 'listings', 'algorithm', 'algorithmic', 'algpseudocode', 'tikz', 'pgfplots', 'biblatex', 'csquotes', 'etoolbox', 'xspace', 'soul', 'ulem', 'stmaryrd', 'dsfont', 'bbm', 'verbatim', 'appendix', 'titlesec', 'footmisc', 'balance', 'indentfirst', 'parskip', 'changepage', 'multicol', 'rotating', 'pdfpages', 'comment', 'tensor', 'cancel', 'cases', 'esint', 'nicefrac', 'units', 'subfig', 'placeins', 'afterpage', 'hyphenat', 'ragged2e']);

class Parser {
  s: string; i = 0; base: number; c: Ctx; starts: number[] = [];
  constructor(s: string, base: number, c: Ctx) { this.s = s; this.base = base; this.c = c; }
  lineOf(p: number): number { if (!this.starts.length) { this.starts = [0]; for (let k = 0; k < this.s.length; k++) if (this.s[k] === '\n') this.starts.push(k + 1); } let lo = 0, hi = this.starts.length - 1; while (lo < hi) { const mid = (lo + hi + 1) >> 1; if (this.starts[mid] <= p) lo = mid; else hi = mid - 1; } return this.base + lo; }
  w(msg: string, p = this.i) { warn(this.c, this.lineOf(p), msg); }
  sub(raw: string, at: number): Parser { return new Parser(raw, this.lineOf(at), this.c); }
  eof() { return this.i >= this.s.length; }
  skipWs() { while (/\s/.test(this.s[this.i] ?? '')) this.i++; }
  group(): { raw: string; at: number } | null {
    this.skipWs(); if (this.s[this.i] !== '{') return null;
    const e = braceEnd(this.s, this.i); if (e < 0) { this.w('A { is never closed.'); const at = this.i + 1; const raw = this.s.slice(at); this.i = this.s.length; return { raw, at }; }
    const at = this.i + 1, raw = this.s.slice(at, e - 1); this.i = e; return { raw, at };
  }
  opt(): string | null {
    let k = this.i; while (/[ \t]/.test(this.s[k] ?? '')) k++;
    if (this.s[k] !== '[') return null;
    let d = 0, j = k; for (; j < this.s.length; j++) { const ch = this.s[j]; if (ch === '\\') { j++; continue; } if (ch === '{') d++; else if (ch === '}') d--; else if (ch === ']' && d === 0) break; }
    const v = this.s.slice(k + 1, j); this.i = j + 1; return v;
  }
  /** \name at i (not consumed): [name, endIndex] */
  cmdAt(p = this.i): [string, number] | null {
    if (this.s[p] !== '\\') return null;
    const m = /^\\([A-Za-z]+\*?|[^A-Za-z])/.exec(this.s.slice(p, p + 80)); if (!m) return null;
    let name = m[1]; if (name.endsWith('*') && name.length > 1 && !(name.slice(0, -1) in SECTIONS) && !/^(equation|align|gather|multline|eqnarray|flalign|alignat|figure|table|tabular|displaymath|bibliography)\*$/.test(name) && !/^(vspace|hspace|newcommand|renewcommand|providecommand|DeclareMathOperator|setlength)\*$/.test(name)) { name = name.slice(0, -1); return [name, p + 1 + name.length]; }
    return [name, p + 1 + m[1].length];
  }
  inline(raw: string, at: number): Inline[] { return this.sub(raw, at).flow(false); }
  inlineGroup(): Inline[] { const g = this.group(); return g ? this.inline(g.raw, g.at) : []; }

  // ----- blocks -----
  blocks(): Block[] {
    const out: Block[] = [];
    let guard = 0;
    while (!this.eof() && guard++ < 200000) {
      const st = this.i; this.skipWs(); if (this.eof()) break;
      if (this.s.startsWith('$$', this.i)) { const e = this.s.indexOf('$$', this.i + 2); const line = this.lineOf(this.i); const body = e < 0 ? this.s.slice(this.i + 2) : this.s.slice(this.i + 2, e); if (e < 0) this.w('A $$ is never closed.'); this.i = e < 0 ? this.s.length : e + 2; out.push(this.mathBlock('$$', body, line)); continue; }
      const ca = this.cmdAt();
      if (ca) {
        const [name, end] = ca;
        if (name === '[') { const e = this.s.indexOf('\\]', end); const line = this.lineOf(this.i); const body = this.s.slice(end, e < 0 ? this.s.length : e); if (e < 0) this.w('A \\[ is never closed.'); this.i = e < 0 ? this.s.length : e + 2; out.push(this.mathBlock('\\[', body, line)); continue; }
        if (BLOCK_CMDS.has(name)) { const b = this.blockCmd(name, end); if (b === 'stop') return out; if (b) out.push(...b); continue; }
        if (SILENT.has(name) && !/^[A-Za-z]+$/.test(name) === false && !(this.peekNonSilent(end))) { this.i = end; continue; }
      }
      const line = this.lineOf(this.i);
      const c = this.flow(true);
      if (c.length && c.some((x) => !(x.k === 't' && !x.s.trim()))) out.push({ k: 'p', c, line });
      if (this.i === st) { this.i++; }
    }
    return out;
  }
  peekNonSilent(_end: number) { return false; }
  mathBlock(env: string, body: string, line: number): Block {
    let tag: string | undefined;
    const starred = env.endsWith('*') || env === '$$' || env === '\\[' || env === 'displaymath' || env === 'math';
    const base = env.replace('*', '');
    const rows: string[] = ['align', 'gather', 'eqnarray', 'flalign', 'alignat'].includes(base) ? splitRows(body) : [body];
    const outRows = rows.map((r) => {
      const labels: string[] = []; let nonum = false;
      let t = r.replace(/\\label\s*\{([^{}]*)\}/g, (_m, k: string) => { labels.push(k.trim()); return ''; });
      t = t.replace(/\\(nonumber|notag)\b/g, () => { nonum = true; return ''; });
      const tm = /\\tag\*?\s*\{([^{}]*)\}/.exec(t); if (tm) { tag = tm[1]; nonum = true; }
      return { tex: t.trim(), labels, nonum };
    });
    void tag;
    const blk: Block = { k: 'math', env: base, rows: outRows.filter((r, idx) => r.tex || idx === 0), numbered: !starred, line };
    if (outRows.some((r) => r.labels.length)) this.c.last = blk.rows[blk.rows.length - 1] as unknown as Labelled;
    return blk;
  }
  /** Returns the body of \begin{env}...\end{env} starting after \begin{env} (i at the end of \begin{env}), advancing past \end{env}. */
  envBody(env: string): { raw: string; at: number } {
    const at = this.i; let depth = 1, j = this.i;
    const re = new RegExp(`\\\\(begin|end)\\{${env.replace(/[*]/g, '\\*')}\\}`, 'g'); re.lastIndex = j; let m: RegExpExecArray | null;
    while ((m = re.exec(this.s))) { if (m[1] === 'begin') depth++; else { depth--; if (depth === 0) { this.i = m.index + m[0].length; return { raw: this.s.slice(at, m.index), at }; } } }
    this.w(`\\begin{${env}} has no matching \\end{${env}}.`, at - 1);
    this.i = this.s.length; return { raw: this.s.slice(at), at };
  }
  blockCmd(name: string, end: number): Block[] | 'stop' | null {
    const line = this.lineOf(this.i);
    this.i = end;
    if (name in SECTIONS) {
      const star = this.s[this.i] === '*'; if (star) this.i++;
      this.opt(); const t = this.inlineGroup();
      const h: Block = { k: 'h', level: SECTIONS[name], star, c: t, line, app: false, labels: [] };
      this.c.last = h; return [h];
    }
    switch (name) {
      case 'maketitle': return [{ k: 'maketitle' }];
      case 'tableofcontents': return [{ k: 'toc' }];
      case 'listoffigures': case 'listoftables': this.w(`\\${name} is not supported and is skipped.`, end - name.length - 1); return null;
      case 'appendix': return [{ k: 'h', level: -2, star: true, c: [], line, app: true, labels: [] }];
      case 'bibliography': { this.group(); return [{ k: 'refs' }]; }
      case 'printbibliography': this.opt(); return [{ k: 'refs' }];
      case 'bibliographystyle': { const g = this.group(); if (g) this.c.bibStyle = g.raw.trim(); return null; }
      case 'newpage': case 'pagebreak': this.opt(); return [{ k: 'pagebreak' }];
      case 'twocolumn': case 'onecolumn': return null;
      case 'par': return null;
      case 'caption': case 'captionof': {
        if (name === 'captionof') this.group(); this.opt(); const cap = this.inlineGroup();
        const f = this.floatStack[this.floatStack.length - 1];
        if (f) { f.cap = cap; this.c.last = f; return null; }
        this.w('\\caption outside a figure or table is shown as plain text.', end - 8); return [{ k: 'p', c: cap, line }];
      }
      case 'title': { this.opt(); this.c.meta.title = this.inlineGroup(); return null; }
      case 'author': { this.opt(); this.c.meta.author = this.inlineGroup(); return null; }
      case 'date': { this.c.meta.dateSet = true; const g = this.inlineGroup(); this.c.meta.date = g.length ? g : null; return null; }
      case 'keywords': return [{ k: 'keywords', c: this.inlineGroup() }];
      case 'item': this.w('\\item outside a list is ignored.', end - 5); return null;
      case 'bibitem': this.w('\\bibitem outside thebibliography is ignored.', end - 8); return null;
      case 'end': { const g = this.group(); if (g?.raw.trim() === 'document') return 'stop'; this.w(`\\end{${g?.raw ?? ''}} without a matching \\begin.`, end - 4); return null; }
      case 'begin': return this.environment(line);
      default: return null;
    }
  }
  floatStack: (Extract<Block, { k: 'float' }>)[] = [];
  environment(line: number): Block[] | 'stop' | null {
    const g = this.group(); if (!g) { this.w('\\begin needs an environment name.'); return null; }
    const env = g.raw.trim(), starred = env.endsWith('*'), base = starred ? env.slice(0, -1) : env;
    const bodyOf = () => this.envBody(env);
    const subBlocks = (raw: string, at: number): Block[] => { const p = this.sub(raw, at); p.floatStack = this.floatStack; return p.blocks(); };
    switch (base) {
      case 'document': { return 'stop'; }
      case 'abstract': { const b = bodyOf(); return [{ k: 'box', cls: 'abstract', c: subBlocks(b.raw, b.at) }]; }
      case 'itemize': case 'enumerate': case 'description': case 'compactitem': case 'compactenum': case 'inparaenum': case 'asparaitem': {
        this.opt(); const b = bodyOf(); return [this.list(base, b.raw, b.at, line)];
      }
      case 'equation': case 'align': case 'gather': case 'multline': case 'eqnarray': case 'flalign': case 'alignat': case 'displaymath': case 'math': case 'dmath': {
        if (base === 'alignat') { const m = /^\s*\{\d+\}/.exec(this.s.slice(this.i)); if (m) this.i += m[0].length; }
        const b = bodyOf(); return [this.mathBlock(env === 'dmath' ? 'equation' : env, b.raw, line)];
      }
      case 'figure': case 'table': case 'wrapfigure': case 'wraptable': case 'sidewaystable': case 'sidewaysfigure': {
        if (base.startsWith('wrap')) { this.opt(); this.group(); this.group(); } else this.opt();
        const kind = base.includes('table') ? 'table' : 'figure';
        const f: Extract<Block, { k: 'float' }> = { k: 'float', kind, c: [], cap: null, line, labels: [] };
        const b = bodyOf(); this.floatStack.push(f); const p = this.sub(b.raw, b.at); p.floatStack = this.floatStack; this.c.last = f; f.c = p.blocks(); this.floatStack.pop(); return [f];
      }
      case 'tabular': case 'tabularx': case 'array': case 'longtable': case 'tabulary': case 'supertabular': {
        if (base === 'tabularx' || base === 'tabulary') this.group(); this.opt();
        const spec = this.group(); const b = bodyOf(); return [this.tabular(spec?.raw ?? 'l', b.raw, b.at, line)];
      }
      case 'tabular*': return null;
      case 'ruledtabular': case 'subequations': case 'center': case 'flushleft': case 'flushright': case 'quote': case 'quotation': case 'verse': case 'small': case 'footnotesize': case 'minipage': case 'subfigure': case 'subtable': case 'adjustwidth': case 'spacing': case 'singlespace': case 'doublespace': case 'onehalfspace': case 'multicols': case 'sloppypar': case 'samepage': case 'raggedright': case 'raggedleft': case 'flushcenter': {
        let width: string | undefined;
        if (base === 'minipage' || base === 'subfigure' || base === 'subtable') { this.opt(); const w2 = this.group(); width = w2?.raw; if (base !== 'minipage') { /* subfigure[pos]{width} */ } }
        else if (base === 'multicols' || base === 'spacing' || base === 'adjustwidth') { this.group(); }
        const b = bodyOf(); const blocks = subBlocks(b.raw, b.at);
        const cls = base === 'center' || base === 'flushcenter' ? 'center' : base === 'flushright' || base === 'raggedleft' ? 'right' : base === 'flushleft' || base === 'raggedright' ? 'left' : base === 'quote' || base === 'quotation' || base === 'verse' ? 'quote' : base === 'minipage' || base === 'subfigure' || base === 'subtable' ? 'mini' : base === 'small' || base === 'footnotesize' ? 'small' : 'plain';
        return [{ k: 'box', cls, c: blocks, width }];
      }
      case 'verbatim': case 'Verbatim': case 'lstlisting': case 'minted': {
        if (base === 'minted') { this.opt(); this.group(); } else this.opt();
        const b = bodyOf(); return [{ k: 'verb', text: b.raw.replace(/^\n/, '').replace(/\n\s*$/, '') }];
      }
      case 'proof': { const t = this.opt(); const b = bodyOf(); return [{ k: 'proof', c: subBlocks(b.raw, b.at), title: t ? this.inline(t, this.i) : null }]; }
      case 'thebibliography': { this.group(); const b = bodyOf(); this.c.hasThebib = true; return [this.thebib(b.raw, b.at)]; }
      case 'frame': case 'columns': this.w('Beamer slides are not supported; the content is shown as plain blocks.', this.i); { const b = bodyOf(); return subBlocks(b.raw, b.at); }
      default: {
        const th = this.c.theorems.get(base) ?? (THM_DEFAULTS[base] ? undefined : undefined);
        if (th || THM_DEFAULTS[base]) {
          if (!th) this.w(`\\begin{${base}} is used without \\newtheorem{${base}}; it is numbered as a theorem-like block.`, this.i);
          const t = this.opt(); const b = bodyOf();
          const node: Block = { k: 'thm', env: base, title: t ? this.inline(t, b.at) : null, c: [], line, labels: [] };
          this.c.last = node; node.c = subBlocks(b.raw, b.at);
          if (!this.c.theorems.has(base)) this.c.theorems.set(base, { title: THM_DEFAULTS[base][0], counter: base, within: '' });
          this.c.last = node; return [node];
        }
        this.w(`Unsupported environment "${env}": its content is shown as plain text.`, this.i - env.length - 8);
        const b = bodyOf(); return subBlocks(b.raw, b.at);
      }
    }
  }
  list(base: string, raw: string, at: number, line: number): Block {
    const kind = base === 'description' ? 'dl' : /enum/.test(base) ? 'ol' : 'ul';
    const items: Extract<Block, { k: 'list' }>['items'] = [];
    // split at top-level \item
    const marks: { p: number; e: number }[] = []; let depth = 0;
    for (let j = 0; j < raw.length; j++) {
      if (raw[j] !== '\\') continue;
      const m = /^\\(begin|end|item)\b/.exec(raw.slice(j, j + 10));
      if (m) { if (m[1] === 'begin') depth++; else if (m[1] === 'end') depth--; else if (depth === 0) marks.push({ p: j, e: j + 5 }); j += m[0].length - 1; } else j++;
    }
    const lead = raw.slice(0, marks[0]?.p ?? raw.length).trim();
    if (lead) warn(this.c, this.lineOf(at), 'Text before the first \\item is ignored.');
    marks.forEach((mk, idx) => {
      let body = raw.slice(mk.e, marks[idx + 1]?.p ?? raw.length), bat = at + mk.e;
      let label: Inline[] | null = null;
      const lm = /^\s*\[/.exec(body);
      if (lm) { let d = 0, k = lm[0].length - 1; for (; k < body.length; k++) { if (body[k] === '{') d++; else if (body[k] === '}') d--; else if (body[k] === ']' && d === 0) break; } label = this.inline(body.slice(lm[0].length, k), bat + lm[0].length); body = body.slice(k + 1); bat += k + 1; }
      const p = this.sub(body, bat); p.floatStack = this.floatStack;
      const it: Extract<Block, { k: 'list' }>['items'][number] = { label, c: [], labels: [] };
      this.c.last = it; it.c = p.blocks(); items.push(it);
    });
    return { k: 'list', kind: kind as 'ul' | 'ol' | 'dl', items, line };
  }
  tabular(specRaw: string, raw: string, at: number, line: number): Block {
    const spec: string[] = []; // one entry per column: alignment letter plus borders "|l|"
    { let pending = ''; for (let j = 0; j < specRaw.length; j++) { const ch = specRaw[j]; if (ch === '|') pending += '|'; else if (/[lcrXSJ]/.test(ch)) { spec.push(pending + (ch === 'X' || ch === 'J' ? 'l' : ch === 'S' ? 'r' : ch)); pending = ''; } else if (/[pmb]/.test(ch)) { if (specRaw[j + 1] === '{') j = braceEnd(specRaw, j + 1) - 1; spec.push(pending + 'l'); pending = ''; } else if (ch === '@' || ch === '!' || ch === '>' || ch === '<') { if (specRaw[j + 1] === '{') j = braceEnd(specRaw, j + 1) - 1; } else if (ch === '*' ) { const m = /^\*\{(\d+)\}\{([^{}]*)\}/.exec(specRaw.slice(j)); if (m) { for (let q = 0; q < +m[1]; q++) for (const x of m[2]) if (/[lcr]/.test(x)) spec.push(x); j += m[0].length - 1; } } } if (pending && spec.length) spec[spec.length - 1] += '|'; }
    // split into rows at top-level \\ and cells at top-level &
    const rows: Row[] = []; let curCells: string[] = [], cur = '', depth = 0, pendingTop: '' | 'thick' | 'thin' = '', rowStart = 0;
    const rowAts: number[] = [];
    const pushRow = (endPos: number) => { curCells.push(cur); cur = ''; const cellsRaw = curCells; curCells = []; const joined = cellsRaw.join('').trim(); if (!joined && cellsRaw.length === 1) return; rowAts.push(rowStart); const cells: Row['cells'] = []; let col = 0;
      for (const cr of cellsRaw) {
        let t = cr, span = 1, align = (spec[col] ?? 'l').replace(/\|/g, '') || 'l', border = '';
        const mc = /^\s*\\multicolumn\s*\{(\d+)\}\s*\{([^{}]*)\}\s*\{([\s\S]*)\}\s*$/.exec(t);
        if (mc) { span = +mc[1]; const a = mc[2].replace(/[^lcr|]/g, ''); align = a.replace(/\|/g, '') || 'c'; border = (a.startsWith('|') ? 'l' : '') + (a.endsWith('|') ? 'r' : ''); t = mc[3]; }
        else { const mr = /^\s*\\multirow\s*\{[^{}]*\}\s*\{[^{}]*\}\s*\{([\s\S]*)\}\s*$/.exec(t); if (mr) { t = mr[1]; warn(this.c, this.lineOf(at + rowStart), '\\multirow is shown without merging the rows.'); } }
        const sp = spec[col] ?? ''; if (!mc) border = (sp.startsWith('|') ? 'l' : '') + (sp.endsWith('|') ? 'r' : '');
        cells.push({ c: this.inline(t.trim(), at + rowStart), span, align, border }); col += span;
      }
      rows.push({ cells, top: pendingTop, bottom: '' }); pendingTop = ''; void endPos; };
    const ruleRe = /^\\(hline|toprule|midrule|bottomrule|cline|cmidrule|specialrule)\b/;
    for (let j = 0; j < raw.length; j++) {
      const ch = raw[j];
      if (ch === '\\') {
        const rm = ruleRe.exec(raw.slice(j, j + 14));
        if (rm && depth === 0 && !cur.trim()) { // a rule between rows
          let k = j + rm[0].length; if (rm[1] === 'cmidrule' || rm[1] === 'cline') { if (raw[k] === '(') k = raw.indexOf(')', k) + 1; if (raw[k] === '{') k = braceEnd(raw, k); } else if (rm[1] === 'specialrule') { for (let q = 0; q < 3; q++) if (raw[k] === '{') k = braceEnd(raw, k); } else { if (raw[k] === '[') k = raw.indexOf(']', k) + 1; }
          const thick = rm[1] === 'toprule' || rm[1] === 'bottomrule' || rm[1] === 'specialrule' ? 'thick' : 'thin';
          if (rm[1] !== 'cline' && rm[1] !== 'cmidrule') { if (rows.length) { if (rows[rows.length - 1].bottom !== 'thick') rows[rows.length - 1].bottom = thick; } else pendingTop = thick; }
          j = k - 1; rowStart = k; continue;
        }
        if (raw[j + 1] === '\\' && depth === 0) { pushRow(j); j++; if (raw[j + 1] === '[') j = raw.indexOf(']', j) ; rowStart = j + 1; continue; }
        cur += ch + (raw[j + 1] ?? ''); j++; continue;
      }
      if (ch === '{') depth++; else if (ch === '}') depth--;
      if (ch === '&' && depth === 0) { curCells.push(cur); cur = ''; continue; }
      cur += ch;
    }
    if (cur.trim() || curCells.length) pushRow(raw.length);
    return { k: 'tab', spec, rows, line };
  }
  thebib(raw: string, at: number): Block {
    const items: Extract<Block, { k: 'bibl' }>['items'] = [];
    const re = /\\bibitem\s*(\[[^\]]*\])?\s*\{([^{}]*)\}/g; const ms: { m: RegExpExecArray }[] = []; let m: RegExpExecArray | null;
    while ((m = re.exec(raw))) ms.push({ m });
    ms.forEach(({ m: mm }, idx) => { const st = mm.index + mm[0].length, en = ms[idx + 1]?.m.index ?? raw.length; items.push({ key: mm[2].trim(), label: mm[1] ? mm[1].slice(1, -1) : '', c: this.inline(raw.slice(st, en).trim(), at + st) }); });
    return { k: 'bibl', items };
  }

  // ----- inline flow -----
  isBlockStart(p: number): boolean {
    if (this.s.startsWith('$$', p)) return true;
    const ca = this.cmdAt(p); if (!ca) return false;
    const [name] = ca;
    if (name === '[') return true;
    if (name === 'begin') { const m = /^\{([^{}]*)\}/.exec(this.s.slice(ca[1], ca[1] + 60)); return !(m && m[1] === 'math'); }
    if (name === 'end') return true;
    return BLOCK_CMDS.has(name) && name !== 'footnotemark';
  }
  flow(stopAtBlock: boolean): Inline[] {
    const out: Inline[] = []; let buf = '';
    const flush = () => { if (buf) { out.push({ k: 't', s: buf }); buf = ''; } };
    const s = this.s;
    while (this.i < s.length) {
      const ch = s[this.i];
      if (ch === '\n') { if (stopAtBlock && /^\n[ \t]*\n/.test(s.slice(this.i, this.i + 400))) { this.i++; break; } buf += ' '; this.i++; continue; }
      if (ch === '\\') {
        if (stopAtBlock && this.isBlockStart(this.i)) break;
        const ca = this.cmdAt(); if (!ca) { this.i++; continue; }
        const [name, end] = ca, line = this.lineOf(this.i), at = this.i;
        this.i = end;
        // symbols and escapes
        if (name === '\\') { flush(); if (s[this.i] === '*') this.i++; this.opt(); out.push({ k: 'br' }); continue; }
        if ('%&$#_{}'.includes(name)) { buf += name; continue; }
        if (name === ' ' || name === ',' || name === ';' || name === ':' || name === '!' || name === '>' || name === '<') { if (name !== '!') buf += name === ',' || name === '!' ? ' ' : ' '; continue; }
        if (name === '-' || name === '/' || name === '@' || name === '|' || name === '=' && false) continue;
        if (name === '(') { const e = s.indexOf('\\)', this.i); flush(); out.push({ k: 'm', tex: s.slice(this.i, e < 0 ? s.length : e), disp: false, line }); if (e < 0) this.w('A \\( is never closed.', at); this.i = e < 0 ? s.length : e + 2; continue; }
        if (name === '[') { const e = s.indexOf('\\]', this.i); flush(); out.push({ k: 'm', tex: s.slice(this.i, e < 0 ? s.length : e), disp: true, line }); this.i = e < 0 ? s.length : e + 2; continue; }
        if ("'`^\"~=.".includes(name) || /^[cvurHkdb]$/.test(name)) {
          // accents: take the next letter or {letter}
          const m = /^\s*(?:\{\s*(\\[ij]|[A-Za-z])\s*\}|(\\[ij](?![A-Za-z])|[A-Za-z]))/.exec(s.slice(this.i, this.i + 20));
          if (m) { const snippet = `\\${name}{${m[1] ?? m[2]}}`; buf += latexToText(snippet); this.i += m[0].length; continue; }
          if (/^[cvurHkdb]$/.test(name)) { this.i = end; flush(); this.i = end; const sn = name; out.push({ k: 'sty', st: 'cmd', c: [{ k: 't', s: `\\${sn}` }] }); this.w(`Unsupported command \\${sn}.`, at); continue; }
          buf += name === '~' ? '~' : name; continue;
        }
        if (name in SPECIAL_TEXT) { buf += SPECIAL_TEXT[name]; if (/^[A-Za-z]+$/.test(name) && s[this.i] === '{' && s[this.i + 1] === '}') this.i += 2; continue; }
        if (name === 'today') { flush(); out.push({ k: 'pg' }); continue; }
        if (name in STYLE_CMDS) {
          flush(); this.opt(); const g = this.group();
          if (!g) { this.w(`\\${name} needs {text} after it.`, at); continue; }
          out.push({ k: 'sty', st: STYLE_CMDS[name], c: this.inline(g.raw, g.at) }); continue;
        }
        if (name in SWITCH_CMDS) { flush(); const rest = this.sub(s.slice(this.i), this.i); const inner = rest.flow(false); this.i = s.length; out.push({ k: 'sty', st: SWITCH_CMDS[name], c: inner }); continue; }
        if (SILENT.has(name)) continue;
        if (SILENT_ARG.has(name)) { this.opt(); if (s[this.i] === '*') this.i++; this.group(); continue; }
        switch (name) {
          case 'par': flush(); if (stopAtBlock) return out; continue;
          case 'newline': case 'linebreak_': flush(); out.push({ k: 'br' }); continue;
          case 'and': flush(); out.push({ k: 'and' }); continue;
          case 'footnote': case 'thanks': { flush(); const o = this.opt(); void o; const g = this.group(); if (!g) continue; out.push({ k: 'fn', c: this.inline(g.raw, g.at), mark: name === 'thanks' ? '*' : undefined }); continue; }
          case 'footnotetext': this.opt(); this.group(); this.w('\\footnotetext is ignored.', at); continue;
          case 'cite': case 'citep': case 'citet': case 'citealp': case 'citealt': case 'citeauthor': case 'citeyear': case 'citeyearpar': case 'Citep': case 'Citet': case 'parencite': case 'textcite': case 'autocite': case 'nocite': case 'citenum': case 'Cite': case 'footcite': {
            flush(); let a = this.opt(), b2: string | null = null; if (a !== null) { const b3 = this.opt(); if (b3 !== null) { b2 = b3; } else { b2 = a; a = ''; } }
            const g = this.group(); if (!g) { this.w(`\\${name} needs {key}.`, at); continue; }
            out.push({ k: 'cite', keys: g.raw.split(',').map((x) => x.trim()).filter(Boolean), mode: name.toLowerCase().replace(/^(parencite|autocite|footcite)$/, 'citep').replace(/^textcite$/, 'citet').replace(/^cite$/, 'cite'), pre: a ?? '', post: b2 ?? '', line }); continue;
          }
          case 'ref': case 'eqref': case 'pageref': case 'autoref': case 'cref': case 'Cref': case 'nameref': case 'vref': { flush(); const g = this.group(); if (!g) continue; out.push({ k: 'ref', key: g.raw.trim(), mode: name, line }); continue; }
          case 'label': { const g = this.group(); if (g && this.c.last) this.c.last.labels.push(g.raw.trim()); else if (g) this.w(`\\label{${g.raw.trim()}} is not inside anything numbered.`, at); continue; }
          case 'url': { flush(); const g = this.group(); if (g) out.push({ k: 'link', url: g.raw.replace(/\\/g, ''), c: [{ k: 'sty', st: 'tt', c: [{ k: 't', s: g.raw.replace(/\\/g, '') }] }] }); continue; }
          case 'href': { flush(); const u = this.group(), t = this.group(); if (u && t) out.push({ k: 'link', url: u.raw.replace(/\\/g, ''), c: this.inline(t.raw, t.at) }); continue; }
          case 'includegraphics': { flush(); const o = this.opt(); const g = this.group(); if (g) out.push({ k: 'img', file: g.raw.trim(), opt: o ?? '', line }); continue; }
          case 'textcolor': case 'colorbox': { flush(); const o = this.opt(); const c1 = this.group(), t = this.group(); if (c1 && t) out.push({ k: 'color', color: o === 'HTML' ? '#' + c1.raw : c1.raw.trim(), c: this.inline(t.raw, t.at) }); continue; }
          case 'color': { this.opt(); this.group(); continue; }
          case 'ensuremath': { flush(); const g = this.group(); if (g) out.push({ k: 'm', tex: g.raw, disp: false, line }); continue; }
          case 'verb': { flush(); const m = /^(\*?)(.)([^]*?)\2/.exec(s.slice(this.i, this.i + 2000)); if (m) { out.push({ k: 'code', s: m[3] }); this.i += m[0].length; } continue; }
          case 'begin': { // \begin{math} ... \end{math} inline
            const g = this.group(); if (g && g.raw === 'math') { const b = this.envBody('math'); flush(); out.push({ k: 'm', tex: b.raw, disp: false, line }); continue; }
            this.w(`\\begin{${g?.raw ?? ''}} cannot be used inside text here.`, at); continue;
          }
          case 'hphantom': case 'vphantom': continue;
          case 'item': this.w('\\item outside a list is ignored.', at); continue;
          case 'newtheorem': case 'theoremstyle': case 'numberwithin': case 'usepackage': case 'documentclass': case 'RequirePackage': case 'documentstyle': {
            this.preambleCmd(name, at); continue;
          }
          case 'multicolumn': { flush(); this.group(); this.group(); const t = this.group(); if (t) out.push(...this.inline(t.raw, t.at)); continue; }
          case 'fbox': case 'framebox': case 'makebox': case 'parbox': case 'colorbox_': { this.opt(); if (name === 'parbox') this.group(); const g = this.group(); if (g) out.push(...this.inline(g.raw, g.at)); continue; }
          case 'hline': case 'toprule': case 'midrule': case 'bottomrule': case 'cline': case 'cmidrule': continue;
          case 'qed': case 'qedhere': buf += '∎'; continue;
          default: {
            // unknown command: warn once per name and line, keep a brace argument's text
            flush(); this.w(`Unsupported command \\${name} was skipped.`, at);
            this.opt(); const g = this.group(); if (g) out.push(...this.inline(g.raw, g.at));
            continue;
          }
        }
      }
      if (ch === '$') {
        if (s[this.i + 1] === '$') { if (stopAtBlock) break; const e = s.indexOf('$$', this.i + 2); flush(); const line = this.lineOf(this.i); out.push({ k: 'm', tex: s.slice(this.i + 2, e < 0 ? s.length : e), disp: true, line }); this.i = e < 0 ? s.length : e + 2; continue; }
        let j = this.i + 1; for (; j < s.length; j++) { if (s[j] === '\\') { j++; continue; } if (s[j] === '$') break; }
        flush(); const line = this.lineOf(this.i);
        if (j >= s.length) { this.w('A $ is never closed (the maths is not finished).', this.i); out.push({ k: 'm', tex: s.slice(this.i + 1), disp: false, line }); this.i = s.length; continue; }
        out.push({ k: 'm', tex: s.slice(this.i + 1, j), disp: false, line }); this.i = j + 1; continue;
      }
      if (ch === '{') { flush(); const g = this.group(); if (g) out.push(...this.inline(g.raw, g.at)); continue; }
      if (ch === '}') { this.w('A stray } was ignored.', this.i); this.i++; continue; }
      if (ch === '~') { buf += ' '; this.i++; continue; }
      if (ch === '-' && s[this.i + 1] === '-') { if (s[this.i + 2] === '-') { buf += '—'; this.i += 3; } else { buf += '–'; this.i += 2; } continue; }
      if (ch === '`') { if (s[this.i + 1] === '`') { buf += '“'; this.i += 2; } else { buf += '‘'; this.i++; } continue; }
      if (ch === "'") { if (s[this.i + 1] === "'") { buf += '”'; this.i += 2; } else { buf += '’'; this.i++; } continue; }
      if (ch === '"' && false) { this.i++; continue; }
      buf += ch; this.i++;
    }
    flush();
    return out;
  }

  // ----- preamble -----
  preambleCmd(name: string, at: number) {
    const m = this.c.meta;
    switch (name) {
      case 'documentclass': case 'documentstyle': { const o = this.opt(); const g = this.group(); if (g) m.cls = g.raw.trim(); if (o) m.opts = o.split(',').map((x) => x.trim()); if (['beamer', 'slides'].includes(m.cls)) this.w('Slides are not supported; the document is shown as an article.', at); break; }
      case 'usepackage': case 'RequirePackage': { const o = this.opt(); const g = this.group(); if (!g) break; for (const p of g.raw.split(',').map((x) => x.trim()).filter(Boolean)) { m.pkgs.add(p); if (p === 'natbib' && o && /authoryear|round|colon/.test(o)) m.authoryear = true; if (p === 'biblatex' && o && /authoryear|apa|chicago/.test(o)) m.authoryear = true; if (!KNOWN_PKGS.has(p)) this.w(`Package "${p}" is not known to this preview; its commands may be skipped.`, at); } break; }
      case 'theoremstyle': this.group(); break;
      case 'numberwithin': { const a = this.group(), b = this.group(); if (a && b) this.c.numberWithin[a.raw.trim()] = b.raw.trim(); break; }
      case 'newtheorem': {
        const star = this.s[this.i] === '*'; if (star) this.i++;
        const a = this.group(); let shared = this.opt(); const t = this.group(); const within = this.opt();
        if (a && t) this.c.theorems.set(a.raw.trim(), { title: latexToText(t.raw), counter: star ? '' : shared ?? a.raw.trim(), within: within ?? '' });
        void shared; shared = null; break;
      }
    }
  }
}
function splitRows(b: string): string[] {
  const rows: string[] = []; let depth = 0, cur = '';
  for (let j = 0; j < b.length; j++) {
    const ch = b[j];
    if (ch === '\\') { if (b[j + 1] === '\\' && depth === 0) { rows.push(cur); cur = ''; j++; if (b[j + 1] === '[') { const e = b.indexOf(']', j); if (e > 0) j = e; } continue; } const m = /^\\(begin|end)\b/.exec(b.slice(j, j + 8)); if (m) depth += m[1] === 'begin' ? 1 : -1; cur += ch + (b[j + 1] ?? ''); j++; continue; }
    if (ch === '{') depth++; else if (ch === '}') depth--;
    cur += ch;
  }
  rows.push(cur); return rows;
}

// ---------- rendering ----------
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', n: 'ⁿ', i: 'ⁱ' };
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', i: 'ᵢ', n: 'ₙ', x: 'ₓ' };
const GREEK: Record<string, string> = { alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', varepsilon: 'ε', zeta: 'ζ', eta: 'η', theta: 'θ', vartheta: 'ϑ', iota: 'ι', kappa: 'κ', lambda: 'λ', mu: 'μ', nu: 'ν', xi: 'ξ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', upsilon: 'υ', phi: 'φ', varphi: 'φ', chi: 'χ', psi: 'ψ', omega: 'ω', Gamma: 'Γ', Delta: 'Δ', Theta: 'Θ', Lambda: 'Λ', Xi: 'Ξ', Pi: 'Π', Sigma: 'Σ', Phi: 'Φ', Psi: 'Ψ', Omega: 'Ω', times: '×', cdot: '·', pm: '±', mp: '∓', leq: '≤', le: '≤', geq: '≥', ge: '≥', neq: '≠', ne: '≠', approx: '≈', sim: '∼', infty: '∞', partial: '∂', nabla: '∇', sum: 'Σ', prod: 'Π', int: '∫', to: '→', rightarrow: '→', leftarrow: '←', Rightarrow: '⇒', Leftrightarrow: '⇔', in: '∈', subset: '⊂', cup: '∪', cap: '∩', forall: '∀', exists: '∃', ldots: '…', cdots: '⋯', circ: '∘', degree: '°', hbar: 'ħ', ell: 'ℓ', propto: '∝', equiv: '≡', langle: '⟨', rangle: '⟩', mathbb_R: 'ℝ' };
export function texToPlain(tex: string): string {
  let t = tex.replace(/\\(mathbb|mathcal|mathbf|mathrm|mathit|text|operatorname|boldsymbol|bm|mathfrak|mathsf|mathtt)\s*\{([^{}]*)\}/g, (_m, f: string, x: string) => (f === 'mathbb' && /^[RCNZQ]$/.test(x) ? ({ R: 'ℝ', C: 'ℂ', N: 'ℕ', Z: 'ℤ', Q: 'ℚ' } as Record<string, string>)[x] : x));
  for (let n = 0; n < 4; n++) t = t.replace(/\\[dt]?frac\s*\{([^{}]*)\}\s*\{([^{}]*)\}/g, (_m, a: string, b: string) => `(${a})/(${b})`).replace(/\\sqrt\s*\{([^{}]*)\}/g, '√($1)');
  t = t.replace(/\\([A-Za-z]+)/g, (m, n: string) => GREEK[n] ?? (/^(left|right|big|Big|bigg|Bigg|quad|qquad|displaystyle|limits|nolimits)$/.test(n) ? '' : n === 'sin' || n === 'cos' || n === 'tan' || n === 'log' || n === 'ln' || n === 'exp' || n === 'min' || n === 'max' || n === 'lim' ? n : m.slice(1)));
  t = t.replace(/\^\{([^{}]*)\}|\^(\w)/g, (_m, a?: string, b?: string) => { const x = a ?? b ?? ''; return [...x].every((c) => c in SUP) ? [...x].map((c) => SUP[c]).join('') : `^(${x})`; });
  t = t.replace(/_\{([^{}]*)\}|_(\w)/g, (_m, a?: string, b?: string) => { const x = a ?? b ?? ''; return [...x].every((c) => c in SUB) ? [...x].map((c) => SUB[c]).join('') : `_${x}`; });
  return t.replace(/\\[,;:! ]/g, ' ').replace(/\\\\/g, '; ').replace(/&/g, ' ').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
}
const mdEsc = (s: string) => s.replace(/([\\`*_{}\[\]#|<>])/g, '\\$1');
type HM = { h: string; m: string };

class Renderer {
  c: Ctx; o: Opts; pass: 1 | 2;
  labels: Map<string, { num: string; kind: string; title?: string }>; newLabels = new Map<string, { num: string; kind: string; title?: string }>();
  citeNum: Map<string, number>; bib: Map<string, Entry> = new Map(); bibRefs = new Map<string, Ref>(); thebib = new Map<string, { n: number; label: string }>();
  citeOrder: string[] = []; nocitedAll = false;
  sec = [0, 0, 0, 0, 0, 0]; inApp = false; hasChapter = false;
  eq = 0; fig = 0; tab = 0; fnN = 0; thm = new Map<string, number>(); bibitemN = 0;
  words = 0; counts = { sections: 0, equations: 0, figures: 0, tables: 0, citations: 0, footnotes: 0 };
  pendingFns: HM[] = []; toc: { level: number; num: string; id: string; h: string; m: string }[] = []; prevToc: Renderer['toc'] = [];
  authoryear: boolean; depth = 0; usedImgs = new Set<string>(); refsDone = false; secId = 0;
  listDepth = 0; itemCounters: number[] = []; floatNum: string | null = null; floatKind = '';
  title = '';
  constructor(c: Ctx, o: Opts, pass: 1 | 2, labels: Renderer['labels'], citeNum: Map<string, number>, authoryear: boolean, prevToc: Renderer['toc']) { this.c = c; this.o = o; this.pass = pass; this.labels = labels; this.citeNum = citeNum; this.authoryear = authoryear; this.prevToc = prevToc; this.hasChapter = /^(book|report)$/.test(c.meta.cls); }

  warn(line: number, msg: string) { if (this.pass === 2) warn(this.c, line, msg); }
  math(tex: string, disp: boolean, line: number): string {
    if (this.pass === 1) return '';
    try { return this.o.math(tex, disp); } catch (e) { this.warn(line, `Maths problem: ${(e as Error).message.split('\n')[0].replace(/^LaTeX-incompatible input and strict mode is set to .*$/, 'unsupported maths')}`); return `<code class="lpv-err">${esc(tex)}</code>`; }
  }
  // numbering helpers
  secNumber(level: number): string {
    const base = this.hasChapter ? 0 : 1; const parts: string[] = [];
    for (let l = base; l <= level; l++) { const n = this.sec[l]; parts.push(this.inApp && l === base ? String.fromCharCode(64 + n) : String(n)); }
    return parts.join('.');
  }
  counterPrefix(counter: 'equation' | 'figure' | 'table' | string): string {
    const within = this.c.numberWithin[counter] ?? (this.hasChapter && ['equation', 'figure', 'table'].includes(counter) ? 'chapter' : '');
    if (within === 'section' && this.sec[1] > 0) return this.secNumber(1) + '.';
    if (within === 'chapter' && this.sec[0] > 0) return (this.inApp ? String.fromCharCode(64 + this.sec[0]) : String(this.sec[0])) + '.';
    return '';
  }
  resetWithin(level: number) { // a new section resets counters numbered within it
    const secName = level === 0 ? 'chapter' : level === 1 ? 'section' : '';
    if (!secName) return;
    const within = (cn: string) => (this.c.numberWithin[cn] ?? (this.hasChapter && ['equation', 'figure', 'table'].includes(cn) ? 'chapter' : ''));
    if (within('equation') === secName) this.eq = 0; if (within('figure') === secName) this.fig = 0; if (within('table') === secName) this.tab = 0;
    for (const [k, t] of this.c.theorems) if (t.within === secName) this.thm.set(t.counter, 0), void k;
  }
  reg(l: Labelled & { labels: string[] }, num: string, kind: string, title?: string) { for (const k of l.labels) this.newLabels.set(k, { num, kind, title }); }

  // ----- inline -----
  inl(list: Inline[]): HM {
    let h = '', m = '';
    for (const n of list) { const r = this.in1(n); h += r.h; m += r.m; }
    return { h, m };
  }
  plainText(list: Inline[]): string {
    return list.map((n) => (n.k === 't' ? n.s : n.k === 'sty' || n.k === 'link' || n.k === 'color' ? this.plainText(n.c) : n.k === 'm' ? texToPlain(n.tex) : n.k === 'br' ? ' ' : '')).join('');
  }
  in1(n: Inline): HM {
    switch (n.k) {
      case 't': { this.words += (n.s.match(/\S+/g) ?? []).length; return { h: esc(n.s), m: mdEsc(n.s) }; }
      case 'sty': {
        const r = this.inl(n.c);
        const tag: Record<string, [string, string, string]> = { b: ['<b>', '</b>', '**'], i: ['<i>', '</i>', '*'], tt: ['<code class="lpv-tt">', '</code>', '`'], sc: ['<span class="lpv-sc">', '</span>', ''], sf: ['<span class="lpv-sf">', '</span>', ''], rm: ['', '', ''], u: ['<u>', '</u>', ''], nb: ['<span class="lpv-nb">', '</span>', ''], sup: ['<sup>', '</sup>', ''], sub: ['<sub>', '</sub>', ''], s: ['<s>', '</s>', '~~'], xs: ['<span class="lpv-xs">', '</span>', ''], sm: ['<span class="lpv-sm">', '</span>', ''], lg: ['<span class="lpv-lg">', '</span>', ''], xl: ['<span class="lpv-xl">', '</span>', ''], cmd: ['<code class="lpv-err">', '</code>', ''] };
        const t = tag[n.st] ?? ['', '', ''];
        const m = r.m.trim() && t[2] ? (n.st === 'tt' ? '`' + r.m.replace(/\\(.)/g, '$1') + '`' : t[2] + r.m + t[2]) : r.m;
        return { h: t[0] + r.h + t[1], m };
      }
      case 'm': { const h = this.math(n.tex, n.disp, n.line); return { h: n.disp ? `<div class="lpv-dm">${h}</div>` : h, m: texToPlain(n.tex) }; }
      case 'br': return { h: '<br>', m: '  \n' };
      case 'and': return { h: '<span class="lpv-and"></span>', m: ' · ' };
      case 'pg': { const d = this.o.now ?? new Date(); const t = d.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' }); return { h: esc(t), m: t }; }
      case 'code': return { h: `<code class="lpv-tt">${esc(n.s)}</code>`, m: '`' + n.s + '`' };
      case 'sp': return { h: '&nbsp;', m: ' ' };
      case 'color': { const r = this.inl(n.c); const col = /^#?[0-9A-Fa-f]{6}$/.test(n.color) || /^[a-z]+$/.test(n.color) ? (n.color.startsWith('#') || /^[0-9A-Fa-f]{6}$/.test(n.color) && !/^[a-z]+$/.test(n.color) ? '#' + n.color.replace('#', '') : n.color) : 'inherit'; return { h: `<span style="color:${esc(col)}">${r.h}</span>`, m: r.m }; }
      case 'link': { const r = this.inl(n.c); const ok = /^(https?:|mailto:)/i.test(n.url); return { h: ok ? `<a href="${esc(n.url)}" target="_blank" rel="noopener">${r.h}</a>` : r.h, m: ok ? `[${r.m}](${n.url})` : r.m }; }
      case 'fn': {
        if (!n.mark) this.counts.footnotes++;
        const sym = n.mark ? '*' : String(++this.fnN); const r = this.inl(n.c);
        if (n.mark) { return { h: `<sup class="lpv-fnref">${sym}</sup>`, m: '' }; }
        this.pendingFns.push({ h: `<div class="lpv-fn"><sup>${sym}</sup> ${r.h}</div>`, m: `[${sym}] ${r.m}` });
        return { h: `<sup class="lpv-fnref" id="fnref${sym}">${sym}</sup>`, m: `^[${r.m}]` };
      }
      case 'img': {
        const key = n.file.replace(/\\/g, '/'); const base = key.split('/').pop()!.replace(/\.[A-Za-z0-9]+$/, '').toLowerCase();
        const imgs = this.o.images ?? {}; let url = '';
        for (const [name, u] of Object.entries(imgs)) { if (name.replace(/\\/g, '/').split('/').pop()!.replace(/\.[A-Za-z0-9]+$/, '').toLowerCase() === base) { url = u; break; } }
        const wm = /width\s*=\s*([\d.]+)\s*(\\textwidth|\\linewidth|\\columnwidth|cm|mm|in|pt|%)?/.exec(n.opt); let style = 'max-width:100%';
        if (wm) { const v = parseFloat(wm[1]); const u = wm[2]; style = u === '\\textwidth' || u === '\\linewidth' || u === '\\columnwidth' ? `width:${Math.min(100, v * 100)}%` : u === 'cm' ? `width:${v * 37.8}px;max-width:100%` : u === 'mm' ? `width:${v * 3.78}px;max-width:100%` : u === 'in' ? `width:${v * 96}px;max-width:100%` : u === 'pt' ? `width:${v * 1.333}px;max-width:100%` : 'max-width:100%'; }
        if (url) { this.usedImgs.add(key); return { h: `<img class="lpv-img" src="${esc(url)}" alt="${esc(key)}" style="${style}">`, m: `[image: ${key}]` }; }
        this.warn(n.line, `Image "${key}" is not loaded: open the image file with "Open images" to see it here.`);
        return { h: `<span class="lpv-imgph">Image: ${esc(key)}<br><small>(open this file with “Open images”)</small></span>`, m: `[image: ${key}]` };
      }
      case 'ref': {
        const e = this.labels.get(n.key);
        if (!e) { this.warn(n.line, `\\${n.mode}{${n.key}} refers to a label that does not exist.`); return { h: '<b class="lpv-q">??</b>', m: '??' }; }
        const pre = n.mode === 'autoref' || n.mode === 'cref' || n.mode === 'Cref' || n.mode === 'vref' ? ({ section: 'Section', figure: 'Figure', table: 'Table', equation: 'Eq.', thm: '', item: 'Item', chapter: 'Chapter' } as Record<string, string>)[e.kind] ?? '' : '';
        let txt = n.mode === 'eqref' ? `(${e.num})` : n.mode === 'pageref' ? '1' : n.mode === 'nameref' ? e.title ?? e.num : e.num;
        if (n.mode === 'cref' && e.kind === 'equation') txt = `(${e.num})`;
        const label = (pre && !(n.mode === 'cref' && e.kind === 'equation') ? pre + ' ' : '') + txt;
        return { h: `<a class="lpv-ref" href="#lbl-${esc(n.key)}">${esc(label)}</a>`, m: label };
      }
      case 'cite': return this.cite(n);
      default: return { h: '', m: '' };
    }
  }
  bibKeyInfo(key: string): { n: number; ref?: Ref; label?: string } | null {
    const tb = this.thebib.get(key); if (tb) return { n: tb.n, label: tb.label };
    const r = this.bibRefs.get(key); if (!r) return null;
    return { n: this.citeNum.get(key) ?? 0, ref: r };
  }
  shortAuthors(r: Ref): string {
    const ns = r.names.filter((x) => !x.others), more = r.names.some((x) => x.others);
    const fam = (x: (typeof ns)[number]) => (x.literal ? x.family : [x.particle, x.family].filter(Boolean).join(' '));
    if (!ns.length) return r.title.split(/\s+/).slice(0, 3).join(' ');
    if (ns.length === 1 && !more) return fam(ns[0]); if (ns.length === 2 && !more) return `${fam(ns[0])} and ${fam(ns[1])}`;
    return `${fam(ns[0])} et al.`;
  }
  cite(n: Extract<Inline, { k: 'cite' }>): HM {
    this.counts.citations++;
    if (n.mode === 'nocite') { for (const k of n.keys) { if (k === '*') this.nocitedAll = true; else if (this.pass === 1 && !this.citeNum.has(k) && this.bibRefs.has(k)) { this.citeNum.set(k, this.citeNum.size + 1); this.citeOrder.push(k); } } return { h: '', m: '' }; }
    const parts: { num: number; label: string; auth: string; year: string; key: string }[] = []; let missing = false;
    for (const k of n.keys) {
      let info = this.bibKeyInfo(k);
      if (!info) { this.warn(n.line, `Citation key "${k}" is not in the .bib file${this.thebib.size ? ' or the thebibliography list' : ''}.`); missing = true; continue; }
      if (this.pass === 1 && info.ref && !this.citeNum.has(k)) { this.citeNum.set(k, this.citeNum.size + 1); this.citeOrder.push(k); info = this.bibKeyInfo(k)!; }
      const year = info.ref?.year || (info.label?.match(/\d{4}[a-z]?/)?.[0] ?? '');
      parts.push({ num: info.n, label: info.label ?? '', auth: info.ref ? this.shortAuthors(info.ref) : (info.label ?? '').replace(/\d{4}[a-z]?\)?$/, '').replace(/[()]/g, '').trim(), year, key: k });
    }
    const link = (k: string, t: string) => `<a class="lpv-cite" href="#bib-${esc(k)}">${esc(t)}</a>`;
    if (this.authoryear) {
      const pre = n.pre ? esc(n.pre) + ' ' : '', post = n.post ? ', ' + esc(n.post) : '';
      if (n.mode === 'citeauthor') { const t = parts.map((p) => p.auth).join('; '); return { h: parts.map((p) => link(p.key, p.auth)).join('; '), m: t }; }
      if (n.mode === 'citeyear') { const t = parts.map((p) => p.year).join(', '); return { h: parts.map((p) => link(p.key, p.year)).join(', '), m: t }; }
      if (n.mode === 'citet' || n.mode === 'citet_') {
        const t = parts.map((p) => `${p.auth} (${p.year})`).join('; ');
        return { h: parts.map((p) => `${esc(p.auth)} (${link(p.key, p.year)}${post})`).join('; ') + (missing ? ' <b class="lpv-q">?</b>' : ''), m: t };
      }
      const inner = parts.map((p) => `${link(p.key, p.auth + ', ' + p.year)}`).join('; ');
      const mi = parts.map((p) => `${p.auth}, ${p.year}`).join('; ');
      const open = n.mode === 'citealp' || n.mode === 'citealt' ? '' : '(', close = open ? ')' : '';
      return { h: `${open}${pre}${inner || '<b class="lpv-q">?</b>'}${post}${close}`, m: `${open}${n.pre ? n.pre + ' ' : ''}${mi}${n.post ? ', ' + n.post : ''}${close}` };
    }
    // numbered: compress runs
    const nums = parts.map((p) => p.num).filter((x) => x > 0 || this.pass === 1);
    const byNum = [...parts].sort((a, b) => a.num - b.num);
    const segs: string[] = []; const segM: string[] = []; let i = 0;
    while (i < byNum.length) {
      let j = i; while (j + 1 < byNum.length && byNum[j + 1].num === byNum[j].num + 1) j++;
      if (j - i >= 2) { segs.push(`${link(byNum[i].key, String(byNum[i].num))}–${link(byNum[j].key, String(byNum[j].num))}`); segM.push(`${byNum[i].num}–${byNum[j].num}`); }
      else for (let k = i; k <= j; k++) { segs.push(link(byNum[k].key, byNum[k].label && !byNum[k].num ? byNum[k].label : String(byNum[k].num))); segM.push(String(byNum[k].num)); }
      i = j + 1;
    }
    void nums;
    const pre = n.pre ? esc(n.pre) + ' ' : '', post = n.post ? ', ' + esc(n.post) : '';
    if (n.mode === 'citet' && parts.length) { return { h: `${parts.map((p) => esc(p.auth)).join(', ')} [${segs.join(', ')}${post}]`, m: `${parts.map((p) => p.auth).join(', ')} [${segM.join(', ')}]` }; }
    if (n.mode === 'citeauthor') return { h: esc(parts.map((p) => p.auth).join(', ')), m: parts.map((p) => p.auth).join(', ') };
    if (n.mode === 'citeyear') return { h: esc(parts.map((p) => p.year).join(', ')), m: parts.map((p) => p.year).join(', ') };
    return { h: `[${pre}${segs.join(', ') || '?'}${post}]`, m: `[${n.pre ? n.pre + ' ' : ''}${segM.join(', ') || '?'}${n.post ? ', ' + n.post : ''}]` };
  }

  // ----- blocks -----
  blocks(list: Block[], top = false): HM {
    let h = '', m = '';
    for (const b of list) {
      const r = this.block(b); h += r.h; m += r.m;
      if (top || this.depth === 0) { const f = this.flushFns(); h += f.h; m += f.m; }
    }
    return { h, m };
  }
  flushFns(): HM { if (!this.pendingFns.length) return { h: '', m: '' }; const f = this.pendingFns; this.pendingFns = []; return { h: `<div class="lpv-fns">${f.map((x) => x.h).join('')}</div>`, m: f.map((x) => x.m).join('\n\n') + '\n\n' }; }
  block(b: Block): HM {
    switch (b.k) {
      case 'p': { const r = this.inl(b.c); if (!r.h.trim()) return { h: '', m: '' }; return { h: `<p>${r.h}</p>`, m: r.m.trim() + '\n\n' }; }
      case 'h': return this.heading(b);
      case 'list': return this.listBlock(b);
      case 'math': return this.mathBlockR(b);
      case 'float': return this.floatBlock(b);
      case 'tab': return this.tabBlock(b);
      case 'box': {
        this.depth++; const r = this.blocks(b.c); this.depth--;
        const cls = b.cls === 'abstract' ? 'lpv-abstract' : b.cls === 'center' ? 'lpv-center' : b.cls === 'right' ? 'lpv-right' : b.cls === 'left' ? 'lpv-left' : b.cls === 'quote' ? 'lpv-quote' : b.cls === 'mini' ? 'lpv-mini' : b.cls === 'small' ? 'lpv-small' : 'lpv-plain';
        let style = ''; if (b.cls === 'mini' && b.width) { const w = /([\d.]+)\s*\\(?:textwidth|linewidth|columnwidth)/.exec(b.width); style = w ? ` style="width:${(parseFloat(w[1]) * 100).toFixed(0)}%"` : ''; }
        if (b.cls === 'abstract') return { h: `<div class="${cls}"><div class="lpv-abs-t">Abstract</div>${r.h}</div>`, m: `**Abstract**\n\n${r.m}` };
        if (b.cls === 'quote') return { h: `<blockquote class="${cls}">${r.h}</blockquote>`, m: r.m.trim().split('\n').map((l) => '> ' + l).join('\n') + '\n\n' };
        return { h: `<div class="${cls}"${style}>${r.h}</div>`, m: r.m };
      }
      case 'verb': return { h: `<pre class="lpv-verb">${esc(b.text)}</pre>`, m: '```\n' + b.text + '\n```\n\n' };
      case 'thm': return this.thmBlock(b);
      case 'proof': { this.depth++; const r = this.blocks(b.c); this.depth--; const t = b.title ? this.inl(b.title) : { h: 'Proof', m: 'Proof' }; const body = r.h.includes('∎') ? r.h : r.h.replace(/<\/p>(?![\s\S]*<\/p>)/, ' <span class="lpv-qed">∎</span></p>'); return { h: `<div class="lpv-proof"><i>${t.h}.</i> ${body}</div>`, m: `*${t.m}.* ${r.m.trim()}${r.m.includes('∎') ? '' : ' ∎'}\n\n` }; }
      case 'bibl': return this.bibl(b);
      case 'maketitle': return this.makeTitle();
      case 'toc': {
        const items = this.prevToc.filter((t) => t.level <= 3);
        if (!items.length) return { h: '<nav class="lpv-toc"><b>Contents</b></nav>', m: '' };
        return { h: `<nav class="lpv-toc"><b>Contents</b>${items.map((t) => `<div class="lpv-toc${t.level}"><a href="#${t.id}">${t.num ? esc(t.num) + '&nbsp;&nbsp;' : ''}${t.h}</a></div>`).join('')}</nav>`, m: '**Contents**\n\n' + items.map((t) => `- ${t.num} ${t.m}`).join('\n') + '\n\n' };
      }
      case 'refs': return this.refsBlock();
      case 'pagebreak': return { h: '<div class="lpv-pb"></div>', m: '' };
      case 'keywords': { const r = this.inl(b.c); return { h: `<p class="lpv-keys"><b>Keywords:</b> ${r.h}</p>`, m: `**Keywords:** ${r.m}\n\n` }; }
    }
  }
  heading(b: Extract<Block, { k: 'h' }>): HM {
    if (b.app) { this.inApp = true; this.sec = [0, 0, 0, 0, 0, 0]; return { h: '', m: '' }; }
    if (b.level < 0) { const r = this.inl(b.c); return { h: `<h2 class="lpv-part">${r.h}</h2>`, m: `## ${r.m}\n\n` }; }
    if (b.level === 0 && !this.hasChapter) this.hasChapter = true;
    const lvl = b.level; const numbered = !b.star && lvl <= 3;
    if (numbered) { this.sec[lvl]++; for (let l = lvl + 1; l < this.sec.length; l++) this.sec[l] = 0; this.resetWithin(lvl); }
    const num = numbered ? this.secNumber(lvl) : '';
    this.counts.sections++;
    const r = this.inl(b.c); const id = `sec${++this.secId}`;
    b.num = num; this.reg(b, num || r.m, 'section', this.plainText(b.c));
    this.toc.push({ level: Math.max(1, lvl + (this.hasChapter ? 0 : 0) || 1), num, id, h: r.h, m: r.m });
    const hl = Math.min(6, Math.max(2, (this.hasChapter ? lvl + 2 : lvl + 1)));
    const anchors = b.labels.map((k) => `<a id="lbl-${esc(k)}"></a>`).join('');
    if (lvl >= 4) return { h: `<p class="lpv-par" id="${id}">${anchors}<b>${r.h}</b> </p>`, m: `**${r.m}**\n\n` };
    return { h: `<h${hl} class="lpv-h${lvl}" id="${id}">${anchors}${num ? `<span class="lpv-num">${esc(num)}</span>` : ''}${r.h}</h${hl}>`, m: `${'#'.repeat(Math.min(6, hl - 0))} ${num ? num + ' ' : ''}${r.m}\n\n` };
  }
  listBlock(b: Extract<Block, { k: 'list' }>): HM {
    this.listDepth++; const d = this.listDepth;
    const saved = this.itemCounters[d]; this.itemCounters[d] = 0;
    let h = '', m = '';
    const fmt = (n: number, depth: number) => depth === 1 ? String(n) : depth === 2 ? String.fromCharCode(96 + n) : depth === 3 ? ['i', 'ii', 'iii', 'iv', 'v', 'vi', 'vii', 'viii', 'ix', 'x'][n - 1] ?? String(n) : String.fromCharCode(64 + n);
    for (const it of b.items) {
      if (b.kind === 'ol') this.itemCounters[d]++;
      const n = this.itemCounters[d];
      const parent = this.itemCounters.slice(1, d).map((x, i) => (i === 0 ? String(x) : `(${fmt(x, i + 1)})`)).join('');
      const num = parent + (d === 1 ? String(n) : `(${fmt(n, d)})`);
      if (b.kind === 'ol') this.reg(it, num, 'item');
      this.depth++; const r = this.blocks(it.c); this.depth--;
      const inner = r.h.replace(/^<p>([\s\S]*?)<\/p>(?![\s\S]*<p>)$/, '$1');
      const lab = it.label ? this.inl(it.label) : null;
      const anchors = it.labels.map((k) => `<a id="lbl-${esc(k)}"></a>`).join('');
      if (b.kind === 'dl') { h += `<dt>${anchors}${lab?.h ?? ''}</dt><dd>${r.h}</dd>`; m += `- **${lab?.m ?? ''}** ${r.m.trim()}\n`; }
      else { h += `<li${lab ? ` data-label="${esc(this.plainText(it.label!))}" class="lpv-lab"` : ''}>${anchors}${lab ? `<span class="lpv-ilab">${lab.h}</span> ` : ''}${inner}</li>`; m += `${'  '.repeat(d - 1)}${b.kind === 'ol' ? n + '.' : '-'} ${r.m.trim().replace(/\n\n+/g, '\n' + '  '.repeat(d))}\n`; }
    }
    this.itemCounters[d] = saved ?? 0; this.listDepth--;
    const tag = b.kind === 'ul' ? 'ul' : b.kind === 'dl' ? 'dl' : 'ol';
    return { h: `<${tag} class="lpv-l${Math.min(d, 4)}">${h}</${tag}>`, m: m + (d === 1 ? '\n' : '') };
  }
  mathBlockR(b: Extract<Block, { k: 'math' }>): HM {
    const env = b.env; const multi = ['align', 'gather', 'eqnarray', 'flalign', 'alignat'].includes(env);
    let rowsTex: string[] = []; const anchors: string[] = [];
    b.rows.forEach((r) => {
      let tagText = '';
      if (b.numbered && !r.nonum && r.tex) { this.eq++; this.counts.equations++; tagText = this.counterPrefix('equation') + this.eq; r.num = tagText; for (const k of r.labels) { this.newLabels.set(k, { num: tagText, kind: 'equation' }); anchors.push(`<a id="lbl-${esc(k)}"></a>`); } }
      else { if (b.numbered || true) for (const k of r.labels) { this.newLabels.set(k, { num: r.num ?? '', kind: 'equation' }); anchors.push(`<a id="lbl-${esc(k)}"></a>`); } }
      let t = r.tex; if (tagText) t += ` \\tag{${tagText}}`;
      rowsTex.push(t);
    });
    let tex: string;
    const inner = rowsTex.join(' \\\\ ');
    if (multi) tex = `\\begin{${env === 'eqnarray' ? 'align' : env}*}${env === 'eqnarray' ? inner.replace(/&\s*=\s*&/g, '&=') : env === 'alignat' ? '{2}' + inner : inner}\\end{${env === 'eqnarray' ? 'align' : env}*}`;
    else if (env === 'multline') tex = `\\begin{gather*}${inner}\\end{gather*}`;
    else tex = inner;
    if (!tex.trim()) return { h: '', m: '' };
    const h = this.math(tex, true, b.line);
    return { h: `<div class="lpv-eq">${anchors.join('')}${h}</div>`, m: `*${texToPlain(b.rows.map((r) => r.tex.replace(/\\tag\*?\{[^{}]*\}/, '')).join('; '))}*${b.numbered && b.rows[0]?.num ? `  (${b.rows.map((r) => r.num).filter(Boolean).join(', ')})` : ''}\n\n` };
  }
  floatBlock(b: Extract<Block, { k: 'float' }>): HM {
    this.counts[b.kind === 'figure' ? 'figures' : 'tables']++;
    let num = '';
    if (b.cap) { if (b.kind === 'figure') { this.fig++; num = this.counterPrefix('figure') + this.fig; } else { this.tab++; num = this.counterPrefix('table') + this.tab; } }
    this.reg(b, num, b.kind);
    this.depth++; const savedFloat = this.floatKind; this.floatKind = b.kind; const r = this.blocks(b.c); this.floatKind = savedFloat; this.depth--;
    const cap = b.cap ? this.inl(b.cap) : null;
    const anchors = b.labels.map((k) => `<a id="lbl-${esc(k)}"></a>`).join('');
    const capH = cap ? `<figcaption><b>${b.kind === 'figure' ? 'Figure' : 'Table'} ${esc(num)}.</b> ${cap.h}</figcaption>` : '';
    const capM = cap ? `**${b.kind === 'figure' ? 'Figure' : 'Table'} ${num}.** ${cap.m}\n\n` : '';
    // a table caption sits above, a figure caption below
    return b.kind === 'table' ? { h: `<figure class="lpv-float lpv-tabfloat">${anchors}${capH}${r.h}</figure>`, m: capM + r.m } : { h: `<figure class="lpv-float">${anchors}${r.h}${capH}</figure>`, m: r.m + capM };
  }
  tabBlock(b: Extract<Block, { k: 'tab' }>): HM {
    const ncol = Math.max(b.spec.length, ...b.rows.map((r) => r.cells.reduce((s, c) => s + c.span, 0)));
    const rows = b.rows.map((r) => {
      const rule = (x: string) => (x === 'thick' ? '1.6px solid var(--lpv-ink)' : x === 'thin' ? '0.8px solid var(--lpv-ink)' : '');
      const tds = r.cells.map((c) => {
        const st = [`text-align:${c.align === 'r' ? 'right' : c.align === 'c' ? 'center' : 'left'}`, r.top ? `border-top:${rule(r.top)}` : '', r.bottom ? `border-bottom:${rule(r.bottom)}` : '', c.border.includes('l') ? 'border-left:0.8px solid var(--lpv-ink)' : '', c.border.includes('r') ? 'border-right:0.8px solid var(--lpv-ink)' : ''].filter(Boolean).join(';');
        return `<td${c.span > 1 ? ` colspan="${c.span}"` : ''} style="${st}">${this.inl(c.c).h}</td>`;
      });
      return { html: `<tr>${tds.join('')}</tr>`, cells: r.cells.map((c) => this.inl(c.c).m.trim().replace(/\|/g, '\\|').replace(/\n/g, ' ')) };
    });
    const header = rows[0]?.cells ?? [];
    const md = rows.length ? `| ${header.join(' | ')} |\n|${header.map(() => ' --- ').join('|')}|\n${rows.slice(1).map((r) => `| ${r.cells.join(' | ')} |`).join('\n')}\n\n` : '';
    void ncol;
    return { h: `<div class="lpv-tabwrap"><table class="lpv-tab">${rows.map((r) => r.html).join('')}</table></div>`, m: md };
  }
  thmBlock(b: Extract<Block, { k: 'thm' }>): HM {
    const def = this.c.theorems.get(b.env) ?? { title: b.env, counter: b.env, within: '' };
    let num = '';
    if (def.counter) {
      const n = (this.thm.get(def.counter) ?? 0) + 1; this.thm.set(def.counter, n);
      const w = def.within === 'section' && this.sec[1] > 0 ? this.secNumber(1) + '.' : def.within === 'chapter' && this.sec[0] > 0 ? this.sec[0] + '.' : '';
      num = w + n;
    }
    this.reg(b, num, 'thm');
    const italic = THM_DEFAULTS[b.env] ? THM_DEFAULTS[b.env][1] : /^(theorem|lemma|proposition|corollary|conjecture|claim)/i.test(b.env);
    this.depth++; const r = this.blocks(b.c); this.depth--;
    const t = b.title ? this.inl(b.title) : null;
    const anchors = b.labels.map((k) => `<a id="lbl-${esc(k)}"></a>`).join('');
    const head = `${esc(def.title)}${num ? ' ' + esc(num) : ''}`;
    return { h: `<div class="lpv-thm${italic ? ' lpv-it' : ''}">${anchors}<b>${head}</b>${t ? ` (${t.h})` : ''}. ${r.h.replace(/^<p>/, '<span class="lpv-thmbody">').replace(/<\/p>/, '</span>')}</div>`, m: `**${def.title}${num ? ' ' + num : ''}${t ? ' (' + t.m + ')' : ''}.** ${r.m.trim()}\n\n` };
  }
  bibl(b: Extract<Block, { k: 'bibl' }>): HM {
    this.refsDone = true;
    let h = '', m = '';
    b.items.forEach((it, idx) => {
      const r = this.inl(it.c); const lab = it.label || String(idx + 1);
      h += `<li id="bib-${esc(it.key)}" value="${idx + 1}"><span class="lpv-bl">[${esc(lab)}]</span> ${r.h}</li>`; m += `[${lab}] ${r.m}\n\n`;
    });
    return { h: `<section class="lpv-refs"><h2 class="lpv-h1">References</h2><ol class="lpv-bib">${h}</ol></section>`, m: `## References\n\n${m}` };
  }
  refsBlock(): HM {
    if (this.refsDone) return { h: '', m: '' };
    this.refsDone = true;
    if (this.c.hasThebib) return { h: '', m: '' };
    let keys: string[];
    if (this.authoryear) keys = [...this.citeNum.keys()];
    else keys = [...this.citeNum.entries()].sort((a, b) => a[1] - b[1]).map((x) => x[0]);
    if (this.nocitedAll) for (const k of this.bibRefs.keys()) if (!keys.includes(k)) keys.push(k);
    if (!keys.length) return { h: '', m: '' };
    let refs = keys.map((k) => this.bibRefs.get(k)).filter(Boolean) as Ref[];
    if (this.authoryear) refs = refs.sort((a, b) => this.shortAuthors(a).localeCompare(this.shortAuthors(b), 'en') || a.year.localeCompare(b.year));
    let h = '', m = '';
    refs.forEach((r, i) => {
      const st = this.authoryear ? apa(r) : numbered(r, i + 1);
      const text = this.authoryear ? st.html : st.html.replace(/^\[\d+\]\s*/, '');
      h += `<li id="bib-${esc(r.key)}"${this.authoryear ? '' : ` value="${i + 1}"`}>${this.authoryear ? '' : `<span class="lpv-bl">[${i + 1}]</span> `}${text}</li>`;
      m += this.authoryear ? `${st.text}\n\n` : `[${i + 1}] ${st.text.replace(/^\[\d+\]\s*/, '')}\n\n`;
    });
    return { h: `<section class="lpv-refs"><h2 class="lpv-h1">References</h2><ol class="lpv-bib${this.authoryear ? ' lpv-ay' : ''}">${h}</ol></section>`, m: `## References\n\n${m}` };
  }
  makeTitle(): HM {
    const mt = this.c.meta; let h = '<header class="lpv-title">', m = '';
    if (mt.title) { const t = this.inl(mt.title); this.title = this.plainText(mt.title); h += `<h1>${t.h}</h1>`; m += `# ${t.m}\n\n`; }
    if (mt.author) {
      const groups: Inline[][] = [[]]; for (const n of mt.author) { if (n.k === 'and') groups.push([]); else groups[groups.length - 1].push(n); }
      h += `<div class="lpv-authors">${groups.map((g) => `<div class="lpv-author">${this.inl(g).h}</div>`).join('')}</div>`;
      m += groups.map((g) => this.inl(g).m.replace(/ {2}\n/g, ' · ').trim()).join(' · ') + '\n\n';
    }
    const d = mt.dateSet ? mt.date : [{ k: 'pg' } as Inline];
    if (d) { const r = this.inl(d); h += `<div class="lpv-date">${r.h}</div>`; m += `${r.m}\n\n`; }
    return { h: h + '</header>', m };
  }
}

// ---------- public ----------
export function renderLatex(src: string, o: Opts): Result {
  const ctx: Ctx = { warns: [], seen: new Set(), last: null, theorems: new Map(), meta: { title: null, author: null, date: null, dateSet: false, cls: 'article', opts: [], pkgs: new Set(), authoryear: false }, numberWithin: {}, bibStyle: '', hasThebib: false };
  let text = src.replace(/\r\n?/g, '\n');
  const lineAt = (p: number) => nl(text.slice(0, p)) + 1;
  // comments, macros (verbatim parts untouched)
  const macros = new Map<string, Macro>();
  const segs = segments(text).map((sg) => (sg.verb ? sg : { text: stripComments(sg.text), verb: false }));
  text = segs.map((x) => x.text).join('');
  const segs2 = segs.map((sg) => (sg.verb ? sg : { text: collectMacros(sg.text, macros, ctx, lineAt), verb: false }));
  text = segs2.map((x) => x.text).join('');
  const segs3 = segments(text).map((sg) => (sg.verb ? sg : { text: expandMacros(sg.text, macros, ctx), verb: false }));
  text = segs3.map((x) => x.text).join('');
  // document body
  const di = text.indexOf('\\begin{document}');
  const parser = new Parser(text, 1, ctx);
  let blocks: Block[] = [];
  if (di < 0) { warn(ctx, 1, 'There is no \\begin{document}: the whole text is shown as the body.'); blocks = parser.blocks(); }
  else {
    // preamble: only known commands matter
    const pre = new Parser(text.slice(0, di), 1, ctx);
    for (let guard = 0; pre.i < pre.s.length && guard < 100000; guard++) {
      const k = pre.s.indexOf('\\', pre.i); if (k < 0) break; pre.i = k;
      const ca = pre.cmdAt(); if (!ca) { pre.i++; continue; }
      const [name, end] = ca; pre.i = end;
      if (['documentclass', 'usepackage', 'RequirePackage', 'newtheorem', 'numberwithin', 'theoremstyle', 'documentstyle'].includes(name)) pre.preambleCmd(name, k);
      else if (name === 'title') { pre.opt(); ctx.meta.title = pre.inlineGroup(); }
      else if (name === 'author') { pre.opt(); ctx.meta.author = pre.inlineGroup(); }
      else if (name === 'date') { ctx.meta.dateSet = true; const g = pre.inlineGroup(); ctx.meta.date = g.length ? g : null; }
      else if (name === 'bibliographystyle') { const g = pre.group(); if (g) ctx.bibStyle = g.raw.trim(); }
      else if (SILENT_ARG.has(name) || name === 'newcommand' || name === 'def') { pre.opt(); pre.group(); }
    }
    parser.i = di + '\\begin{document}'.length;
    blocks = parser.blocks();
  }
  // bibliography data
  const bibEntries: Entry[] = []; const parsedBib = o.bib?.trim() ? parseBib(o.bib) : null;
  if (parsedBib) { bibEntries.push(...parsedBib.entries); for (const e of parsedBib.errors) warn(ctx, 1, `In the .bib file: ${e}`); }
  const wantAY = o.cite === 'authoryear' || (o.cite !== 'numbered' && ctx.meta.authoryear);
  const run = (pass: 1 | 2, labels: Renderer['labels'], citeNum: Map<string, number>, prevToc: Renderer['toc']) => {
    const r = new Renderer(ctx, o, pass, labels, citeNum, wantAY, prevToc);
    for (const e of bibEntries) { if (e.key) { r.bib.set(e.key, e); r.bibRefs.set(e.key, toRef(e)); } }
    // thebibliography numbering
    let n = 0; const walk = (bs: Block[]) => { for (const b of bs) { if (b.k === 'bibl') b.items.forEach((it) => { n++; r.thebib.set(it.key, { n, label: it.label || String(n) }); }); else if (b.k === 'box') walk(b.c); } }; walk(blocks);
    return r;
  };
  const warnLen = () => ctx.warns.length;
  void warnLen;
  const r1 = run(1, new Map(), new Map(), []);
  r1.blocks(blocks, true);
  // pass 2 gets the labels, citation numbers and table of contents from pass 1 (warnings only now)
  ctx.last = null;
  const r2 = run(2, r1.newLabels, r1.citeNum, r1.toc);
  r2.pendingFns = []; ctx.seen = new Set(ctx.warns.map((w) => w.line + '|' + w.msg));
  const out = r2.blocks(blocks, true);
  let html = out.h, md = out.m;
  if (!r2.refsDone && !ctx.hasThebib && r2.citeNum.size) { warn(ctx, 1, 'There is no \\bibliography command, so the references are listed at the end.'); const rf = r2.refsBlock(); html += rf.h; md += rf.m; }
  if (!r2.refsDone && !ctx.hasThebib && !r2.citeNum.size && o.bib?.trim() && r2.counts.citations === 0) { /* nothing cited */ }
  if (!ctx.meta.title && blocks.some((b) => b.k === 'maketitle')) warn(ctx, 1, '\\maketitle is used but no \\title is set.');
  const labels: Result['labels'] = {}; for (const [k, v] of r2.newLabels) labels[k] = { num: v.num, kind: v.kind };
  ctx.warns.sort((a, b) => a.line - b.line);
  return {
    html, markdown: md, warnings: ctx.warns, title: r2.title || '', labels, cited: r1.citeOrder.length >= r2.citeOrder.length ? r1.citeOrder : r2.citeOrder, citeStyle: wantAY ? 'authoryear' : 'numbered',
    stats: { words: r2.words, ...r2.counts },
  };
}

export const LP_CSS = `
.lpv{--lpv-ink:#111;--lpv-paper:#fff;--lpv-muted:#555;--lpv-acc:#1f5fae;font-family:"Latin Modern Roman","CMU Serif","Computer Modern",Georgia,"Times New Roman",serif;font-size:16px;line-height:1.55;color:var(--lpv-ink);background:var(--lpv-paper);overflow-wrap:break-word}
.lpv p{margin:0 0 .8em;text-align:justify;hyphens:auto}
.lpv h2,.lpv h3,.lpv h4,.lpv h5,.lpv h6{font-family:inherit;margin:1.4em 0 .5em;line-height:1.25;color:inherit}
.lpv h2{font-size:1.4em}.lpv h3{font-size:1.18em}.lpv h4{font-size:1.05em}.lpv .lpv-num{display:inline-block;min-width:2em;margin-right:.3em}
.lpv .lpv-title{text-align:center;margin:0 0 1.6em}.lpv .lpv-title h1{font-size:1.7em;margin:.2em 0 .6em;line-height:1.25;font-weight:700}
.lpv .lpv-authors{display:flex;flex-wrap:wrap;justify-content:center;gap:.4em 2em;margin-bottom:.5em}.lpv .lpv-date{color:var(--lpv-muted)}
.lpv .lpv-abstract{margin:1.2em 2em 1.4em;font-size:.95em}.lpv .lpv-abs-t{text-align:center;font-weight:700;margin-bottom:.3em}
.lpv .lpv-eq{margin:.9em 0;overflow-x:auto;text-align:center}.lpv .lpv-dm{margin:.8em 0;text-align:center;overflow-x:auto}
.lpv .lpv-float{margin:1.2em 0;text-align:center}.lpv figcaption{font-size:.92em;margin:.5em auto;max-width:90%;text-align:left}.lpv .lpv-tabfloat figcaption{margin-bottom:.6em}
.lpv .lpv-img{max-width:100%;height:auto}.lpv .lpv-imgph{display:block;border:1.5px dashed var(--lpv-muted);padding:1.6em .8em;color:var(--lpv-muted);font-size:.9em;font-family:system-ui,sans-serif}
.lpv .lpv-tabwrap{overflow-x:auto;display:inline-block;max-width:100%}.lpv table.lpv-tab{border-collapse:collapse;font-size:.95em;margin:0 auto}.lpv .lpv-tab td{padding:.25em .7em;vertical-align:top}
.lpv ul,.lpv ol{margin:.3em 0 .8em;padding-left:1.8em}.lpv li{margin:.15em 0}.lpv .lpv-l1.lpv-l1{}.lpv ol.lpv-l2{list-style:lower-alpha}.lpv ol.lpv-l3{list-style:lower-roman}.lpv ol.lpv-l4{list-style:upper-alpha}
.lpv li.lpv-lab{list-style:none;margin-left:-1.4em}.lpv dt{font-weight:700}.lpv dd{margin:0 0 .4em 1.6em}
.lpv .lpv-thm{margin:1em 0}.lpv .lpv-it .lpv-thmbody,.lpv .lpv-it{font-style:italic}.lpv .lpv-it b{font-style:normal}.lpv .lpv-proof{margin:1em 0}.lpv .lpv-qed{float:right}
.lpv blockquote.lpv-quote{margin:.8em 2em}.lpv .lpv-center{text-align:center}.lpv .lpv-right{text-align:right}.lpv .lpv-small{font-size:.9em}.lpv .lpv-mini{display:inline-block;vertical-align:top;margin-right:2%}
.lpv pre.lpv-verb{font:13px/1.45 ui-monospace,Menlo,Consolas,monospace;background:rgba(127,127,127,.12);padding:.7em .9em;overflow-x:auto;border-radius:4px;white-space:pre}
.lpv code.lpv-tt{font:.92em ui-monospace,Menlo,Consolas,monospace}.lpv .lpv-sc{font-variant:small-caps}.lpv .lpv-sf{font-family:system-ui,sans-serif}.lpv .lpv-xs{font-size:.7em}.lpv .lpv-sm{font-size:.85em}.lpv .lpv-lg{font-size:1.25em}.lpv .lpv-xl{font-size:1.6em}
.lpv .lpv-fns{border-top:1px solid var(--lpv-muted);margin:.4em 0 1em;padding-top:.3em;font-size:.82em;max-width:60%}.lpv .lpv-fn{margin:.1em 0}.lpv sup.lpv-fnref{font-size:.7em}
.lpv a.lpv-ref,.lpv a.lpv-cite{color:var(--lpv-acc);text-decoration:none}.lpv .lpv-q{color:#b3261e}.lpv code.lpv-err{color:#b3261e}
.lpv .lpv-refs ol{list-style:none;padding-left:0}.lpv .lpv-refs li{margin:.35em 0 .35em 2.2em;text-indent:-2.2em;text-align:left;font-size:.95em}.lpv .lpv-ay li{margin-left:1.6em;text-indent:-1.6em}.lpv .lpv-bl{display:inline-block;min-width:2.2em;text-indent:0}
.lpv .lpv-toc{margin:0 0 1.4em}.lpv .lpv-toc div{margin:.1em 0}.lpv .lpv-toc2{padding-left:1.4em}.lpv .lpv-toc3{padding-left:2.8em}.lpv .lpv-toc a{color:inherit;text-decoration:none}
.lpv .lpv-pb{border-top:1px dashed var(--lpv-muted);margin:1.6em 0}.lpv .lpv-keys{font-size:.95em}
@media print{.lpv .lpv-pb{break-after:page;border:0;margin:0}}
`;
