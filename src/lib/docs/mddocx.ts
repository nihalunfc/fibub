// Markdown to a real .docx (Office Open XML), built by hand and zipped with fflate. Plain TypeScript, no DOM.
// Supports headings, paragraphs, bold, italic, strike, inline code, links, bullet and numbered lists (nested),
// block quotes, code blocks, tables and horizontal rules. Images are left as their alt text.

export type Inline = { t: string; b?: boolean; i?: boolean; s?: boolean; code?: boolean; href?: string };
export type Block =
  | { k: 'h'; level: number; runs: Inline[] }
  | { k: 'p'; runs: Inline[] }
  | { k: 'li'; ordered: boolean; depth: number; num: number; runs: Inline[] }
  | { k: 'quote'; runs: Inline[] }
  | { k: 'code'; lines: string[] }
  | { k: 'table'; head: Inline[][]; rows: Inline[][][]; align: ('l' | 'c' | 'r')[] }
  | { k: 'hr' };

export function inlines(src: string): Inline[] {
  const out: Inline[] = [];
  let s = src.replace(/!\[([^\]]*)\]\([^)]*\)/g, (_m, a) => (a ? `[image: ${a}]` : '[image]'));
  const re = /(`+)([\s\S]*?[^`])\1(?!`)|\[([^\]]+)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)|<(https?:\/\/[^>\s]+)>|\*\*\*([^*]+)\*\*\*|\*\*([^*]+)\*\*|__([^_]+)__|\*([^*\s][^*]*)\*|(?<![\p{L}\p{N}])_([^_]+)_(?![\p{L}\p{N}])|~~([^~]+)~~|\\([\\`*_{}\[\]()#+\-.!|~<>])/gu;
  let last = 0, m: RegExpExecArray | null;
  const push = (t: string, f: Partial<Inline> = {}) => { if (t) out.push({ t, ...f }); };
  while ((m = re.exec(s))) {
    push(s.slice(last, m.index)); last = m.index + m[0].length;
    if (m[2] !== undefined) push(m[2].trim(), { code: true });
    else if (m[3] !== undefined) { const href = /^(https?:\/\/|mailto:)/i.test(m[4]) ? m[4] : undefined; for (const r of inlines(m[3])) out.push(href ? { ...r, href } : r); }
    else if (m[5] !== undefined) push(m[5], { href: m[5] });
    else if (m[6] !== undefined) push(m[6], { b: true, i: true });
    else if (m[7] !== undefined || m[8] !== undefined) for (const r of inlines(m[7] ?? m[8])) out.push({ ...r, b: true });
    else if (m[9] !== undefined || m[10] !== undefined) for (const r of inlines(m[9] ?? m[10])) out.push({ ...r, i: true });
    else if (m[11] !== undefined) for (const r of inlines(m[11])) out.push({ ...r, s: true });
    else if (m[12] !== undefined) push(m[12]);
  }
  push(s.slice(last));
  return out;
}

const cells = (line: string) => line.trim().replace(/^\|/, '').replace(/\|$/, '').split(/(?<!\\)\|/).map((c) => c.trim().replace(/\\\|/g, '|'));

export function parse(md: string): Block[] {
  const lines = md.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').split('\n');
  const out: Block[] = [];
  let i = 0, para: string[] = [];
  const flush = () => { if (para.length) { out.push({ k: 'p', runs: inlines(para.join(' ')) }); para = []; } };
  while (i < lines.length) {
    const line = lines[i];
    let m: RegExpMatchArray | null;
    if (/^\s*(```|~~~)/.test(line)) {
      flush(); const fence = line.trim().slice(0, 3), body: string[] = []; i++;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) body.push(lines[i++]);
      i++; out.push({ k: 'code', lines: body }); continue;
    }
    if (!line.trim()) { flush(); i++; continue; }
    if ((m = line.match(/^(#{1,6})\s+(.*?)\s*#*\s*$/))) { flush(); out.push({ k: 'h', level: m[1].length, runs: inlines(m[2]) }); i++; continue; }
    if (/^\s{0,3}([-*_])(\s*\1){2,}\s*$/.test(line)) { flush(); out.push({ k: 'hr' }); i++; continue; }
    if (/^\s*\|.*\|\s*$/.test(line) && i + 1 < lines.length && /^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/.test(lines[i + 1]) && lines[i + 1].includes('-')) {
      flush(); const head = cells(line), al = cells(lines[i + 1]).map((c) => (c.startsWith(':') && c.endsWith(':') ? 'c' : c.endsWith(':') ? 'r' : 'l') as 'l' | 'c' | 'r');
      i += 2; const rows: Inline[][][] = [];
      while (i < lines.length && /^\s*\|.*\|\s*$/.test(lines[i])) { const c = cells(lines[i]); rows.push(head.map((_, j) => inlines(c[j] ?? ''))); i++; }
      out.push({ k: 'table', head: head.map((h) => inlines(h)), rows, align: head.map((_, j) => al[j] ?? 'l') }); continue;
    }
    if ((m = line.match(/^\s*>\s?(.*)$/))) {
      flush(); const q = [m[1]]; i++;
      while (i < lines.length && /^\s*>/.test(lines[i])) q.push(lines[i++].replace(/^\s*>\s?/, ''));
      out.push({ k: 'quote', runs: inlines(q.join(' ')) }); continue;
    }
    if ((m = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/))) {
      flush();
      const depth = Math.min(3, Math.floor(m[1].length / 2));
      const ordered = /\d/.test(m[2]);
      let text = m[3]; i++;
      while (i < lines.length && lines[i].trim() && /^\s{2,}\S/.test(lines[i]) && !/^\s*([-*+]|\d+[.)])\s+/.test(lines[i])) text += ' ' + lines[i++].trim();
      out.push({ k: 'li', ordered, depth, num: ordered ? parseInt(m[2], 10) : 0, runs: inlines(text.replace(/^\[[ xX]\]\s+/, (t) => (/[xX]/.test(t) ? '☑ ' : '☐ '))) }); continue;
    }
    para.push(line.trim()); i++;
  }
  flush();
  return out;
}

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]!).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f￾￿]/g, '');
const XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>\n';
const NS = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"';
const TW = 9026; // A4 text width with 2.54 cm margins, in twentieths of a point

export function docxParts(md: string, title = ''): Record<string, string> {
  const blocks = parse(md);
  const links: string[] = [];
  const run = (r: Inline, extra = '') => {
    const pr = (r.b ? '<w:b/>' : '') + (r.i ? '<w:i/>' : '') + (r.s ? '<w:strike/>' : '') + (r.code ? '<w:rStyle w:val="Code"/>' : '') + (r.href ? '<w:rStyle w:val="Hyperlink"/>' : '') + extra;
    const x = `<w:r>${pr ? `<w:rPr>${pr}</w:rPr>` : ''}<w:t xml:space="preserve">${esc(r.t)}</w:t></w:r>`;
    if (!r.href) return x;
    links.push(r.href); return `<w:hyperlink r:id="rLink${links.length}">${x}</w:hyperlink>`;
  };
  const runs = (rs: Inline[], extra = '') => rs.map((r) => run(r, extra)).join('');
  let body = '';
  const numIds = new Map<number, number>(); // ordered list restarts: one num instance per list
  let nextNum = 2, prevOrdered = false;
  let curNum = 2;
  const nums: string[] = [];
  for (const b of blocks) {
    if (b.k !== 'li') prevOrdered = false;
    switch (b.k) {
      case 'h': body += `<w:p><w:pPr><w:pStyle w:val="Heading${Math.min(6, b.level)}"/></w:pPr>${runs(b.runs)}</w:p>`; break;
      case 'p': body += `<w:p>${runs(b.runs)}</w:p>`; break;
      case 'quote': body += `<w:p><w:pPr><w:pStyle w:val="Quote"/></w:pPr>${runs(b.runs)}</w:p>`; break;
      case 'hr': body += '<w:p><w:pPr><w:pBdr><w:bottom w:val="single" w:sz="6" w:space="1" w:color="999999"/></w:pBdr></w:pPr></w:p>'; break;
      case 'code': body += (b.lines.length ? b.lines : ['']).map((l, j, a) => `<w:p><w:pPr><w:pStyle w:val="CodeBlock"/>${j < a.length - 1 ? '<w:contextualSpacing/>' : ''}</w:pPr><w:r><w:t xml:space="preserve">${esc(l)}</w:t></w:r></w:p>`).join(''); break;
      case 'li': {
        let id = 1;
        if (b.ordered) { if (!prevOrdered || b.depth === 0 && b.num === 1) { curNum = nextNum++; nums.push(`<w:num w:numId="${curNum}"><w:abstractNumId w:val="1"/><w:lvlOverride w:ilvl="0"><w:startOverride w:val="${Math.max(1, b.num)}"/></w:lvlOverride></w:num>`); } id = curNum; prevOrdered = true; }
        else prevOrdered = false;
        body += `<w:p><w:pPr><w:pStyle w:val="ListParagraph"/><w:numPr><w:ilvl w:val="${b.depth}"/><w:numId w:val="${id}"/></w:numPr></w:pPr>${runs(b.runs)}</w:p>`; break;
      }
      case 'table': {
        const n = b.head.length, w = Math.floor(TW / Math.max(1, n));
        const cell = (rs: Inline[], j: number, head: boolean) => `<w:tc><w:tcPr><w:tcW w:w="${w}" w:type="dxa"/>${head ? '<w:shd w:val="clear" w:color="auto" w:fill="EEEEEE"/>' : ''}</w:tcPr><w:p><w:pPr><w:spacing w:after="0"/>${b.align[j] === 'r' ? '<w:jc w:val="right"/>' : b.align[j] === 'c' ? '<w:jc w:val="center"/>' : ''}</w:pPr>${runs(rs, head ? '<w:b/>' : '')}</w:p></w:tc>`;
        body += `<w:tbl><w:tblPr><w:tblStyle w:val="TableGrid"/><w:tblW w:w="${w * n}" w:type="dxa"/><w:tblLayout w:type="fixed"/></w:tblPr><w:tblGrid>${b.head.map(() => `<w:gridCol w:w="${w}"/>`).join('')}</w:tblGrid>`
          + `<w:tr><w:trPr><w:tblHeader/></w:trPr>${b.head.map((h, j) => cell(h, j, true)).join('')}</w:tr>`
          + b.rows.map((r) => `<w:tr>${r.map((c, j) => cell(c, j, false)).join('')}</w:tr>`).join('') + '</w:tbl><w:p/>'; break;
      }
    }
  }
  if (!body) body = '<w:p/>';
  void numIds;
  const doc = `${XML}<w:document ${NS}><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1440" w:right="1440" w:bottom="1440" w:left="1440" w:header="720" w:footer="720" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const hs = [28, 20, 16, 14, 12, 11].map((sz, k) => `<w:style w:type="paragraph" w:styleId="Heading${k + 1}"><w:name w:val="heading ${k + 1}"/><w:basedOn w:val="Normal"/><w:next w:val="Normal"/><w:qFormat/><w:pPr><w:keepNext/><w:spacing w:before="${k ? 200 : 360}" w:after="80"/><w:outlineLvl w:val="${k}"/></w:pPr><w:rPr><w:b/><w:sz w:val="${sz * 2}"/><w:szCs w:val="${sz * 2}"/></w:rPr></w:style>`).join('');
  const styles = `${XML}<w:styles ${NS}><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Calibri" w:hAnsi="Calibri" w:cs="Calibri" w:eastAsia="Calibri"/><w:sz w:val="22"/><w:szCs w:val="22"/><w:lang w:val="en-US"/></w:rPr></w:rPrDefault><w:pPrDefault><w:pPr><w:spacing w:after="120" w:line="276" w:lineRule="auto"/></w:pPr></w:pPrDefault></w:docDefaults>`
    + `<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/><w:qFormat/></w:style>${hs}`
    + `<w:style w:type="paragraph" w:styleId="ListParagraph"><w:name w:val="List Paragraph"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:spacing w:after="40"/><w:contextualSpacing/></w:pPr></w:style>`
    + `<w:style w:type="paragraph" w:styleId="Quote"><w:name w:val="Quote"/><w:basedOn w:val="Normal"/><w:qFormat/><w:pPr><w:pBdr><w:left w:val="single" w:sz="18" w:space="8" w:color="999999"/></w:pBdr><w:ind w:left="567"/></w:pPr><w:rPr><w:i/><w:color w:val="555555"/></w:rPr></w:style>`
    + `<w:style w:type="paragraph" w:styleId="CodeBlock"><w:name w:val="Code Block"/><w:basedOn w:val="Normal"/><w:pPr><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/><w:spacing w:after="0" w:line="240" w:lineRule="auto"/></w:pPr><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:sz w:val="19"/></w:rPr></w:style>`
    + `<w:style w:type="character" w:styleId="Code"><w:name w:val="Code"/><w:rPr><w:rFonts w:ascii="Consolas" w:hAnsi="Consolas" w:cs="Consolas"/><w:shd w:val="clear" w:color="auto" w:fill="F2F2F2"/></w:rPr></w:style>`
    + `<w:style w:type="character" w:styleId="Hyperlink"><w:name w:val="Hyperlink"/><w:rPr><w:color w:val="0563C1"/><w:u w:val="single"/></w:rPr></w:style>`
    + `<w:style w:type="table" w:default="1" w:styleId="TableNormal"><w:name w:val="Normal Table"/><w:tblPr><w:tblCellMar><w:top w:w="0" w:type="dxa"/><w:left w:w="108" w:type="dxa"/><w:bottom w:w="0" w:type="dxa"/><w:right w:w="108" w:type="dxa"/></w:tblCellMar></w:tblPr></w:style>`
    + `<w:style w:type="table" w:styleId="TableGrid"><w:name w:val="Table Grid"/><w:basedOn w:val="TableNormal"/><w:tblPr><w:tblBorders><w:top w:val="single" w:sz="4" w:color="999999"/><w:left w:val="single" w:sz="4" w:color="999999"/><w:bottom w:val="single" w:sz="4" w:color="999999"/><w:right w:val="single" w:sz="4" w:color="999999"/><w:insideH w:val="single" w:sz="4" w:color="999999"/><w:insideV w:val="single" w:sz="4" w:color="999999"/></w:tblBorders></w:tblPr></w:style></w:styles>`;
  const bullets = ['•', '◦', '▪', '•'];
  const lvls = (fmt: (k: number) => string, fonts: boolean) => [0, 1, 2, 3].map((k) => `<w:lvl w:ilvl="${k}"><w:start w:val="1"/><w:numFmt w:val="${fmt(k)}"/><w:lvlText w:val="${fmt(k) === 'bullet' ? bullets[k] : `%${k + 1}.`}"/><w:lvlJc w:val="left"/><w:pPr><w:ind w:left="${720 + 360 * k}" w:hanging="360"/></w:pPr>${fonts && fmt(k) === 'bullet' ? '<w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:cs="Arial"/></w:rPr>' : ''}</w:lvl>`).join('');
  const numbering = `${XML}<w:numbering ${NS}><w:abstractNum w:abstractNumId="0"><w:multiLevelType w:val="hybridMultilevel"/>${lvls(() => 'bullet', true)}</w:abstractNum><w:abstractNum w:abstractNumId="1"><w:multiLevelType w:val="hybridMultilevel"/>${lvls((k) => ['decimal', 'lowerLetter', 'lowerRoman', 'decimal'][k], false)}</w:abstractNum><w:num w:numId="1"><w:abstractNumId w:val="0"/></w:num>${nums.join('')}</w:numbering>`;
  const rels = `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/numbering" Target="numbering.xml"/>${links.map((u, k) => `<Relationship Id="rLink${k + 1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/hyperlink" Target="${esc(u)}" TargetMode="External"/>`).join('')}</Relationships>`;
  const core = `${XML}<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"><dc:title>${esc(title)}</dc:title><dc:creator>fibub.com</dc:creator><dcterms:created xsi:type="dcterms:W3CDTF">${new Date().toISOString().slice(0, 10)}T00:00:00Z</dcterms:created></cp:coreProperties>`;
  return {
    '[Content_Types].xml': `${XML}<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/><Override PartName="/word/numbering.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.numbering+xml"/><Override PartName="/docProps/core.xml" ContentType="application/vnd.openxmlformats-package.core-properties+xml"/></Types>`,
    '_rels/.rels': `${XML}<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/><Relationship Id="rId2" Type="http://schemas.openxmlformats.org/package/2006/relationships/metadata/core-properties" Target="docProps/core.xml"/></Relationships>`,
    'word/_rels/document.xml.rels': rels, 'word/document.xml': doc, 'word/styles.xml': styles, 'word/numbering.xml': numbering, 'docProps/core.xml': core,
  };
}

export async function markdownToDocx(md: string, title = ''): Promise<Uint8Array> {
  const { zipSync, strToU8 } = await import('fflate');
  const parts = docxParts(md, title), z: Record<string, Uint8Array> = {};
  for (const [k, v] of Object.entries(parts)) z[k] = strToU8(v);
  return zipSync(z, { level: 6 });
}
