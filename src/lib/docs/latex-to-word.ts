// #T1711 LaTeX to Word: a LaTeX document (one .tex, or a project zip with \input files, figures and a .bib) to a real .docx.
// The reading side is the LaTeX preview engine (src/lib/sci/latex-preview.ts: sections, lists, tables, figures, theorems,
// \ref numbering, \cite with a .bib); this file turns its HTML into Office Open XML and its maths into real Word equations (OMML).
// Plain TypeScript, no DOM, so the same code runs in the page and in the Node checks. The zip is written with fflate.
import { renderLatex, LP_CSS, type Warning } from '../sci/latex-preview.ts';
import { texToTree, type El } from '../sci/texmath.ts';

export { LP_CSS };

// ------------------------------------------------------------------ small helpers
const xe = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, '');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';

// ------------------------------------------------------------------ MathML tree -> OMML
const NARY = new Set(['∑', '∏', '∐', '∫', '∬', '∭', '∮', '∯', '∰', '⋃', '⋂', '⋁', '⋀', '⨁', '⨂', '⨀', '⨄']);
const STOP = new Set(['=', '≠', '≤', '≥', '<', '>', '≈', '≡', '∼', '≃', '≅', '→', '⇒', '⇔', '←', '↔', '∈', '∉', '⊂', '⊆', '⊃', '⊇', '∝', '+', '−', '-', '±', '∓', ',', ';', '≪', '≫', '⟹', '⟺', '⟶']);
const ACC: Record<string, string> = { '^': '̂', 'ˆ': '̂', '~': '̃', '˜': '̃', '→': '⃗', '⃗': '⃗', '˙': '̇', '¨': '̈', '`': '̀', '´': '́', '˘': '̆', 'ˇ': '̌', '¯': '', '‾': '', '_': '', '―': '', '−': '' };
const MFONT = '<w:rPr><w:rFonts w:ascii="Cambria Math" w:hAnsi="Cambria Math"/></w:rPr>';

const mrun = (text: string, o: { plain?: boolean; nor?: boolean } = {}) =>
  text === '' ? '' : `<m:r><m:rPr>${o.nor ? '<m:nor/>' : o.plain ? '<m:sty m:val="p"/>' : ''}</m:rPr>${MFONT}<m:t xml:space="preserve">${xe(text)}</m:t></m:r>`;
const needsPlain = (t: string) => t.length > 1 || /[^A-Za-zΑ-Ωα-ωϑϕϖϱϵ]/.test(t);
const aln = (xml: string) => (xml.startsWith('<m:r><m:rPr>') ? xml.replace('</m:rPr>', '<m:aln/></m:rPr>') : `<m:r><m:rPr><m:aln/></m:rPr>${MFONT}<m:t></m:t></m:r>` + xml);

function mspaceText(w: string | undefined): string {
  const m = /^(-?[\d.]+)\s*(em|ex|pt|mu)?$/.exec(w ?? ''); if (!m) return '';
  let em = parseFloat(m[1]); if (m[2] === 'pt') em /= 10; else if (m[2] === 'mu') em /= 18;
  if (em <= 0.05) return ''; if (em < 0.25) return ' '; if (em < 0.6) return ' '; if (em < 1.4) return ' '; return '  ';
}

function seq(kids: El[]): string {
  let out = '';
  for (let i = 0; i < kids.length; i++) {
    const k = kids[i];
    const base = ['msub', 'msup', 'msubsup', 'munder', 'mover', 'munderover'].includes(k.tag) ? k.kids[0] : k;
    if (base && base.tag === 'mo' && NARY.has(base.text ?? '')) {
      let j = i + 1; const body: El[] = [];
      while (j < kids.length) {
        const n = kids[j];
        if (n.tag === 'mo' && STOP.has(n.text ?? '') && n.attrs.fence !== 'true') break;
        if (n.tag === 'mspace' && j === i + 1) { j++; continue; }
        body.push(n); j++;
      }
      let sub = '', sup = '';
      if (k.tag === 'msub' || k.tag === 'munder') sub = one(k.kids[1]);
      else if (k.tag === 'msup' || k.tag === 'mover') sup = one(k.kids[1]);
      else if (k.tag === 'msubsup' || k.tag === 'munderover') { sub = one(k.kids[1]); sup = one(k.kids[2]); }
      const under = k.tag.startsWith('munder') || k.tag === 'mover' || (k.tag === 'mo' && /[∑∏∐⋃⋂⋁⋀]/.test(base.text ?? ''));
      out += `<m:nary><m:naryPr><m:chr m:val="${xe(base.text!)}"/><m:limLoc m:val="${under ? 'undOvr' : 'subSup'}"/>${sub ? '' : '<m:subHide m:val="1"/>'}${sup ? '' : '<m:supHide m:val="1"/>'}</m:naryPr><m:sub>${sub}</m:sub><m:sup>${sup}</m:sup><m:e>${seq(body)}</m:e></m:nary>`;
      i = j - 1; continue;
    }
    out += node(k);
  }
  return out;
}
const one = (e: El | undefined): string => (!e ? '' : e.tag === 'mrow' && !isFence(e) ? seq(e.kids) : seq([e]));
const isFence = (e: El) => e.tag === 'mrow' && e.kids.length >= 2 && e.kids[0].tag === 'mo' && e.kids[0].attrs.form === 'prefix' && e.kids[0].attrs.fence === 'true' && (e.kids[e.kids.length - 1].attrs.form === 'postfix' || e.kids[e.kids.length - 1].tag === 'mtable');
const dchr = (t: string) => (t === '.' ? '' : t);

function table(e: El, asArr: boolean): string {
  const rows = e.kids.filter((r) => r.tag === 'mtr');
  const cell = (c: El) => seq(c.kids);
  if (asArr) {
    return `<m:eqArr><m:eqArrPr><m:maxDist m:val="1"/></m:eqArrPr>${rows.map((r) => `<m:e>${r.kids.map((c, j) => (j ? aln(cell(c)) : cell(c))).join('')}</m:e>`).join('')}</m:eqArr>`;
  }
  const n = Math.max(1, ...rows.map((r) => r.kids.length));
  return `<m:m><m:mPr><m:mcs><m:mc><m:mcPr><m:count m:val="${n}"/><m:mcJc m:val="center"/></m:mcPr></m:mc></m:mcs></m:mPr>${rows.map((r) => `<m:mr>${r.kids.map((c) => `<m:e>${cell(c)}</m:e>`).join('')}</m:mr>`).join('')}</m:m>`;
}

function node(e: El): string {
  const k = e.kids;
  switch (e.tag) {
    case 'mi': { const t = e.text ?? ''; return mrun(t, { plain: needsPlain(t) || /[\u{1D400}-\u{1D7FF}℀-⅏]/u.test(t) }); }
    case 'mn': return mrun(e.text ?? '', { plain: true });
    case 'mo': { const t = e.text ?? ''; if (/^[⁡⁢⁣]$/.test(t)) return ''; return mrun(t, { plain: true }); }
    case 'mtext': return mrun(e.text ?? '', { nor: true });
    case 'ms': return mrun(e.text ?? '', { nor: true });
    case 'mspace': return mrun(mspaceText(e.attrs.width), { plain: true });
    case 'mrow': case 'mstyle': case 'mpadded': case 'semantics': case 'math': {
      if (isFence(e)) {
        const open = k[0], last = k[k.length - 1], closed = last.tag === 'mo';
        const inner = closed ? k.slice(1, -1) : k.slice(1);
        const body = inner.length === 1 && inner[0].tag === 'mtable'
          ? table(inner[0], /left|right/.test(inner[0].attrs.columnalign ?? '') && (open.text === '{' || /right/.test(inner[0].attrs.columnalign ?? '')))
          : seq(inner);
        return `<m:d><m:dPr><m:begChr m:val="${xe(dchr(open.text ?? ''))}"/><m:endChr m:val="${xe(closed ? dchr(last.text ?? '') : '')}"/><m:grow m:val="1"/></m:dPr><m:e>${body}</m:e></m:d>`;
      }
      return seq(k);
    }
    case 'mphantom': return `<m:phant><m:e>${seq(k)}</m:e></m:phant>`;
    case 'menclose': return `<m:borderBox><m:e>${seq(k)}</m:e></m:borderBox>`;
    case 'mfrac': return `<m:f><m:fPr>${e.attrs.linethickness === '0' ? '<m:type m:val="noBar"/>' : ''}</m:fPr><m:num>${one(k[0])}</m:num><m:den>${one(k[1])}</m:den></m:f>`;
    case 'msqrt': return `<m:rad><m:radPr><m:degHide m:val="1"/></m:radPr><m:deg></m:deg><m:e>${seq(k)}</m:e></m:rad>`;
    case 'mroot': return `<m:rad><m:radPr></m:radPr><m:deg>${one(k[1])}</m:deg><m:e>${one(k[0])}</m:e></m:rad>`;
    case 'msup': return `<m:sSup><m:sSupPr></m:sSupPr><m:e>${one(k[0])}</m:e><m:sup>${one(k[1])}</m:sup></m:sSup>`;
    case 'msub': return `<m:sSub><m:sSubPr></m:sSubPr><m:e>${one(k[0])}</m:e><m:sub>${one(k[1])}</m:sub></m:sSub>`;
    case 'msubsup': return `<m:sSubSup><m:sSubSupPr></m:sSubSupPr><m:e>${one(k[0])}</m:e><m:sub>${one(k[1])}</m:sub><m:sup>${one(k[2])}</m:sup></m:sSubSup>`;
    case 'munder': {
      const u = k[1]; const ut = u?.tag === 'mo' ? u.text ?? '' : '';
      if (u && u.tag === 'mo' && (ut === '_' || ut === '‾' || ut === '―' || ut === '̲')) return `<m:bar><m:barPr><m:pos m:val="bot"/></m:barPr><m:e>${one(k[0])}</m:e></m:bar>`;
      if (u && u.tag === 'mo' && /[⏟]/.test(ut)) return `<m:groupChr><m:groupChrPr><m:chr m:val="⏟"/><m:pos m:val="bot"/><m:vertJc m:val="top"/></m:groupChrPr><m:e>${one(k[0])}</m:e></m:groupChr>`;
      return `<m:limLow><m:limLowPr></m:limLowPr><m:e>${one(k[0])}</m:e><m:lim>${one(k[1])}</m:lim></m:limLow>`;
    }
    case 'mover': {
      const o = k[1]; const ot = o?.tag === 'mo' ? o.text ?? '' : '';
      if (o && o.tag === 'mo' && (e.attrs.accent === 'true' || ot in ACC)) {
        const c = ACC[ot];
        if (c === '') return `<m:bar><m:barPr><m:pos m:val="top"/></m:barPr><m:e>${one(k[0])}</m:e></m:bar>`;
        if (c) return `<m:acc><m:accPr><m:chr m:val="${c}"/></m:accPr><m:e>${one(k[0])}</m:e></m:acc>`;
      }
      if (o && o.tag === 'mo' && /[⏞]/.test(ot)) return `<m:groupChr><m:groupChrPr><m:chr m:val="⏞"/><m:pos m:val="top"/><m:vertJc m:val="bot"/></m:groupChrPr><m:e>${one(k[0])}</m:e></m:groupChr>`;
      return `<m:limUpp><m:limUppPr></m:limUppPr><m:e>${one(k[0])}</m:e><m:lim>${one(k[1])}</m:lim></m:limUpp>`;
    }
    case 'munderover': return `<m:limUpp><m:limUppPr></m:limUppPr><m:e><m:limLow><m:limLowPr></m:limLowPr><m:e>${one(k[0])}</m:e><m:lim>${one(k[1])}</m:lim></m:limLow></m:e><m:lim>${one(k[2])}</m:lim></m:limUpp>`;
    case 'mtable': return table(e, /right/.test(e.attrs.columnalign ?? '') || e.attrs.displaystyle === 'true');
    case 'annotation': return '';
    default: return seq(k);
  }
}

/** LaTeX maths to the inside of a Word `<m:oMath>` element. Throws the MathError of the maths reader for anything it cannot read. */
export function texToOmml(tex: string): string {
  const tree = texToTree(tex);
  return seq(tree.kids);
}

// ------------------------------------------------------------------ tiny HTML reader (for the preview engine's own, well-formed HTML)
type HNode = { tag: string; attrs: Record<string, string>; kids: HNode[]; text?: string };
const VOID = new Set(['br', 'img', 'hr', 'input', 'meta', 'link']);
const ENT: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', ensp: ' ', emsp: ' ', thinsp: ' ', hellip: '…', ndash: '–', mdash: '—' };
const unent = (s: string) => s.replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, g: string) => (g[0] === '#' ? String.fromCodePoint(g[1].toLowerCase() === 'x' ? parseInt(g.slice(2), 16) : parseInt(g.slice(1), 10)) : ENT[g] ?? m));
export function parseHtml(src: string): HNode {
  const root: HNode = { tag: '#root', attrs: {}, kids: [] }; const stack = [root];
  const re = /<!--[\s\S]*?-->|<\/([a-zA-Z][\w-]*)\s*>|<([a-zA-Z][\w-]*)((?:\s+[^\s=>\/]+(?:\s*=\s*(?:"[^"]*"|'[^']*'|[^\s>]+))?)*)\s*(\/?)>|[^<]+|</g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    const top = stack[stack.length - 1];
    if (m[0].startsWith('<!--')) continue;
    if (m[1]) { const t = m[1].toLowerCase(); for (let i = stack.length - 1; i > 0; i--) if (stack[i].tag === t) { stack.length = i; break; } continue; }
    if (m[2]) {
      const t = m[2].toLowerCase(), attrs: Record<string, string> = {};
      m[3].replace(/([^\s=>\/]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s>]+)))?/g, (_x, k: string, a?: string, b?: string, c?: string) => { attrs[k.toLowerCase()] = unent(a ?? b ?? c ?? ''); return ''; });
      const n: HNode = { tag: t, attrs, kids: [] }; top.kids.push(n);
      if (!VOID.has(t) && !m[4]) stack.push(n);
      continue;
    }
    top.kids.push({ tag: '#text', attrs: {}, kids: [], text: unent(m[0]) });
  }
  return root;
}
const cls = (n: HNode) => ' ' + (n.attrs.class ?? '') + ' ';
const has = (n: HNode, c: string) => cls(n).includes(' ' + c + ' ');
const textOf = (n: HNode): string => (n.tag === '#text' ? n.text ?? '' : n.tag === 'lwm' ? '' : n.kids.map(textOf).join(''));

// ------------------------------------------------------------------ images
export function imageSize(b: Uint8Array): { w: number; h: number; ext: 'png' | 'jpeg' | 'gif' } | null {
  if (b.length > 24 && b[0] === 0x89 && b[1] === 0x50) return { w: ((b[16] << 24) | (b[17] << 16) | (b[18] << 8) | b[19]) >>> 0, h: ((b[20] << 24) | (b[21] << 16) | (b[22] << 8) | b[23]) >>> 0, ext: 'png' };
  if (b.length > 10 && b[0] === 0x47 && b[1] === 0x49 && b[2] === 0x46) return { w: b[6] | (b[7] << 8), h: b[8] | (b[9] << 8), ext: 'gif' };
  if (b.length > 4 && b[0] === 0xff && b[1] === 0xd8) {
    let i = 2;
    while (i + 9 < b.length) {
      if (b[i] !== 0xff) { i++; continue; }
      const mk = b[i + 1];
      if (mk >= 0xc0 && mk <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(mk)) return { h: (b[i + 5] << 8) | b[i + 6], w: (b[i + 7] << 8) | b[i + 8], ext: 'jpeg' };
      i += 2 + ((b[i + 2] << 8) | b[i + 3]);
    }
  }
  return null;
}

// ------------------------------------------------------------------ the .docx writer
type Rp = { b?: boolean; i?: boolean; u?: boolean; sc?: boolean; mono?: boolean; color?: string; sup?: boolean; sub?: boolean; sz?: number; strike?: boolean };
type Pc = { style?: string; jc?: string; indL?: number; indR?: number; hang?: number; keepNext?: boolean; num?: { id: number; lvl: number }; rp?: Rp; listDepth?: number; after?: number };
type Para = { x: string[]; any: boolean };
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships" xmlns:m="http://schemas.openxmlformats.org/officeDocument/2006/math" xmlns:wp="http://schemas.openxmlformats.org/drawingml/2006/wordprocessingDrawing" xmlns:a="http://schemas.openxmlformats.org/drawingml/2006/main" xmlns:pic="http://schemas.openxmlformats.org/drawingml/2006/picture"';
const TW = 9026, EMU_W = 5731510; // A4 text width in twips and in EMU

export type ConvertOptions = {
  tex: string; bib?: string; cite?: 'auto' | 'numbered' | 'authoryear';
  /** Figure files: project path -> bytes (PNG, JPEG or GIF are embedded). */
  images?: Record<string, Uint8Array>;
  /** Other project files, only used to explain why a figure could not be embedded (PDF, EPS). */
  otherFiles?: string[];
  /** Maths to MathML for the on-screen preview (temml in the page). Optional. */
  previewMath?: (tex: string, display: boolean) => string;
  title?: string;
};
export type ConvertResult = { docx: Uint8Array; html: string; warnings: Warning[]; title: string; stats: { words: number; sections: number; equations: number; figures: number; tables: number; citations: number; footnotes: number; images: number; mathOk: number; mathFailed: number } };

class Gen {
  body: string[] = [];
  links: string[] = []; media: { name: string; bytes: Uint8Array; ext: string }[] = []; footnotes: string[] = [];
  nums: string[] = []; nextNum = 2; bm = 0; docPr = 0; hasToc = false;
  fnMap = new Map<string, HNode>(); fnDone = new Set<string>(); bmNames = new Set<string>();
  mathOk = 0; mathFailed = 0; imgUsed = 0; warn: string[] = [];
  images: Record<string, Uint8Array>; tocEntries: { level: number; text: string }[];
  constructor(images: Record<string, Uint8Array>, tocEntries: { level: number; text: string }[]) { this.images = images; this.tocEntries = tocEntries; }

  // ---- run properties and runs
  rpr(r: Rp): string {
    let s = '';
    if (r.mono) s += '<w:rStyle w:val="Code"/>';
    if (r.b) s += '<w:b/>'; if (r.i) s += '<w:i/>'; if (r.sc) s += '<w:smallCaps/>'; if (r.strike) s += '<w:strike/>';
    if (r.color) s += `<w:color w:val="${r.color}"/>`;
    if (r.sz) s += `<w:sz w:val="${r.sz}"/><w:szCs w:val="${r.sz}"/>`;
    if (r.u) s += '<w:u w:val="single"/>';
    if (r.sup) s += '<w:vertAlign w:val="superscript"/>'; else if (r.sub) s += '<w:vertAlign w:val="subscript"/>';
    return s ? `<w:rPr>${s}</w:rPr>` : '';
  }
  run(t: string, r: Rp): string { return t === '' ? '' : `<w:r>${this.rpr(r)}<w:t xml:space="preserve">${xe(t)}</w:t></w:r>`; }
  bmName(key: string) { return ('b_' + key.replace(/[^A-Za-z0-9]+/g, '_')).slice(0, 38); }
  bookmark(key: string): string { const name = this.bmName(key); if (this.bmNames.has(name)) return ''; this.bmNames.add(name); const id = ++this.bm; return `<w:bookmarkStart w:id="${id}" w:name="${name}"/><w:bookmarkEnd w:id="${id}"/>`; }

  // ---- inline content
  inl(n: HNode, rp: Rp, p: Para) {
    if (n.tag === '#text') {
      const t = (n.text ?? '').replace(/[ \t\r\n]+/g, ' ');
      if (!t) return; if (t.trim() || t.includes(' ')) p.any = true;
      if (!p.any && t === ' ') return;
      p.x.push(this.run(t, rp)); return;
    }
    const k = (r: Rp) => n.kids.forEach((c) => this.inl(c, r, p));
    switch (n.tag) {
      case 'b': case 'strong': return k({ ...rp, b: true });
      case 'i': case 'em': case 'cite': return k({ ...rp, i: true });
      case 'u': return k({ ...rp, u: true });
      case 's': case 'del': return k({ ...rp, strike: true });
      case 'code': { p.any = true; if (has(n, 'lpv-err')) { this.mathFailed += 0; return k({ ...rp, mono: true, color: 'B3261E' }); } return k({ ...rp, mono: true }); }
      case 'sup': {
        if (has(n, 'lpv-fnref')) { const id = (n.attrs.id ?? '').replace(/^fnref/, ''); const fn = this.fnMap.get(id); if (fn) { p.any = true; p.x.push(this.footnoteRef(id, fn)); return; } }
        return k({ ...rp, sup: true, sub: false });
      }
      case 'sub': return k({ ...rp, sub: true, sup: false });
      case 'small': return k({ ...rp, sz: 18 });
      case 'br': p.x.push('<w:r><w:br/></w:r>'); return;
      case 'span': {
        if (has(n, 'lpv-sc')) return k({ ...rp, sc: true });
        if (has(n, 'lpv-sf')) return k({ ...rp });
        if (has(n, 'lpv-and')) { p.x.push(this.run('   ', rp)); return; }
        if (has(n, 'lpv-imgph')) { p.any = true; p.x.push(this.run('[' + textOf(n).replace(/\s*\(open this file[^)]*\)\s*/, '').trim() + ']', { ...rp, i: true, color: '8A5300' })); return; }
        if (has(n, 'lpv-qed')) { p.any = true; p.x.push(this.run('∎', { ...rp, i: false })); return; }
        const col = /color:\s*#?([0-9a-fA-F]{6})/.exec(n.attrs.style ?? ''); return k(col ? { ...rp, color: col[1].toUpperCase() } : rp);
      }
      case 'a': {
        const href = n.attrs.href ?? '';
        if (!href && n.attrs.id) { const bm = this.bookmark(n.attrs.id); if (bm) p.x.push(bm); return; }
        if (href.startsWith('#')) { const sub: Para = { x: [], any: false }; n.kids.forEach((c) => this.inl(c, rp, sub)); if (sub.any) p.any = true; p.x.push(`<w:hyperlink w:anchor="${this.bmName(href.slice(1))}" w:history="1">${sub.x.join('')}</w:hyperlink>`); return; }
        if (/^(https?:|mailto:)/i.test(href)) { this.links.push(href); const id = 'rLink' + this.links.length; const sub: Para = { x: [], any: false }; n.kids.forEach((c) => this.inl(c, { ...rp, color: '0563C1', u: true }, sub)); if (sub.any) p.any = true; p.x.push(`<w:hyperlink r:id="${id}" w:history="1">${sub.x.join('')}</w:hyperlink>`); return; }
        return k(rp);
      }
      case 'lwm': {
        const tex = n.attrs['data-t'] ?? ''; p.any = true;
        p.x.push(`<m:oMath>${this.omml(tex)}</m:oMath>`); return;
      }
      case 'img': { const x = this.image(n); if (x) { p.any = true; p.x.push(x); } return; }
      default: return k(rp);
    }
  }
  omml(tex: string): string {
    try { const x = texToOmml(tex.replace(/\\tag\*?\{[^{}]*\}/g, '')); this.mathOk++; return x; }
    catch { this.mathFailed++; return mrun(tex, { nor: true }); }
  }
  footnoteRef(id: string, fn: HNode): string {
    if (!this.fnDone.has(id)) {
      this.fnDone.add(id);
      const p: Para = { x: [], any: false }; const kids = fn.kids.slice(); if (kids[0] && kids[0].tag === 'sup') kids.shift();
      kids.forEach((c) => this.inl(c, {}, p));
      this.footnotes.push(`<w:footnote w:id="${id}"><w:p><w:pPr><w:pStyle w:val="FootnoteText"/></w:pPr><w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteRef/></w:r>${this.run(' ', {})}${p.x.join('')}</w:p></w:footnote>`);
    }
    return `<w:r><w:rPr><w:rStyle w:val="FootnoteReference"/></w:rPr><w:footnoteReference w:id="${id}"/></w:r>`;
  }
  image(n: HNode): string {
    const src = n.attrs.src ?? ''; if (!src.startsWith('lwimg:')) return '';
    const name = src.slice(6), bytes = this.images[name]; if (!bytes) return '';
    const sz = imageSize(bytes); if (!sz || !sz.w || !sz.h) return '';
    let cx = sz.w * 9525, st = n.attrs.style ?? '';
    const pc = /(?:^|;)\s*width:\s*([\d.]+)%/.exec(st), px = /(?:^|;)\s*width:\s*([\d.]+)px/.exec(st);
    if (pc) cx = Math.round(EMU_W * parseFloat(pc[1]) / 100); else if (px) cx = Math.round(parseFloat(px[1]) * 9525);
    cx = Math.min(cx, EMU_W); const cy = Math.round(cx * sz.h / sz.w);
    let ix = this.media.findIndex((m) => m.name === name); if (ix < 0) { this.media.push({ name, bytes, ext: sz.ext }); ix = this.media.length - 1; }
    this.imgUsed++; const id = ++this.docPr;
    return `<w:r><w:drawing><wp:inline distT="0" distB="0" distL="0" distR="0"><wp:extent cx="${cx}" cy="${cy}"/><wp:docPr id="${id}" name="Picture ${id}" descr="${xe(name.split('/').pop() ?? '')}"/><wp:cNvGraphicFramePr><a:graphicFrameLocks noChangeAspect="1"/></wp:cNvGraphicFramePr><a:graphic><a:graphicData uri="http://schemas.openxmlformats.org/drawingml/2006/picture"><pic:pic><pic:nvPicPr><pic:cNvPr id="${id}" name="${xe(name.split('/').pop() ?? '')}"/><pic:cNvPicPr/></pic:nvPicPr><pic:blipFill><a:blip r:embed="rImg${ix + 1}"/><a:stretch><a:fillRect/></a:stretch></pic:blipFill><pic:spPr><a:xfrm><a:off x="0" y="0"/><a:ext cx="${cx}" cy="${cy}"/></a:xfrm><a:prstGeom prst="rect"><a:avLst/></a:prstGeom></pic:spPr></pic:pic></a:graphicData></a:graphic></wp:inline></w:drawing></w:r>`;
  }

  // ---- paragraphs
  ppr(pc: Pc, extra = ''): string {
    let s = '';
    if (pc.style) s += `<w:pStyle w:val="${pc.style}"/>`;
    if (pc.keepNext) s += '<w:keepNext/>';
    if (pc.num) s += `<w:numPr><w:ilvl w:val="${Math.min(3, pc.num.lvl)}"/><w:numId w:val="${pc.num.id}"/></w:numPr>`;
    s += extra;
    if (pc.after !== undefined) s += `<w:spacing w:after="${pc.after}"/>`;
    if (pc.indL !== undefined || pc.indR !== undefined || pc.hang !== undefined) s += `<w:ind${pc.indL !== undefined ? ` w:left="${pc.indL}"` : ''}${pc.indR !== undefined ? ` w:right="${pc.indR}"` : ''}${pc.hang ? ` w:hanging="${pc.hang}"` : ''}/>`;
    if (pc.jc) s += `<w:jc w:val="${pc.jc}"/>`;
    return s ? `<w:pPr>${s}</w:pPr>` : '';
  }
  emit(out: string[], p: Para, pc: Pc, force = false) { if (!p.any && !force) return; out.push(`<w:p>${this.ppr(pc)}${p.x.join('')}</w:p>`); }

  isBlock(n: HNode): boolean {
    if (n.tag === 'lwm') return false;
    return ['p', 'div', 'ul', 'ol', 'dl', 'table', 'figure', 'figcaption', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'pre', 'blockquote', 'nav', 'section', 'header', 'hr', 'li', 'dt', 'dd'].includes(n.tag);
  }
  /** Children of a block: inline runs gather into paragraphs, block children are written between them. */
  container(kids: HNode[], pc: Pc, out: string[]) {
    let p: Para = { x: [], any: false }, cur = pc;
    const flush = () => { this.emit(out, p, cur); if (p.any) cur = cur.num ? { ...cur, num: undefined, indL: 720 + 360 * ((cur.listDepth ?? 0) + 1) - 360, hang: 0 } : cur; p = { x: [], any: false }; };
    for (const n of kids) {
      if (n.tag !== '#text' && this.isBlock(n)) { flush(); this.block(n, cur, out); } else this.inl(n, pc.rp ?? {}, p);
    }
    flush();
  }
  block(n: HNode, pc: Pc, out: string[]) {
    switch (n.tag) {
      case 'p': return this.container(n.kids, pc, out);
      case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6': return this.heading(n, pc, out);
      case 'ul': case 'ol': return has(n, 'lpv-bib') ? this.bibList(n, out) : this.list(n, pc, out);
      case 'dl': {
        for (const c of n.kids) {
          if (c.tag === 'dt') this.container(c.kids, { ...pc, keepNext: true, rp: { ...pc.rp, b: true }, after: 40 }, out);
          else if (c.tag === 'dd') this.container(c.kids, { ...pc, indL: 720 }, out);
        } return;
      }
      case 'table': return this.tbl(n, out);
      case 'figure': {
        const tabfloat = has(n, 'lpv-tabfloat');
        const kids = n.kids;
        const fc = kids.filter((c) => c.tag === 'figcaption'), rest = kids.filter((c) => c.tag !== 'figcaption');
        const cap = () => fc.forEach((c) => this.container(c.kids, { style: 'Caption', keepNext: tabfloat, jc: tabfloat ? undefined : 'center' }, out));
        if (tabfloat) { cap(); this.container(rest, { ...pc }, out); out.push('<w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>'); }
        else { this.container(rest, { ...pc, jc: 'center', keepNext: fc.length > 0 }, out); cap(); }
        return;
      }
      case 'figcaption': return this.container(n.kids, { style: 'Caption' }, out);
      case 'pre': { const lines = textOf(n).replace(/\n$/, '').split('\n'); for (const l of lines) out.push(`<w:p><w:pPr><w:pStyle w:val="CodeBlock"/></w:pPr><w:r><w:t xml:space="preserve">${xe(l)}</w:t></w:r></w:p>`); return; }
      case 'blockquote': return this.container(n.kids, { ...pc, style: 'Quote' }, out);
      case 'nav': return this.toc(out);
      case 'hr': return;
      case 'li': case 'dt': case 'dd': case 'section': case 'header': return this.container(n.kids, pc, out);
      case 'div': return this.div(n, pc, out);
      default: return this.container(n.kids, pc, out);
    }
  }
  div(n: HNode, pc: Pc, out: string[]) {
    if (has(n, 'lpv-fns') || has(n, 'lpv-fn')) return;
    if (has(n, 'lpv-pb')) { out.push('<w:p><w:r><w:br w:type="page"/></w:r></w:p>'); return; }
    if (has(n, 'lpv-eq') || has(n, 'lpv-dm')) return this.equation(n, out);
    if (has(n, 'lpv-abs-t')) return this.container(n.kids, { style: 'AbstractTitle', jc: 'center', keepNext: true }, out);
    if (has(n, 'lpv-abstract')) return this.container(n.kids, { ...pc, style: pc.style ?? 'Abstract' }, out);
    if (has(n, 'lpv-author')) return this.container(n.kids, { style: 'Author' }, out);
    if (has(n, 'lpv-date')) return this.container(n.kids, { style: 'Date' }, out);
    if (has(n, 'lpv-center')) return this.container(n.kids, { ...pc, jc: 'center' }, out);
    if (has(n, 'lpv-right')) return this.container(n.kids, { ...pc, jc: 'right' }, out);
    if (has(n, 'lpv-quote')) return this.container(n.kids, { ...pc, style: 'Quote' }, out);
    if (has(n, 'lpv-small')) return this.container(n.kids, { ...pc, rp: { ...pc.rp, sz: 18 } }, out);
    if (has(n, 'lpv-thm')) return this.container(n.kids, { ...pc, style: 'Theorem', rp: { ...pc.rp, i: has(n, 'lpv-it') } }, out);
    if (has(n, 'lpv-proof')) return this.container(n.kids, { ...pc, style: 'Proof' }, out);
    return this.container(n.kids, pc, out);
  }
  equation(n: HNode, out: string[]) {
    const m = this.findMath(n); if (!m) return this.container(n.kids, {}, out);
    const tex = m.attrs['data-t'] ?? '';
    const tags = [...tex.matchAll(/\\tag\*?\{([^{}]*)\}/g)].map((x) => x[1]);
    const multi = /\\begin\{(align|gather|alignat|flalign|multline)\*?\}/.test(tex);
    const anchors: string[] = []; const walk = (x: HNode) => { if (x.tag === 'a' && !x.attrs.href && x.attrs.id) { const b = this.bookmark(x.attrs.id); if (b) anchors.push(b); } x.kids.forEach(walk); }; walk(n);
    if (multi) {
      let t = tex; for (const g of tags) t = t.replace(/\\tag\*?\{[^{}]*\}/, `\\qquad\\text{(${g})}`);
      out.push(`<w:p><w:pPr><w:jc w:val="center"/></w:pPr>${anchors.join('')}<m:oMathPara><m:oMathParaPr><m:jc m:val="center"/></m:oMathParaPr><m:oMath>${this.omml(t)}</m:oMath></m:oMathPara></w:p>`);
    } else if (tags.length) {
      out.push(`<w:p><w:pPr><w:tabs><w:tab w:val="center" w:pos="${TW / 2}"/><w:tab w:val="right" w:pos="${TW}"/></w:tabs></w:pPr>${anchors.join('')}<w:r><w:tab/></w:r><m:oMath>${this.omml(tex)}</m:oMath><w:r><w:tab/></w:r>${this.run('(' + tags[0] + ')', {})}</w:p>`);
    } else {
      out.push(`<w:p>${anchors.length ? '<w:pPr><w:jc w:val="center"/></w:pPr>' : ''}${anchors.join('')}<m:oMathPara><m:oMathParaPr><m:jc m:val="center"/></m:oMathParaPr><m:oMath>${this.omml(tex)}</m:oMath></m:oMathPara></w:p>`);
    }
  }
  findMath(n: HNode): HNode | null { if (n.tag === 'lwm') return n; for (const c of n.kids) { const f = this.findMath(c); if (f) return f; } return null; }
  heading(n: HNode, pc: Pc, out: string[]) {
    const lvl = n.tag === 'h1' ? 0 : Math.min(6, Math.max(1, +n.tag[1] - 1));
    const p: Para = { x: [], any: false };
    for (const c of n.kids) {
      if (c.tag === 'span' && has(c, 'lpv-num')) { p.any = true; p.x.push(this.run(textOf(c) + ' ', {})); continue; }
      this.inl(c, {}, p);
    }
    if (n.attrs.id) { /* section ids are not link targets */ }
    out.push(`<w:p><w:pPr><w:pStyle w:val="${lvl === 0 ? 'Title' : 'Heading' + lvl}"/></w:pPr>${p.x.join('')}</w:p>`);
    void pc;
  }
  list(n: HNode, pc: Pc, out: string[]) {
    const depth = (pc.listDepth ?? -1) + 1, ordered = n.tag === 'ol';
    let id = 1;
    if (ordered) { id = this.nextNum++; this.nums.push(`<w:num w:numId="${id}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="1"/></w:lvlOverride></w:num>`); }
    for (const li of n.kids) {
      if (li.tag !== 'li') continue;
      const lab = has(li, 'lpv-lab');
      const ipc: Pc = lab ? { style: 'ListParagraph', indL: 720 + 360 * depth, listDepth: depth } : { style: 'ListParagraph', num: { id, lvl: depth }, listDepth: depth };
      const kids = li.kids.slice();
      if (lab) { const ix = kids.findIndex((c) => c.tag === 'span' && has(c, 'lpv-ilab')); if (ix >= 0) kids[ix] = { tag: 'b', attrs: {}, kids: kids[ix].kids }; }
      for (const c of li.kids) if (c.tag === 'a' && c.attrs.id && !c.attrs.href) { const bm = this.bookmark(c.attrs.id); void bm; }
      this.container(kids, ipc, out);
    }
  }
  bibList(n: HNode, out: string[]) {
    for (const li of n.kids) {
      if (li.tag !== 'li') continue;
      const p: Para = { x: [], any: false };
      if (li.attrs.id) { const bm = this.bookmark(li.attrs.id); if (bm) p.x.push(bm); }
      li.kids.forEach((c) => this.inl(c, {}, p));
      out.push(`<w:p><w:pPr><w:pStyle w:val="Bibliography"/></w:pPr>${p.x.join('')}</w:p>`);
    }
  }
  toc(out: string[]) {
    this.hasToc = true;
    out.push('<w:p><w:pPr><w:pStyle w:val="TOCHeading"/></w:pPr><w:r><w:t>Contents</w:t></w:r></w:p>');
    const e = this.tocEntries.length ? this.tocEntries : [{ level: 1, text: 'Right-click here and choose Update Field to build the contents.' }];
    e.forEach((t, i) => {
      const first = i === 0, last = i === e.length - 1;
      out.push(`<w:p><w:pPr><w:pStyle w:val="TOC${Math.min(3, t.level)}"/></w:pPr>${first ? '<w:r><w:fldChar w:fldCharType="begin"/></w:r><w:r><w:instrText xml:space="preserve"> TOC \\o "1-3" \\h \\z \\u </w:instrText></w:r><w:r><w:fldChar w:fldCharType="separate"/></w:r>' : ''}${this.run(t.text, {})}${last ? '<w:r><w:fldChar w:fldCharType="end"/></w:r>' : ''}</w:p>`);
    });
  }
  tbl(n: HNode, out: string[]) {
    const rows = n.kids.filter((r) => r.tag === 'tr');
    if (!rows.length) return;
    const ncol = Math.max(1, ...rows.map((r) => r.kids.reduce((s, c) => s + (parseInt(c.attrs.colspan ?? '1', 10) || 1), 0)));
    const w = Math.floor(TW / ncol);
    const bd = (css: string, side: string) => { const m = new RegExp(`border-${side}:\\s*([\\d.]+)px`).exec(css); return m ? `<w:${side === 'left' ? 'left' : side} w:val="single" w:sz="${Math.max(4, Math.round(parseFloat(m[1]) * 3))}" w:space="0" w:color="000000"/>` : ''; };
    let x = `<w:tbl><w:tblPr><w:tblStyle w:val="LatexTable"/><w:tblW w:w="${w * ncol}" w:type="dxa"/><w:jc w:val="center"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${Array.from({ length: ncol }, () => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`;
    for (const r of rows) {
      x += '<w:tr><w:trPr><w:cantSplit/></w:trPr>';
      for (const c of r.kids) {
        if (c.tag !== 'td' && c.tag !== 'th') continue;
        const span = parseInt(c.attrs.colspan ?? '1', 10) || 1, css = c.attrs.style ?? '';
        const jc = /text-align:\s*right/.test(css) ? 'right' : /text-align:\s*center/.test(css) ? 'center' : 'left';
        const borders = bd(css, 'top') + bd(css, 'left') + bd(css, 'bottom') + bd(css, 'right');
        const cell: string[] = []; this.container(c.kids, { jc: jc === 'left' ? undefined : jc, after: 0 }, cell);
        if (!cell.length) cell.push('<w:p><w:pPr><w:spacing w:after="0"/></w:pPr></w:p>');
        x += `<w:tc><w:tcPr><w:tcW w:w="${w * span}" w:type="dxa"/>${span > 1 ? `<w:gridSpan w:val="${span}"/>` : ''}${borders ? `<w:tcBorders>${borders}</w:tcBorders>` : ''}</w:tcPr>${cell.join('')}</w:tc>`;
      }
      x += '</w:tr>';
    }
    out.push(x + '</w:tbl><w:p><w:pPr><w:spacing w:after="60"/></w:pPr></w:p>');
  }
}

function styles(): string {
  const H = [[16, 360], [13, 240], [12, 200], [11, 160], [11, 120], [11, 120]];
  const hs = H.map(([sz, before], k) => `<w:style w:type="paragraph" w:styleId="Heading${k + 1}"><w:name w:val="heading ${k + 1}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:keepLines/><w:spacing w:before="${before}" w:after="80"/><w:outlineLvl w:val="${k}"/></w:pPr><w:rPr><w:b/>${k > 2 ? '<w:i/>' : ''}<w:sz w:val="${sz * 2}"/><w:szCs w:val="${sz * 2}"/></w:rPr></w:style>`).join('');
  const P = (id: string, name: string, ppr: string, rpr = '', based = 'Normal') => `<w:style w:type="paragraph" w:styleId="${id}"><w:name w:val="${name}"/><w:basedOn w:val="${based}"/><w:qFormat/><w:pPr>${ppr}</w:pPr>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}</w:style>`;
  return `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-GB"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${hs}`
    + P('Title', 'Title', '<w:spacing w:before="0" w:after="160"/><w:jc w:val="center"/>', '<w:b/><w:sz w:val="40"/><w:szCs w:val="40"/>')
    + P('Author', 'Author', '<w:spacing w:after="60"/><w:jc w:val="center"/>', '<w:sz w:val="24"/><w:szCs w:val="24"/>')
    + P('Date', 'Date', '<w:spacing w:after="240"/><w:jc w:val="center"/>', '<w:color w:val="555555"/>')
    + P('AbstractTitle', 'Abstract Title', '<w:keepNext/><w:spacing w:before="120" w:after="60"/><w:jc w:val="center"/>', '<w:b/>')
    + P('Abstract', 'Abstract', '<w:ind w:left="567" w:right="567"/><w:jc w:val="both"/>', '<w:sz w:val="21"/><w:szCs w:val="21"/>')
    + P('Theorem', 'Theorem', '<w:spacing w:before="80" w:after="120"/>')
    + P('Proof', 'Proof', '<w:spacing w:after="120"/>')
    + P('Caption', 'caption', '<w:spacing w:before="60" w:after="160"/>', '<w:sz w:val="20"/><w:szCs w:val="20"/>')
    + P('Quote', 'Quote', '<w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="999999"/></w:pBdr><w:ind w:left="567"/>', '<w:i/><w:color w:val="555555"/>')
    + P('CodeBlock', 'Code Block', '<w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/>', '<w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="19"/>')
    + P('ListParagraph', 'List Paragraph', '<w:spacing w:after="40"/>')
    + P('Bibliography', 'Bibliography', '<w:spacing w:after="80"/><w:ind w:left="567" w:hanging="567"/>')
    + P('FootnoteText', 'footnote text', '<w:spacing w:after="0" w:line="240" w:lineRule="auto"/>', '<w:sz w:val="20"/><w:szCs w:val="20"/>')
    + P('TOCHeading', 'TOC Heading', '<w:keepNext/><w:spacing w:before="240" w:after="80"/>', '<w:b/><w:sz w:val="28"/><w:szCs w:val="28"/>')
    + [1, 2, 3].map((l) => P('TOC' + l, 'toc ' + l, `<w:spacing w:after="40"/><w:ind w:left="${(l - 1) * 240}"/>`)).join('')
    + `<w:style w:type="character" w:styleId="Code"><w:name w:val="Code"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:rPr></w:style>`
    + `<w:style w:type="character" w:styleId="FootnoteReference"><w:name w:val="footnote reference"/><w:rPr><w:vertAlign w:val="superscript"/></w:rPr></w:style>`
    + `<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>`
    + `<w:style w:type="table" w:styleId="LatexTable"><w:name w:val="Table Latex"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblCellMar><w:top w:w="30" w:type="dxa"/><w:left w:w="100" w:type="dxa"/><w:bottom w:w="30" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style></w:styles>`;
}

function numberingXml(extra: string[]): string {
  const bullets = ['•', '◦', '▪', '•'];
  const lvls = (fmt: (k: number) => string, fonts: boolean) => [0, 1, 2, 3].map((k) => `<w:lvl w:ilvl="${k}"><w:start w:val="1"/><w:numFmt w:val="${fmt(k)}"/><w:lvlText w:val="${fmt(k) === 'bullet' ? bullets[k] : `%${k + 1}.`}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + 360 * k}" w:hanging="360"/></w:pPr>${fonts && fmt(k) === 'bullet' ? '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/></w:rPr>' : ''}</w:lvl>`).join('');
  return `${XML}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${lvls(() => 'bullet', true)}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${lvls((k) => ['decimal', 'lowerLetter', 'lowerRoman', 'decimal'][k], false)}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${extra.join('')}</w:numbering>`;
}

// ------------------------------------------------------------------ projects (a .tex, or a zip of files)
export type Project = { main: string; tex: string; bib: string; images: Record<string, Uint8Array>; others: string[]; notes: string[] };
const norm = (p: string) => p.replace(/\\/g, '/').replace(/^\.\//, '').replace(/\/{2,}/g, '/');
const baseName = (p: string) => norm(p).split('/').pop()!;

/** Pick the main file of a project, put \input and \include files in place, and collect the .bib text and the figures. */
export function buildProject(files: Record<string, Uint8Array>, dec: (b: Uint8Array) => string, mainName?: string): Project {
  const notes: string[] = [];
  const names = Object.keys(files).filter((n) => !n.endsWith('/') && !/(^|\/)__MACOSX\//.test(n) && !/(^|\/)\.[^/]*$/.test(n)).map(norm);
  const texNames = names.filter((n) => /\.tex$/i.test(n));
  if (!texNames.length) throw new Error('There is no .tex file in that folder or zip.');
  const get = (n: string) => files[n] ?? files[Object.keys(files).find((k) => norm(k) === n) ?? ''];
  const text = new Map(texNames.map((n) => [n, dec(get(n))]));
  let main = mainName && text.has(mainName) ? mainName : '';
  if (!main) {
    const withDoc = texNames.filter((n) => /\\begin\{document\}/.test(text.get(n)!) && /\\documentclass/.test(text.get(n)!));
    const pref = (list: string[]) => list.find((n) => /(^|\/)(main|paper|manuscript|ms|article|thesis|report)\.tex$/i.test(n)) ?? list.sort((a, b) => a.split('/').length - b.split('/').length || text.get(b)!.length - text.get(a)!.length)[0];
    main = withDoc.length ? pref(withDoc) : pref(texNames.slice());
    if (withDoc.length > 1) notes.push(`More than one file has \\documentclass; using ${main}.`);
  }
  const dir = main.includes('/') ? main.slice(0, main.lastIndexOf('/') + 1) : '';
  const find = (ref: string, from: string): string | null => {
    const r = norm(ref.trim()); const cands = [r, r + '.tex'];
    for (const base of [from, dir, '']) for (const c of cands) { if (text.has(norm(base + c))) return norm(base + c); }
    const b = baseName(r).replace(/\.tex$/i, '').toLowerCase();
    return texNames.find((n) => baseName(n).replace(/\.tex$/i, '').toLowerCase() === b) ?? null;
  };
  const used = new Set([main]);
  const expand = (src: string, from: string, depth: number): string => {
    if (depth > 8) return src;
    return src.replace(/(^|[^\\])\\(input|include|subfile|import)\s*\{([^{}]+)\}(\{([^{}]+)\})?/g, (m, pre: string, cmd: string, a: string, _b: string, c?: string) => {
      const ref = cmd === 'import' && c ? a.replace(/\/?$/, '/') + c : a;
      const f = find(ref, from);
      if (!f) { notes.push(`\\${cmd}{${a}} was not found in the project, so it was left out.`); return pre; }
      used.add(f);
      const body = text.get(f)!.replace(/\r\n?/g, '\n');
      const inner = /\\begin\{document\}/.test(body) ? body.replace(/^[\s\S]*?\\begin\{document\}/, '').replace(/\\end\{document\}[\s\S]*$/, '') : body;
      return pre + '\n' + expand(inner, f.includes('/') ? f.slice(0, f.lastIndexOf('/') + 1) : '', depth + 1) + '\n';
    });
  };
  let tex = expand(text.get(main)!, dir, 0);
  const bibs = names.filter((n) => /\.bib$/i.test(n)).map((n) => dec(get(n)));
  // a ready-made .bbl (what \bibliography becomes after BibTeX) stands in when there is no .bib
  const bbl = names.find((n) => /\.bbl$/i.test(n));
  if (!bibs.length && bbl && /\\bibliography\s*\{/.test(tex)) { tex = tex.replace(/\\bibliography\s*\{[^}]*\}/, '\n' + dec(get(bbl)) + '\n'); notes.push(`The references come from ${baseName(bbl)} (the file BibTeX wrote).`); }
  const images: Record<string, Uint8Array> = {};
  for (const n of names) if (/\.(png|jpe?g|gif)$/i.test(n)) images[n] = get(n);
  const others = names.filter((n) => /\.(pdf|eps|svg|tif|tiff|ps)$/i.test(n));
  return { main, tex, bib: bibs.join('\n\n'), images, others, notes };
}

// ------------------------------------------------------------------ the conversion
const b64 = (b: Uint8Array) => { let s = ''; for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode(...b.subarray(i, i + 0x8000)); return typeof btoa === 'function' ? btoa(s) : Buffer.from(b).toString('base64'); };
const MIME: Record<string, string> = { png: 'image/png', jpeg: 'image/jpeg', gif: 'image/gif' };

export async function latexToDocx(o: ConvertOptions): Promise<ConvertResult> {
  const { zipSync, strToU8 } = await import('fflate');
  const images = o.images ?? {};
  const imgMap: Record<string, string> = {}; for (const k of Object.keys(images)) imgMap[k] = 'lwimg:' + k;
  const res = renderLatex(o.tex, {
    bib: o.bib, cite: o.cite ?? 'auto', images: imgMap,
    math: (tex, disp) => {
      texToTree(tex.replace(/\\tag\*?\{[^{}]*\}/g, '')); // throws a plain message for anything it cannot read: the engine warns and keeps the TeX as text
      let pv = ''; try { pv = o.previewMath ? o.previewMath(tex.replace(/\\tag\*?\{[^{}]*\}/g, ''), disp) : ''; } catch { /* preview only */ }
      return `<lwm data-d="${disp ? 1 : 0}" data-t="${xe(tex)}">${pv}</lwm>`;
    },
  });
  const warnings = res.warnings.map((w) => {
    const m = /^Image "(.+)" is not loaded/.exec(w.msg);
    if (m) { const b = baseName(m[1]).replace(/\.[A-Za-z0-9]+$/, '').toLowerCase(); const other = (o.otherFiles ?? []).find((f) => baseName(f).replace(/\.[A-Za-z0-9]+$/, '').toLowerCase() === b); if (other) return { line: w.line, msg: `${baseName(other)} is a ${other.split('.').pop()!.toUpperCase()} figure, which Word cannot take from here. Export it as PNG or JPEG and add that file (a placeholder is in the document).` }; return { line: w.line, msg: `Figure "${m[1]}" was not found among the images you added (a placeholder is in the document).` }; }
    return w;
  });
  const root = parseHtml(res.html);
  // footnote texts, and the contents list
  const gen = new Gen(images, []);
  const scan = (n: HNode) => { if (has(n, 'lpv-fn')) { const sup = n.kids.find((c) => c.tag === 'sup'); if (sup) gen.fnMap.set(textOf(sup).trim(), n); } n.kids.forEach(scan); };
  scan(root);
  const toc: { level: number; text: string }[] = []; const scanToc = (n: HNode) => { if (n.tag === 'nav' && has(n, 'lpv-toc')) for (const d of n.kids) if (d.tag === 'div') toc.push({ level: Math.max(1, Math.min(3, parseInt(/lpv-toc(\d)/.exec(d.attrs.class ?? '')?.[1] ?? '1', 10))), text: textOf(d).replace(/ +/g, '  ').trim() }); n.kids.forEach(scanToc); };
  scanToc(root);
  gen.tocEntries = toc;
  const out: string[] = [];
  gen.container(root.kids, {}, out);
  if (!out.length) out.push('<w:p/>');
  const title = o.title ?? res.title ?? '';
  const sect = '<w:sectPr><w:footnotePr><w:numFmt w:val="decimal"/></w:footnotePr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr>';
  const doc = `${XML}<w:document ${NS}><w:body>${out.join('')}${sect}</w:body></w:document>`;
  const fnx = `${XML}<w:footnotes ${NS}><w:footnote w:type="separator" w:id="-1"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:separator/></w:r></w:p></w:footnote><w:footnote w:type="continuationSeparator" w:id="0"><w:p><w:pPr><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:r><w:continuationSeparator/></w:r></w:p></w:footnote>${gen.footnotes.join('')}</w:footnotes>`;
  const settings = `${XML}<w:settings ${NS}>${gen.hasToc ? '<w:updateFields w:val="true"/>' : ''}<w:footnotePr><w:footnote w:id="-1"/><w:footnote w:id="0"/></w:footnotePr><m:mathPr><m:mathFont m:val="Cambria Math"/></m:mathPr></w:settings>`;
  const R = (id: string, type: string, target: string, ext = false) => `<Relationship Id="${id}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/${type}" Target="${xe(target)}"${ext ? ' TargetMode="External"' : ''}/>`;
  const rels = `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">${R('rId1', 'styles', 'styles.xml')}${R('rId2', 'numbering', 'numbering.xml')}${R('rId3', 'footnotes', 'footnotes.xml')}${R('rId4', 'settings', 'settings.xml')}${gen.links.map((u, k) => R('rLink' + (k + 1), 'hyperlink', u, true)).join('')}${gen.media.map((m, k) => R('rImg' + (k + 1), 'image', `media/image${k + 1}.${m.ext === 'jpeg' ? 'jpg' : m.ext}`)).join('')}</Relationships>`;
  const exts = [...new Set(gen.media.map((m) => m.ext))];
  const ct = `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/>${exts.map((e) => `<Default Extension="${e === 'jpeg' ? 'jpg' : e}" ContentType="${MIME[e]}"/>`).join('')}<Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/word/footnotes.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.footnotes+xml"/><Override PartName="/word/settings.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.settings+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`;
  const core = `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${xe(title)}</dc:title><dc:creator>fibub.com</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 10)}T00:00:00Z</dcterms:created></cp:coreProperties>`;
  const z: Record<string, Uint8Array> = {
    '[Content_Types].xml': strToU8(ct),
    '_rels/.rels': strToU8(`${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`),
    'word/document.xml': strToU8(doc), 'word/styles.xml': strToU8(styles()), 'word/numbering.xml': strToU8(numberingXml(gen.nums)), 'word/footnotes.xml': strToU8(fnx), 'word/settings.xml': strToU8(settings),
    'word/_rels/document.xml.rels': strToU8(rels), 'docProps/core.xml': strToU8(core),
  };
  gen.media.forEach((m, k) => { z[`word/media/image${k + 1}.${m.ext === 'jpeg' ? 'jpg' : m.ext}`] = m.bytes; });
  // the on-screen copy: real picture addresses instead of the internal ones
  let html = res.html.replace(/src="lwimg:([^"]*)"/g, (_m, nm: string) => { const key = nm.replace(/&amp;/g, '&'); const b = images[key]; const s = b && imageSize(b); return b && s ? `src="data:${MIME[s.ext]};base64,${b64(b)}"` : 'src=""'; });
  html = html.replace(/<lwm\b[^>]*>/g, (t) => (/data-d="1"/.test(t) ? '<span class="lw-m lw-d">' : '<span class="lw-m">')).replace(/<\/lwm>/g, '</span>');
  return {
    docx: zipSync(z, { level: 6 }), html, warnings, title,
    stats: { ...res.stats, images: gen.imgUsed, mathOk: gen.mathOk, mathFailed: gen.mathFailed },
  };
}
