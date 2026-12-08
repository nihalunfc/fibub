// #T1355 Reference library: plain TypeScript, no DOM. The library model, importing BibTeX, RIS and CSL-JSON,
// duplicate detection, search and exporting. Parsing and formatting reuse bibtex.ts and docs/citation.ts.
import { parseBib, writeBib, toRef, toRIS, toCSL, latexToText, splitAuthors, parseName, initialsOf, type Entry } from './bibtex.ts';
import { cite, toPlain, toHtml, type Src, type SrcType, type StyleId, emptySrc } from '../docs/citation.ts';

export type Item = {
  id: string; type: string; key: string; fields: Record<string, string>;
  tags: string[]; collections: string[]; notes: string; read: boolean; star: boolean; added: string;
};
export type StyleKey = 'apa' | 'vancouver' | 'ieee' | 'harvard' | 'chicago-ad';
export const STYLES: { id: StyleKey; name: string }[] = [
  { id: 'apa', name: 'APA 7' }, { id: 'vancouver', name: 'Vancouver' }, { id: 'ieee', name: 'IEEE' }, { id: 'harvard', name: 'Harvard' }, { id: 'chicago-ad', name: 'Chicago author-date' },
];
export const TYPES: [string, string][] = [['article', 'Journal article'], ['book', 'Book'], ['incollection', 'Book chapter'], ['inproceedings', 'Conference paper'], ['phdthesis', 'PhD thesis'], ['mastersthesis', "Master's thesis"], ['techreport', 'Report'], ['online', 'Web page'], ['unpublished', 'Unpublished'], ['misc', 'Other']];

const today = () => new Date().toISOString().slice(0, 10);
let counter = 0;
export function newId(): string {
  const c = (globalThis as any).crypto;
  if (c?.randomUUID) return c.randomUUID();
  return `r${Date.now().toString(36)}${(counter++).toString(36)}${Math.random().toString(36).slice(2, 8)}`;
}
export function blankItem(type = 'article'): Item {
  return { id: newId(), type, key: '', fields: {}, tags: [], collections: [], notes: '', read: false, star: false, added: today() };
}

const ascii = (t: string) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]/g, '');
const clean = (s: string) => latexToText(s);
const splitList = (s: string) => s.split(/[;,]/).map((x) => x.trim()).filter(Boolean);

// ---------- importing ----------
function itemFromEntry(e: Entry, extra?: Partial<Item>): Item {
  const f: Record<string, string> = {};
  for (const [k, v] of e.fields) f[k.toLowerCase()] = v;
  const it = blankItem(e.type.toLowerCase());
  it.key = e.key;
  const kw = f.keywords; delete f.keywords;
  if (kw) it.tags = [...new Set(splitList(clean(kw)))];
  if (f.abstract === undefined && f.annote) { f.abstract = f.annote; }
  Object.assign(it, extra);
  it.fields = f;
  return it;
}
const RIS_BACK: Record<string, string> = { JOUR: 'article', JFULL: 'article', MGZN: 'article', NEWS: 'article', BOOK: 'book', EBOOK: 'book', CPAPER: 'inproceedings', CONF: 'proceedings', CHAP: 'incollection', ECHAP: 'incollection', THES: 'phdthesis', RPRT: 'techreport', ELEC: 'online', WEB: 'online', GEN: 'misc', UNPB: 'unpublished', PAMP: 'booklet' };
const addAuthor = (f: Record<string, string>, k: string, v: string) => { f[k] = f[k] ? `${f[k]} and ${v}` : v; };
export function parseRis(text: string): Entry[] {
  const out: Entry[] = [];
  let cur: Record<string, string[]> | null = null;
  const flush = () => {
    if (!cur) return;
    const g = (t: string) => cur![t]?.[0] ?? '';
    const type = RIS_BACK[g('TY')] ?? 'misc';
    const f: [string, string][] = [];
    const push = (k: string, v: string) => { if (v) f.push([k, v]); };
    if (cur.AU || cur.A1) push('author', [...(cur.AU ?? []), ...(cur.A1 ?? [])].map(risName).join(' and '));
    if (cur.ED || cur.A2) push('editor', [...(cur.ED ?? []), ...(type === 'incollection' || type === 'inproceedings' ? cur.A2 ?? [] : [])].map(risName).join(' and '));
    push('title', g('TI') || g('T1'));
    const container = g('JO') || g('JF') || g('T2') || g('JA') || g('BT');
    push(type === 'article' ? 'journal' : type === 'incollection' || type === 'inproceedings' ? 'booktitle' : 'series', container);
    push('year', (g('PY') || g('Y1') || g('DA')).match(/\d{4}/)?.[0] ?? '');
    push('volume', g('VL')); push('number', g('IS'));
    const sp = g('SP'), ep = g('EP');
    push('pages', sp && ep ? `${sp}--${ep}` : sp);
    push('publisher', g('PB')); push('address', g('CY'));
    const sn = g('SN'); if (sn) push(/^[\dXx-]{10,17}$/.test(sn) && sn.replace(/-/g, '').length >= 10 && type === 'book' ? 'isbn' : 'issn', sn);
    push('doi', g('DO').replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '')); push('url', g('UR') || g('L1'));
    push('abstract', g('AB') || g('N2')); push('note', g('N1'));
    if (cur.KW) push('keywords', cur.KW.join(', '));
    out.push({ type, key: g('ID'), fields: f, line: 0 });
    cur = null;
  };
  for (const line of text.replace(/^﻿/, '').split(/\r?\n/)) {
    const m = /^([A-Z][A-Z0-9])\s{2}-\s?(.*)$/.exec(line);
    if (!m) continue;
    const [, tag, val] = m;
    if (tag === 'TY') { flush(); cur = { TY: [val.trim()] }; continue; }
    if (!cur) continue;
    if (tag === 'ER') { flush(); continue; }
    (cur[tag] ??= []).push(val.trim());
  }
  flush();
  return out;
}
const risName = (n: string) => n.trim().replace(/,\s*$/, '');
const CSL_BACK: Record<string, string> = { 'article-journal': 'article', 'article-magazine': 'article', 'article-newspaper': 'article', book: 'book', 'paper-conference': 'inproceedings', chapter: 'incollection', thesis: 'phdthesis', report: 'techreport', webpage: 'online', manuscript: 'unpublished', pamphlet: 'booklet' };
export function parseCsl(text: string): Entry[] {
  let data: any = JSON.parse(text);
  if (!Array.isArray(data)) data = Array.isArray(data?.items) ? data.items : [data];
  const nm = (p: any) => (p?.literal ? `{${p.literal}}` : [p?.['non-dropping-particle'] ?? p?.['dropping-particle'], p?.family].filter(Boolean).join(' ') + (p?.suffix ? `, ${p.suffix}` : '') + (p?.given ? `, ${p.given}` : ''));
  return data.filter((d: any) => d && typeof d === 'object').map((d: any): Entry => {
    const type = CSL_BACK[d.type] ?? 'misc';
    const f: [string, string][] = [];
    const push = (k: string, v: unknown) => { const s = v == null ? '' : String(v).trim(); if (s) f.push([k, s]); };
    if (Array.isArray(d.author)) push('author', d.author.map(nm).join(' and '));
    if (Array.isArray(d.editor)) push('editor', d.editor.map(nm).join(' and '));
    push('title', d.title);
    push(type === 'article' ? 'journal' : type === 'incollection' || type === 'inproceedings' ? 'booktitle' : 'series', d['container-title']);
    const dp = d.issued?.['date-parts']?.[0];
    push('year', dp?.[0] ?? String(d.issued?.raw ?? '').match(/\d{4}/)?.[0]);
    push('volume', d.volume); push('number', d.issue); push('pages', String(d.page ?? '').replace(/(\d)\s*[-–]\s*(\d)/, '$1--$2'));
    push('publisher', d.publisher); push('address', d['publisher-place']); push('doi', d.DOI); push('url', d.URL); push('isbn', d.ISBN); push('issn', d.ISSN); push('abstract', d.abstract); push('note', d.note);
    if (d.keyword) push('keywords', d.keyword);
    return { type, key: String(d.id ?? d['citation-key'] ?? ''), fields: f, line: 0 };
  });
}
export type ImportResult = { items: Item[]; format: 'bibtex' | 'ris' | 'csl-json' | 'unknown'; errors: string[] };
/** Work out the format from the text itself (a .bib, .ris or CSL-JSON file) and read it. */
export function importText(text: string): ImportResult {
  const t = text.replace(/^﻿/, '').trim();
  if (!t) return { items: [], format: 'unknown', errors: ['The file is empty.'] };
  try {
    if (/^[[{]/.test(t)) {
      const j = JSON.parse(t);
      // Our own backup file
      if (j && typeof j === 'object' && !Array.isArray(j) && j.fibub === 'reference-library') return { items: restoreBackup(j), format: 'csl-json', errors: [] };
      return { items: parseCsl(t).map((e) => itemFromEntry(e)), format: 'csl-json', errors: [] };
    }
  } catch (e) { return { items: [], format: 'csl-json', errors: [`This looks like JSON but could not be read: ${(e as Error).message}`] }; }
  if (/^TY {2}-/m.test(t)) return { items: parseRis(t).map((e) => itemFromEntry(e)), format: 'ris', errors: [] };
  if (/@\w+\s*[{(]/.test(t)) { const p = parseBib(t); return { items: p.entries.map((e) => itemFromEntry(e)), format: 'bibtex', errors: p.errors }; }
  return { items: [], format: 'unknown', errors: ['This is not BibTeX, RIS or CSL-JSON. Choose a .bib, .ris or .json file.'] };
}

// ---------- backup ----------
export const toBackup = (items: Item[]) => JSON.stringify({ fibub: 'reference-library', version: 1, saved: today(), items }, null, 1);
function restoreBackup(j: any): Item[] {
  const arr: any[] = Array.isArray(j.items) ? j.items : [];
  return arr.filter((x) => x && typeof x === 'object' && x.fields && typeof x.fields === 'object').map((x) => {
    const b = blankItem(String(x.type ?? 'misc'));
    return { ...b, id: String(x.id ?? b.id), key: String(x.key ?? ''), fields: Object.fromEntries(Object.entries(x.fields).map(([k, v]) => [k, String(v)])), tags: (x.tags ?? []).map(String), collections: (x.collections ?? []).map(String), notes: String(x.notes ?? ''), read: !!x.read, star: !!x.star, added: String(x.added ?? b.added) };
  });
}

// ---------- reading an item ----------
export const authorsOf = (it: Item) => (it.fields.author ? splitAuthors(it.fields.author).filter((a) => a.toLowerCase() !== 'others') : []);
export function familyOf(it: Item): string {
  const a = authorsOf(it)[0];
  if (!a) return '';
  const n = parseName(a);
  return clean([n.von, n.last].filter(Boolean).join(' '));
}
export const titleOf = (it: Item) => clean(it.fields.title ?? '') || '(no title)';
export const yearOf = (it: Item) => it.fields.year?.match(/\d{4}/)?.[0] ?? '';
export const doiOf = (it: Item) => (it.fields.doi ?? '').trim().toLowerCase().replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '');
/** "Smith, Lee and Park 2021" style short label. */
export function shortAuthors(it: Item): string {
  const names = authorsOf(it).map((a) => { const n = parseName(a); return clean([n.von, n.last].filter(Boolean).join(' ')); });
  if (!names.length) return '';
  return names.length === 1 ? names[0] : names.length === 2 ? `${names[0]} and ${names[1]}` : `${names[0]} et al.`;
}
export function makeKeys(items: Item[], existing: Item[] = []): void {
  const seen = new Set(existing.map((i) => i.key).filter(Boolean));
  for (const it of items) {
    const base = it.key || (ascii(familyOf(it)) || ascii((titleOf(it).split(/\s+/)[0] ?? '')) || 'ref') + yearOf(it);
    let k = base, n = 0;
    while (seen.has(k)) { k = base + String.fromCharCode(97 + (n % 26)) + (n >= 26 ? Math.floor(n / 26) : ''); n++; }
    it.key = k; seen.add(k);
  }
}

// ---------- search, sort ----------
export type Filter = { q: string; collection: string; tag: string; status: 'all' | 'unread' | 'read' | 'starred' };
const hay = (it: Item) => [it.key, titleOf(it), clean(it.fields.author ?? ''), yearOf(it), clean(it.fields.journal ?? it.fields.booktitle ?? ''), it.fields.doi ?? '', clean(it.fields.abstract ?? ''), it.tags.join(' '), it.collections.join(' '), it.notes].join(' \n ').toLowerCase();
export function matches(it: Item, f: Filter): boolean {
  if (f.collection && !it.collections.includes(f.collection)) return false;
  if (f.tag && !it.tags.includes(f.tag)) return false;
  if (f.status === 'unread' && it.read) return false;
  if (f.status === 'read' && !it.read) return false;
  if (f.status === 'starred' && !it.star) return false;
  const words = f.q.toLowerCase().split(/\s+/).filter(Boolean);
  if (!words.length) return true;
  const h = hay(it);
  return words.every((w) => {
    const m = /^(tag|year|author|coll|journal|doi):(.+)$/.exec(w);
    if (!m) return h.includes(w);
    const v = m[2];
    if (m[1] === 'tag') return it.tags.some((t) => t.toLowerCase().includes(v));
    if (m[1] === 'coll') return it.collections.some((t) => t.toLowerCase().includes(v));
    if (m[1] === 'year') return yearOf(it) === v;
    if (m[1] === 'author') return clean(it.fields.author ?? '').toLowerCase().includes(v);
    if (m[1] === 'journal') return clean(it.fields.journal ?? it.fields.booktitle ?? '').toLowerCase().includes(v);
    return doiOf(it).includes(v);
  });
}
export type Sort = 'added' | 'author' | 'year' | 'title';
export function sortItems(items: Item[], by: Sort): Item[] {
  const c = (a: string, b: string) => a.localeCompare(b, 'en', { sensitivity: 'base' });
  const out = [...items];
  if (by === 'author') out.sort((a, b) => c(familyOf(a), familyOf(b)) || yearOf(a).localeCompare(yearOf(b)));
  else if (by === 'year') out.sort((a, b) => yearOf(b).localeCompare(yearOf(a)) || c(familyOf(a), familyOf(b)));
  else if (by === 'title') out.sort((a, b) => c(titleOf(a), titleOf(b)));
  else out.sort((a, b) => b.added.localeCompare(a.added));
  return out;
}

// ---------- duplicates ----------
const normTitle = (t: string) => clean(t).toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
const bigrams = (s: string) => { const out = new Map<string, number>(); const t = s.replace(/ /g, ''); for (let i = 0; i < t.length - 1; i++) { const g = t.slice(i, i + 2); out.set(g, (out.get(g) ?? 0) + 1); } return out; };
/** Dice similarity of two titles, 0 to 1. */
export function titleSimilarity(a: string, b: string): number {
  const x = normTitle(a), y = normTitle(b);
  if (!x || !y) return 0;
  if (x === y) return 1;
  const A = bigrams(x), B = bigrams(y);
  let inter = 0, na = 0, nb = 0;
  for (const [g, n] of A) { na += n; inter += Math.min(n, B.get(g) ?? 0); }
  for (const n of B.values()) nb += n;
  return na + nb ? (2 * inter) / (na + nb) : 0;
}
export type DupGroup = { ids: string[]; why: string };
/** Groups of items that look like the same paper: same DOI, same title, or a very close title in the same year (plus or minus one) with the same first author. */
export function findDuplicates(items: Item[], threshold = 0.9): DupGroup[] {
  const parent = new Map<string, string>(), why = new Map<string, string>();
  const find = (x: string): string => { let r = x; while (parent.get(r) !== r) r = parent.get(r)!; parent.set(x, r); return r; };
  items.forEach((i) => parent.set(i.id, i.id));
  const join = (a: Item, b: Item, reason: string) => { const ra = find(a.id), rb = find(b.id); if (ra !== rb) { parent.set(rb, ra); if (!why.has(ra)) why.set(ra, reason); } };
  const byDoi = new Map<string, Item>();
  for (const it of items) { const d = doiOf(it); if (!d) continue; const o = byDoi.get(d); if (o) join(o, it, 'same DOI'); else byDoi.set(d, it); }
  const byTitle = new Map<string, Item>();
  for (const it of items) { const t = normTitle(it.fields.title ?? ''); if (t.length < 8) continue; const o = byTitle.get(t); if (o) join(o, it, 'same title'); else byTitle.set(t, it); }
  const byYear = new Map<string, Item[]>();
  for (const it of items) { const y = yearOf(it) || '-'; (byYear.get(y) ?? byYear.set(y, []).get(y)!).push(it); }
  for (const it of items) {
    const y = Number(yearOf(it));
    for (const dy of [0, 1]) {
      const pool = byYear.get(y ? String(y + dy) : '-') ?? [];
      for (const o of pool) {
        if (o === it || (dy === 0 && o.id <= it.id) || find(o.id) === find(it.id)) continue;
        if (normTitle(it.fields.title ?? '').length < 8) continue;
        const sameAuthor = !familyOf(it) || !familyOf(o) || ascii(familyOf(it)).toLowerCase() === ascii(familyOf(o)).toLowerCase();
        if (sameAuthor && titleSimilarity(it.fields.title ?? '', o.fields.title ?? '') >= threshold) join(it, o, 'very similar title');
      }
    }
  }
  const groups = new Map<string, string[]>();
  for (const it of items) { const r = find(it.id); (groups.get(r) ?? groups.set(r, []).get(r)!).push(it.id); }
  return [...groups].filter(([, ids]) => ids.length > 1).map(([r, ids]) => ({ ids, why: why.get(r) ?? 'similar' }));
}
/** Keep the first item and fill its empty fields from the others; tags, collections and notes are joined. */
export function mergeItems(keep: Item, others: Item[]): Item {
  const m: Item = { ...keep, fields: { ...keep.fields }, tags: [...keep.tags], collections: [...keep.collections] };
  for (const o of others) {
    for (const [k, v] of Object.entries(o.fields)) if (!m.fields[k]?.trim() && v.trim()) m.fields[k] = v;
    for (const t of o.tags) if (!m.tags.includes(t)) m.tags.push(t);
    for (const c of o.collections) if (!m.collections.includes(c)) m.collections.push(c);
    if (o.notes.trim() && !m.notes.includes(o.notes.trim())) m.notes = [m.notes, o.notes].filter((x) => x.trim()).join('\n\n');
    m.read = m.read || o.read; m.star = m.star || o.star;
    if (o.added < m.added) m.added = o.added;
  }
  return m;
}

// ---------- exporting ----------
const ORDER = ['author', 'editor', 'title', 'journal', 'booktitle', 'series', 'year', 'month', 'volume', 'number', 'pages', 'publisher', 'school', 'institution', 'address', 'edition', 'doi', 'url', 'isbn', 'issn', 'eprint', 'abstract', 'note'];
export function toEntry(it: Item): Entry {
  const f: [string, string][] = [];
  for (const k of ORDER) if (it.fields[k]?.trim()) f.push([k, it.fields[k]]);
  for (const [k, v] of Object.entries(it.fields)) if (!ORDER.includes(k) && v.trim() && k !== 'keywords') f.push([k, v]);
  if (it.tags.length) f.push(['keywords', it.tags.join(', ')]);
  return { type: it.type, key: it.key || 'ref', fields: f, line: 0 };
}
export const toBibtexText = (items: Item[]) => writeBib(items.map(toEntry));
export const toRisText = (items: Item[]) => toRIS(items.map(toEntry));
export const toCslText = (items: Item[]) => JSON.stringify(toCSL(items.map(toEntry)), null, 2);

const SRC_TYPE: Record<string, SrcType> = { article: 'article', book: 'book', incollection: 'chapter', inbook: 'chapter', inproceedings: 'chapter', conference: 'chapter', techreport: 'report', phdthesis: 'report', mastersthesis: 'report', online: 'website', electronic: 'website', unpublished: 'report', proceedings: 'book' };
export function toSrc(it: Item): Src {
  const r = toRef(toEntry(it));
  const nm = (n: (typeof r.names)[number]) => (n.literal ? n.family : `${[n.particle, n.family].filter(Boolean).join(' ')}${n.given ? `, ${n.given}` : ''}`);
  const type: SrcType = SRC_TYPE[it.type] ?? (r.url && !r.publisher ? 'website' : 'report');
  const s = emptySrc(type);
  s.authors = r.names.filter((n) => !n.others).map(nm); s.editors = r.editors.filter((n) => !n.others).map(nm);
  s.year = r.year.match(/\d{4}/)?.[0] ?? ''; s.month = r.month; s.title = r.title.replace(/(?<![.]{2})\.$/, ''); s.container = r.container;
  s.volume = r.volume; s.issue = r.issue; s.pages = r.pages.replace(/--/g, '–'); s.publisher = r.publisher || r.school;
  s.place = clean(it.fields.address ?? ''); s.edition = clean(it.fields.edition ?? ''); s.doi = r.doi; s.url = r.url;
  if (type === 'website' && !s.container) s.container = r.publisher;
  return s;
}
/** Vancouver (ICMJE / NLM): numbered, "Family AB" names, up to six authors then et al., end page shortened. */
function vancouver(it: Item): string {
  const s = toSrc(it);
  const nm = (line: string) => { const [fam, giv] = line.split(/,\s*/); const ini = giv ? initialsOf(giv).replace(/[.\s-]/g, '') : ''; return ini ? `${fam} ${ini}` : fam; };
  const au = s.authors.map(nm), more = au.length > 6;
  const names = (more ? au.slice(0, 6) : au).join(', ') + (more ? ', et al' : '');
  const dot = (t: string) => (t && !/[.?!]$/.test(t) ? t + '.' : t);
  let pages = s.pages;
  const pm = /^(\w*?)(\d+)\s*[-–]\s*(\w*?)(\d+)$/.exec(pages);
  if (pm && pm[1] === pm[3] && pm[2].length === pm[4].length) { let k = 0; while (k < pm[4].length - 1 && pm[2][k] === pm[4][k]) k++; pages = `${pm[1]}${pm[2]}-${pm[4].slice(k)}`; }
  else pages = pages.replace('–', '-');
  const doi = s.doi ? ` doi:${s.doi}` : '';
  let body: string;
  if (s.type === 'article') body = `${dot(s.title)} ${dot(s.container)} ${s.year}${s.volume ? `;${s.volume}` : ''}${s.issue ? `(${s.issue})` : ''}${pages ? `:${pages}` : ''}.${doi}`;
  else if (s.type === 'book') body = `${dot(s.title)} ${s.edition ? dot(`${s.edition} ed`) + ' ' : ''}${s.place ? s.place + ': ' : ''}${s.publisher}${s.publisher ? '; ' : ''}${s.year}.${doi}`;
  else if (s.type === 'chapter') body = `${dot(s.title)} In: ${s.editors.length ? s.editors.map(nm).join(', ') + ', editors. ' : ''}${dot(s.container)} ${s.place ? s.place + ': ' : ''}${s.publisher}${s.publisher ? '; ' : ''}${s.year}.${pages ? ` p. ${pages}.` : ''}${doi}`;
  else if (s.type === 'website') body = `${s.title} [Internet]. ${s.container ? s.container + '; ' : ''}${s.year}.${s.url ? ` Available from: ${s.url}` : ''}`;
  else body = `${dot(s.title)} ${s.place ? s.place + ': ' : ''}${s.publisher}${s.publisher ? '; ' : ''}${s.year}.${doi}`;
  return `${names ? dot(names) + ' ' : ''}${body}`.replace(/\s+/g, ' ').replace(/\.\./g, '.').replace(/ ;/g, ';').trim();
}
const NUMBERED: StyleKey[] = ['vancouver', 'ieee'];
export type Formatted = { text: string; html: string };
/** One formatted reference per item. APA, Harvard and Chicago author-date are sorted by author; IEEE and Vancouver keep the order given, numbered. */
export function formatList(items: Item[], style: StyleKey): Formatted[] {
  const list = NUMBERED.includes(style) ? items : [...items].sort((a, b) => familyOf(a).localeCompare(familyOf(b), 'en', { sensitivity: 'base' }) || yearOf(a).localeCompare(yearOf(b)));
  return list.map((it, i) => {
    let t: string;
    if (style === 'vancouver') t = `${i + 1}. ${vancouver(it)}`;
    else { t = cite(toSrc(it), style as StyleId)[0]; if (style === 'ieee') t = `[${i + 1}] ${t}`; }
    return { text: toPlain(t), html: toHtml(t) };
  });
}
export const STYLE_NOTE = 'Styles follow the published rules for the common cases. Check the result against your journal\'s instructions: Vancouver uses the journal name as given (not the NLM abbreviation).';
