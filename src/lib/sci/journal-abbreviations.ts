// ISO 4 style journal title abbreviation: drop articles, prepositions and conjunctions inside the title, abbreviate each word from a
// table of common stems (journal-abbreviations-data.ts, in the style of the ISSN LTWA but written by fibub, not copied), keep
// single-word titles whole, keep acronyms and proper names, and write the result with dots (ISO 4) or without (NLM / MEDLINE style).
// Also a built-in table of well-known journals, and bulk conversion of BibTeX or plain lists. Plain TypeScript, no DOM.
import { WORD_TABLE, STOP_WORDS, PHRASES } from './journal-abbreviations-data.ts';
import { KNOWN_TEXT } from './journal-abbreviations-known.ts';

// ---------- word table ----------
// A stem's abbreviation is used only when it is a shortening of the actual word (or one of these listed exceptions), so a table typo can never
// invent letters. Words whose entry equals the word itself are not abbreviated.
const NOT_PREFIX = new Set(['dtsch', 'jpn', 'mt', 'ztg', 'natl', 'color', 'sr', 'scott', 'bras', 'adm', 'q', 'u', 'r', 'z', 'zentralbl', 'ed', 'not', 'mon', 'lond']);
type Entry = { stem: string; abbr: string; prefix: boolean };
const EXACT = new Map<string, string>();
const STEMS: Entry[] = [];
for (const m of WORD_TABLE.matchAll(/(\S+?)=(\S+)/g)) {
  const w = m[1].toLowerCase(), a = m[2], prefix = w.endsWith('-'), stem = prefix ? w.slice(0, -1) : w;
  if (a.replace(/\.$/, '').toLowerCase() === stem && (!prefix || !a.endsWith('.'))) continue; // the word itself: not abbreviated
  if (prefix) STEMS.push({ stem, abbr: a, prefix }); else EXACT.set(stem, a);
}
STEMS.sort((a, b) => b.stem.length - a.stem.length);
const STOP = new Set(STOP_WORDS);
export const WORD_COUNT = EXACT.size + STEMS.length;
/** Every word the table knows, for the page's "how many words" line and the tests. */
export const wordList = (): [string, string][] => [...EXACT.entries(), ...STEMS.map((s) => [s.stem + '-', s.abbr] as [string, string])];

const strip = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '');

/** The abbreviation of one word (lower case, no accents), or null when the word stays whole. */
export function abbreviateWord(raw: string): string | null {
  const w = strip(raw).toLowerCase();
  const ex = EXACT.get(w);
  const ok = (a: string) => { const b = a.replace(/\.$/, '').toLowerCase(); return b !== w && (NOT_PREFIX.has(b) || w.startsWith(b)); };
  if (ex !== undefined) return ok(ex) ? ex : null;
  for (const s of STEMS) if (w.startsWith(s.stem) && w.length >= s.stem.length) { if (ok(s.abbr)) return s.abbr; }
  return null;
}

// ---------- the rules ----------
export type Options = { dots: boolean };
export type Step = { word: string; out: string; why: string };
export type Result = { text: string; steps: Step[]; whole: boolean; known: boolean };

const isAcronym = (w: string) => /^[A-Z0-9][A-Z0-9&\-.]*$/.test(w) && w.length > 1 && /[A-Z]/.test(w);
const hasInnerCaps = (w: string) => /^[a-z]+[A-Z]/.test(w) || /^[A-Z][a-z]+[A-Z]/.test(w) || /[A-Z][a-z]*[A-Z]/.test(w.slice(1));

const norm = (s: string) => strip(s).toLowerCase().replace(/&/g, ' and ').replace(/[.,;:()\[\]'"’]/g, ' ').replace(/[-–—]/g, ' ').replace(/\s+/g, ' ').trim().replace(/^the /, '');

export type Known = { title: string; iso: string; nlm: string };
export const KNOWN: Known[] = KNOWN_TEXT.trim().split('\n').map((l) => {
  const [t, rest] = l.split(' = '); const [iso, nlm] = (rest ?? '').split(' | ');
  return { title: t.trim(), iso: iso.trim(), nlm: (nlm ?? iso.replace(/\./g, '')).trim() };
}).filter((k) => k.title && k.iso);
const BY_TITLE = new Map(KNOWN.map((k) => [norm(k.title), k]));
const BY_ABBR = new Map<string, Known>();
for (const k of KNOWN) { BY_ABBR.set(norm(k.iso), k); BY_ABBR.set(norm(k.nlm), k); }

/** A known journal given by full title or by either abbreviation. */
export const lookup = (s: string): Known | undefined => BY_TITLE.get(norm(s)) ?? BY_ABBR.get(norm(s));

export function abbreviate(title: string, o: Options = { dots: true }): Result {
  const src = title.replace(/[ \s]+/g, ' ').trim();
  const steps: Step[] = [];
  if (!src) return { text: '', steps, whole: true, known: false };
  // phrases first (United States of America ...)
  let text = ' ' + src + ' ';
  const keep = new Map<string, string>(); let pk = 0;
  for (const [ph, iso, nlm] of PHRASES) {
    const re = new RegExp(`(?<![\\p{L}])${ph.replace(/ /g, '\\s+')}(?![\\p{L}])`, 'giu');
    text = text.replace(re, () => { const id = `\u0001${pk++}\u0002`; keep.set(id, o.dots ? iso : nlm); steps.push({ word: ph, out: o.dots ? iso : nlm, why: 'fixed phrase' }); return id; });
  }
  // tokens: words (with inner hyphens or apostrophes), keep ( ) and : as marks, drop commas, semicolons and full stops
  const tokens = text.replace(/[,;]/g, ' ').replace(/\s*&\s*/g, ' & ').replace(/([():])/g, ' $1 ').split(/\s+/).filter(Boolean);
  const words = tokens.filter((t) => !/^[():]$/.test(t));
  const alone = words.filter((w) => !STOP.has(w.toLowerCase().replace(/\.$/, '')) || false).length;
  const lowerAll = !/[A-Z]/.test(src), upperAll = !/[a-z]/.test(src) && /[A-Z]/.test(src);
  const out: string[] = []; let first = true; let abbreviatedAny = false;
  for (let i = 0; i < tokens.length; i++) {
    let t = tokens[i];
    if (t === '(' || t === ')' || t === ':') { out.push(t); continue; }
    if (keep.has(t)) { out.push(keep.get(t)!); first = false; abbreviatedAny = true; continue; }
    const plain = t.replace(/\.$/, '');
    const lw = strip(plain).toLowerCase();
    if (/^[-–—]+$/.test(plain)) continue;
    if (/^[A-Z]$/.test(plain) && (i === tokens.length - 1 || tokens[i + 1] === ':') && words.length > 1 && i > 0) { out.push(plain); steps.push({ word: plain, out: plain, why: 'section letter kept' }); continue; }
    if (STOP.has(lw)) {
      // the first word of the title is dropped only when it is an article; an opening preposition stays ("In Vivo")
      const isArticle = /^(the|a|an|der|die|das|le|la|les|el|los|las|il)$/.test(lw);
      if (first && !isArticle && words.length > 1) { out.push(plain); first = false; steps.push({ word: plain, out: plain, why: 'opens the title, kept' }); continue; }
      steps.push({ word: plain, out: '', why: isArticle ? 'article dropped' : 'preposition or conjunction dropped' });
      continue;
    }
    first = false;
    if (t === '&') { steps.push({ word: '&', out: '', why: 'conjunction dropped' }); continue; }
    // hyphenated words: abbreviate each part
    if (/^[\p{L}]+(-[\p{L}]+)+$/u.test(plain)) {
      const parts = plain.split('-').map((p) => { const a = abbreviateWord(p); return a ? (/^[A-Z]/.test(p) ? a : a.toLowerCase()) : p; });
      const joined = parts.join('-'); if (joined !== plain) abbreviatedAny = true;
      out.push(joined); steps.push({ word: plain, out: joined, why: joined === plain ? 'kept' : 'hyphenated word' }); continue;
    }
    if (isAcronym(plain) && !upperAll) { out.push(plain); steps.push({ word: plain, out: plain, why: 'acronym kept' }); continue; }
    if ((!upperAll && hasInnerCaps(plain)) || /\d/.test(plain) || plain.length === 1 || /^[IVXLCDM]+$/.test(plain)) { out.push(plain); steps.push({ word: plain, out: plain, why: plain.length === 1 || /^[IVXLCDM]+$/.test(plain) ? 'letter or numeral kept' : 'name or code kept' }); continue; }
    // the first character case decides the output case
    const a = abbreviateWord(plain);
    if (a === null) { out.push(plain); steps.push({ word: plain, out: plain, why: 'not in the table, written in full' }); continue; }
    let r = a;
    if (upperAll) r = a.toUpperCase(); else if (lowerAll || /^[a-z]/.test(plain)) r = a.charAt(0).toLowerCase() + a.slice(1);
    abbreviatedAny = true; out.push(r); steps.push({ word: plain, out: r, why: 'abbreviated' });
  }
  // single-word titles stay whole (ISO 4: nothing to abbreviate)
  const contentWords = words.filter((w) => !STOP.has(strip(w).toLowerCase().replace(/\.$/, '')) && w !== '&');
  void alone;
  if (contentWords.length <= 1 && !keep.size) {
    const w = contentWords[0] ?? src;
    return { text: w.replace(/\.$/, ''), steps: [{ word: w, out: w, why: 'a single-word title is not abbreviated' }], whole: true, known: false };
  }
  let text2 = out.join(' ').replace(/\s+:/g, ':').replace(/\(\s+/g, '(').replace(/\s+\)/g, ')').replace(/\s+/g, ' ').trim();
  text2 = text2.replace(/:\s*$/, '');
  if (!o.dots) text2 = text2.replace(/\.(?=\s|$|\)|:)/g, '').replace(/\.-/g, '-').replace(/\s+/g, ' ');
  return { text: text2, steps, whole: false, known: false };
}

/** ISO 4 abbreviation with the known-journal table taking precedence (it may differ from the plain rules for irregular journals). */
export function abbreviateTitle(title: string, mode: 'iso' | 'nodots' | 'nlm'): Result {
  const k = lookup(title);
  if (k && BY_TITLE.has(norm(title))) return { text: mode === 'iso' ? k.iso : mode === 'nlm' ? k.nlm : k.iso.replace(/\.(?=\s|$|\)|:)/g, ''), steps: [{ word: title, out: mode === 'nlm' ? k.nlm : k.iso, why: 'known journal' }], whole: false, known: true };
  const r = abbreviate(title, { dots: mode === 'iso' });
  return r;
}

/** Full title for a known abbreviation (ISO 4 or NLM), or undefined. */
export const expandAbbreviation = (abbr: string): string | undefined => { const k = BY_ABBR.get(norm(abbr)); return k && !BY_TITLE.has(norm(abbr)) ? k.title : undefined; };

// ---------- bulk ----------
export type Change = { where: string; from: string; to: string; why: string };
export type Bulk = { out: string; changes: Change[]; kept: number; unknown: string[] };
export type BulkOptions = { direction: 'abbreviate' | 'expand'; mode: 'iso' | 'nodots' | 'nlm' };

/** BibTeX: the journal field of every entry is converted in place; everything else (spacing, order, comments) is left exactly as typed. */
export function convertBib(src: string, o: BulkOptions): Bulk {
  const changes: Change[] = []; let kept = 0; const unknown: string[] = [];
  const re = /@([A-Za-z]+)\s*[{(]\s*([^\s,]+)\s*,|\b(journal|journaltitle|shortjournal)(\s*=\s*)(\{((?:[^{}]|\{[^{}]*\})*)\}|"([^"]*)")/gi;
  let key = '?';
  const out = src.replace(re, (m, _t: string, k: string, f: string, eq: string, whole: string, inBrace: string, inQuote: string) => {
    if (k) { key = k; return m; }
    const raw = (inBrace ?? inQuote ?? '').trim();
    const to = convertOne(raw, o);
    if (to.text === raw) { kept++; if (to.unknown) unknown.push(raw); return m; }
    changes.push({ where: key, from: raw, to: to.text, why: to.why });
    const text = to.text.replace(/(?<!\\)&/g, '\\&');
    return `${f}${eq}${whole.startsWith('"') ? `"${text}"` : `{${text}}`}`;
  });
  return { out, changes, kept, unknown };
}

function convertOne(raw: string, o: BulkOptions): { text: string; why: string; unknown: boolean } {
  const clean = raw.replace(/\\&/g, '&').replace(/[{}]/g, '').replace(/\s+/g, ' ').trim();
  if (o.direction === 'expand') {
    const t = expandAbbreviation(clean);
    if (t) return { text: t, why: 'known abbreviation', unknown: false };
    return { text: raw, why: '', unknown: !BY_TITLE.has(norm(clean)) };
  }
  const r = abbreviateTitle(clean, o.mode);
  return { text: r.text, why: r.known ? 'known journal' : 'ISO 4 rules', unknown: false };
}

/** Plain text: one journal title per line (converted), or a reference list where known journal names are found and replaced. */
export function convertText(src: string, o: BulkOptions): Bulk {
  const changes: Change[] = []; let kept = 0; const unknown: string[] = [];
  const lines = src.replace(/\r\n?/g, '\n').split('\n');
  const keys = [...(o.direction === 'abbreviate' ? KNOWN.flatMap((k) => [k.title]) : KNOWN.flatMap((k) => [k.iso, k.nlm]))].filter((s) => s.length > 3).sort((a, b) => b.length - a.length);
  const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const rx = keys.length ? new RegExp(`(?<![\\p{L}])(?:${[...new Set(keys)].map((k) => esc(k).replace(/\s+/g, '\\s+')).join('|')})(?![\\p{L}])`, 'giu') : null;
  const out = lines.map((line, i) => {
    if (!line.trim()) return line;
    const isTitle = line.trim().split(/\s+/).length <= 14 && !/\d{4}|;|\bpp?\./.test(line) && !/[.!?]\s+\p{Lu}/u.test(line);
    if (isTitle) {
      const c = convertOne(line.trim(), o);
      if (c.text === line.trim()) { kept++; if (c.unknown) unknown.push(line.trim()); return line; }
      changes.push({ where: `line ${i + 1}`, from: line.trim(), to: c.text, why: c.why }); return line.replace(line.trim(), c.text);
    }
    if (!rx) return line;
    return line.replace(rx, (m) => {
      const c = convertOne(m, o); if (c.text === m) return m;
      changes.push({ where: `line ${i + 1}`, from: m, to: c.text, why: c.why }); return c.text;
    });
  });
  return { out: out.join('\n'), changes, kept, unknown };
}

export function convertBulk(src: string, o: BulkOptions): Bulk & { kind: 'bib' | 'text' } {
  if (/@\w+\s*[{(]/.test(src)) return { ...convertBib(src, o), kind: 'bib' };
  return { ...convertText(src, o), kind: 'text' };
}
