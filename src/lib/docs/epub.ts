// Read an EPUB in the browser: unzip (fflate), read the OPF spine and contents, and turn each chapter into safe HTML.
// Scripts, styles, forms, frames and anything that would load from the web are removed. Needs a DOM (DOMParser).
// Books with DRM are refused: fibub never removes copy protection.
import { unzipSync, strFromU8 } from 'fflate';

export class EpubError extends Error {}
export type TocItem = { label: string; index: number; frag: string; depth: number };
export type Book = { title: string; author: string; lang: string; chapters: { path: string; title: string }[]; toc: TocItem[]; files: Record<string, Uint8Array>; cover?: string };

const MAX_BYTES = 200 * 1024 * 1024;
const FONT_EXT = /\.(ttf|otf|woff2?|eot)$/i;
const OBFUSCATION = ['http://www.idpf.org/2008/embedding', 'http://ns.adobe.com/pdf/enc#RC'];

/** Join a relative address to the folder of `base`, resolving "." and "..", and dropping any #fragment. */
export function resolvePath(base: string, rel: string): { path: string; frag: string } {
  let [p, frag = ''] = rel.split('#');
  try { p = decodeURIComponent(p); } catch { /* keep as is */ }
  const parts = (p.startsWith('/') ? p.slice(1) : base.split('/').slice(0, -1).join('/') + '/' + p).split('/'), out: string[] = [];
  for (const s of parts) { if (!s || s === '.') continue; if (s === '..') out.pop(); else out.push(s); }
  return { path: out.join('/'), frag: (() => { try { return decodeURIComponent(frag); } catch { return frag; } })() };
}

const xml = (s: string, mime: DOMParserSupportedType = 'application/xml') => new DOMParser().parseFromString(s, mime);
const first = (d: Document | Element, tag: string) => d.getElementsByTagNameNS('*', tag)[0] as Element | undefined;
const all = (d: Document | Element, tag: string) => Array.from(d.getElementsByTagNameNS('*', tag)) as Element[];
const text = (s?: Element | null) => (s?.textContent ?? '').replace(/\s+/g, ' ').trim();

export function parseEpub(bytes: Uint8Array): Book {
  if (bytes.length > MAX_BYTES) throw new EpubError('This file is very large (over 200 MB). Try a smaller book.');
  let files: Record<string, Uint8Array>;
  try { files = unzipSync(bytes, { filter: (f) => !FONT_EXT.test(f.name) && f.originalSize < 60 * 1024 * 1024 }); }
  catch { throw new EpubError('That file is not an EPUB (it could not be unzipped).'); }
  const get = (p: string) => files[p] ?? files[Object.keys(files).find((k) => k.toLowerCase() === p.toLowerCase()) ?? ''];
  const enc = get('META-INF/encryption.xml');
  if (enc) {
    const algs = all(xml(strFromU8(enc)), 'EncryptionMethod').map((e) => e.getAttribute('Algorithm') ?? '');
    if (algs.some((a) => !OBFUSCATION.includes(a))) throw new EpubError('This book is protected with DRM (copy protection), so it cannot be opened here. fibub does not remove copy protection.');
  }
  const cont = get('META-INF/container.xml');
  if (!cont) throw new EpubError('That file is not an EPUB (no container.xml).');
  const opfPath = first(xml(strFromU8(cont)), 'rootfile')?.getAttribute('full-path');
  const opfBytes = opfPath ? get(opfPath) : undefined;
  if (!opfPath || !opfBytes) throw new EpubError('This EPUB has no package file, so it cannot be read.');
  const opf = xml(strFromU8(opfBytes));
  if (first(opf, 'parsererror')) throw new EpubError('This EPUB package file is damaged.');
  const items = new Map<string, { href: string; type: string; props: string }>();
  for (const it of all(opf, 'item')) items.set(it.getAttribute('id') ?? '', { href: it.getAttribute('href') ?? '', type: it.getAttribute('media-type') ?? '', props: it.getAttribute('properties') ?? '' });
  const spine = all(opf, 'itemref').filter((r) => r.getAttribute('linear') !== 'no').map((r) => items.get(r.getAttribute('idref') ?? '')).filter((x): x is { href: string; type: string; props: string } => !!x && /html|xml/.test(x.type));
  if (!spine.length) throw new EpubError('This EPUB has no readable chapters.');
  const chapters = spine.map((s, i) => ({ path: resolvePath(opfPath, s.href).path, title: `Part ${i + 1}` }));
  const at = new Map(chapters.map((c, i) => [c.path, i]));
  // Table of contents: EPUB 3 nav document, else the NCX file.
  const toc: TocItem[] = [];
  const addNav = (list: Element, base: string, depth: number) => {
    for (const li of Array.from(list.children).filter((c) => c.localName === 'li')) {
      const a = Array.from(li.children).find((c) => c.localName === 'a' || c.localName === 'span');
      const href = a?.getAttribute('href');
      if (a && href) { const r = resolvePath(base, href), i = at.get(r.path); if (i !== undefined) toc.push({ label: text(a), index: i, frag: r.frag, depth }); }
      const sub = Array.from(li.children).find((c) => c.localName === 'ol' || c.localName === 'ul');
      if (sub) addNav(sub, base, depth + 1);
    }
  };
  const navItem = [...items.values()].find((i) => /\bnav\b/.test(i.props));
  if (navItem) {
    const np = resolvePath(opfPath, navItem.href).path, nb = get(np);
    if (nb) {
      const nd = xml(strFromU8(nb), 'text/html');
      const nav = Array.from(nd.querySelectorAll('nav')).find((n) => (n.getAttribute('epub:type') ?? n.getAttribute('type') ?? '').includes('toc')) ?? nd.querySelector('nav');
      const list = nav?.querySelector('ol, ul'); if (list) addNav(list, np, 0);
    }
  }
  if (!toc.length) {
    const ncxId = first(opf, 'spine')?.getAttribute('toc'), ncxItem = (ncxId && items.get(ncxId)) || [...items.values()].find((i) => i.type === 'application/x-dtbncx+xml');
    const np = ncxItem ? resolvePath(opfPath, ncxItem.href).path : '', nb = np ? get(np) : undefined;
    if (nb) {
      const walk = (el: Element, depth: number) => {
        for (const p of Array.from(el.children).filter((c) => c.localName === 'navPoint')) {
          const src = first(p, 'content')?.getAttribute('src'), lab = text(Array.from(p.children).find((c) => c.localName === 'navLabel'));
          if (src) { const r = resolvePath(np, src), i = at.get(r.path); if (i !== undefined) toc.push({ label: lab, index: i, frag: r.frag, depth }); }
          walk(p, depth + 1);
        }
      };
      const map = first(xml(strFromU8(nb)), 'navMap'); if (map) walk(map, 0);
    }
  }
  for (const t of toc) if (t.frag === '' && chapters[t.index].title.startsWith('Part ')) chapters[t.index].title = t.label || chapters[t.index].title;
  const md = first(opf, 'metadata');
  return { title: text(md && first(md, 'title')) || 'Untitled book', author: text(md && first(md, 'creator')), lang: text(md && first(md, 'language')), chapters, toc: toc.length ? toc : chapters.map((c, i) => ({ label: c.title, index: i, frag: '', depth: 0 })), files };
}

const DROP = new Set(['script', 'style', 'link', 'meta', 'head', 'title', 'iframe', 'frame', 'frameset', 'object', 'embed', 'form', 'input', 'button', 'select', 'textarea', 'video', 'audio', 'source', 'track', 'canvas', 'math', 'noscript', 'template', 'base', 'applet']);
const KEEP = new Set(['p', 'div', 'span', 'h1', 'h2', 'h3', 'h4', 'h5', 'h6', 'br', 'hr', 'em', 'strong', 'b', 'i', 'u', 's', 'small', 'big', 'sub', 'sup', 'blockquote', 'pre', 'code', 'ul', 'ol', 'li', 'dl', 'dt', 'dd', 'table', 'thead', 'tbody', 'tfoot', 'tr', 'td', 'th', 'caption', 'a', 'img', 'figure', 'figcaption', 'section', 'article', 'aside', 'header', 'footer', 'cite', 'q', 'abbr', 'mark', 'ruby', 'rt', 'rp', 'center', 'del', 'ins', 'kbd', 'samp', 'var', 'time', 'address', 'main', 'nav', 'body', 'html']);
const MIME: Record<string, string> = { png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg', gif: 'image/gif', webp: 'image/webp', svg: 'image/svg+xml' };

/**
 * One chapter as safe HTML nodes. Pictures come from inside the book (as blob addresses; `urls` collects them so the
 * caller can free them). Links to other chapters carry data-ch and data-frag; web links open in a new tab.
 */
export function renderChapter(book: Book, index: number, urls: string[]): { root: HTMLElement; nodes: number } {
  const ch = book.chapters[index], raw = book.files[ch.path] ?? book.files[Object.keys(book.files).find((k) => k.toLowerCase() === ch.path.toLowerCase()) ?? ''];
  if (!raw) throw new EpubError('This chapter is missing from the book.');
  const src = strFromU8(raw);
  let doc = xml(src, 'application/xhtml+xml');
  if (first(doc, 'parsererror')) doc = xml(src, 'text/html');
  const at = new Map(book.chapters.map((c, i) => [c.path, i]));
  const out = document.createElement('div');
  let nodes = 0;
  const imgFrom = (href: string | null, alt: string) => {
    if (!href || /^(https?:|data:|blob:|\/\/)/i.test(href)) return null;
    const r = resolvePath(ch.path, href), data = book.files[r.path] ?? book.files[Object.keys(book.files).find((k) => k.toLowerCase() === r.path.toLowerCase()) ?? ''];
    const ext = r.path.split('.').pop()?.toLowerCase() ?? '', mime = MIME[ext];
    if (!data || !mime) return null;
    const url = URL.createObjectURL(new Blob([data as BlobPart], { type: mime })); urls.push(url);
    const img = document.createElement('img'); img.src = url; img.alt = alt; img.loading = 'lazy'; return img;
  };
  const walk = (from: Node, into: Node) => {
    for (const n of Array.from(from.childNodes)) {
      if (n.nodeType === 3) { into.appendChild(document.createTextNode(n.nodeValue ?? '')); continue; }
      if (n.nodeType !== 1) continue;
      const el = n as Element, tag = el.localName.toLowerCase();
      if (tag === 'svg') {
        const im = el.getElementsByTagNameNS('*', 'image')[0];
        const pic = im ? imgFrom(im.getAttribute('href') ?? im.getAttributeNS('http://www.w3.org/1999/xlink', 'href'), '') : null;
        if (pic) { into.appendChild(pic); nodes++; }
        continue;
      }
      if (DROP.has(tag)) continue;
      if (!KEEP.has(tag)) { walk(el, into); continue; }
      if (tag === 'html' || tag === 'body') { walk(el, into); continue; }
      if (tag === 'img') {
        const pic = imgFrom(el.getAttribute('src'), el.getAttribute('alt') ?? '');
        if (pic) { into.appendChild(pic); nodes++; } else if (el.getAttribute('alt')) { const s = document.createElement('em'); s.textContent = `[image: ${el.getAttribute('alt')}]`; into.appendChild(s); }
        continue;
      }
      const copy = document.createElement(tag);
      const id = el.getAttribute('id'); if (id) copy.id = 'ep-' + id;
      for (const a of ['colspan', 'rowspan', 'lang', 'dir', 'title']) { const v = el.getAttribute(a); if (v) copy.setAttribute(a, v); }
      if (tag === 'a') {
        const href = (el.getAttribute('href') ?? '').trim();
        if (/^https?:\/\//i.test(href) || /^mailto:/i.test(href)) { (copy as HTMLAnchorElement).href = href; copy.setAttribute('target', '_blank'); copy.setAttribute('rel', 'noopener noreferrer nofollow'); }
        else if (href.startsWith('#')) { copy.setAttribute('href', '#'); copy.dataset.ch = String(index); copy.dataset.frag = decodeURIComponent(href.slice(1)); }
        else if (href && !/^[a-z][a-z0-9+.-]*:/i.test(href)) {
          const r = resolvePath(ch.path, href), i = at.get(r.path);
          if (i !== undefined) { copy.setAttribute('href', '#'); copy.dataset.ch = String(i); copy.dataset.frag = r.frag; }
        }
      }
      walk(el, copy); into.appendChild(copy); nodes++;
    }
  };
  walk(doc.documentElement ?? doc, out);
  return { root: out, nodes };
}

export function readingStats(text: string) { const w = (text.match(/\S+/g) ?? []).length; return { words: w, minutes: Math.max(1, Math.round(w / 238)) }; }
