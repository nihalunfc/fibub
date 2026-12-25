// #T1560 Review screening: records for a systematic review, de-duplication, screening decisions, two-reviewer
// agreement (Cohen's kappa) and the numbers for a PRISMA 2020 flow diagram. Plain TypeScript, no DOM.
import { importText, titleSimilarity, authorsOf, titleOf, yearOf, doiOf, type Item } from './reference-library.ts';
import { parseCsv, toCsv } from '../convert/table.ts';

export type Rec = { key: string; title: string; abstract: string; authors: string; year: string; journal: string; doi: string; pmid: string; source: string; dup: string };
export type Decision = 'include' | 'exclude' | 'maybe';
export type Dec = { d: Decision; r?: string };
export type Decisions = Record<string, Dec>;

const norm = (t: string) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z0-9]+/g, ' ').trim();
export const cleanDoi = (d: string) => d.trim().toLowerCase().replace(/^(https?:\/\/(dx\.)?doi\.org\/|doi:\s*)/i, '').replace(/[\s.,;]+$/, '');
const hash = (s: string) => { let h = 5381; for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0; return h.toString(36); };
/** A key that stays the same when two reviewers import the same file, so their decisions can be matched. */
export function recKey(r: { doi: string; title: string; year: string; pmid?: string }): string {
  const d = cleanDoi(r.doi);
  if (d) return 'd:' + d;
  if (r.pmid) return 'p:' + r.pmid.trim();
  return 't:' + hash(norm(r.title) + '|' + r.year);
}
function mk(p: Partial<Rec>, source: string): Rec {
  const r: Rec = { key: '', title: (p.title ?? '').replace(/\s+/g, ' ').trim(), abstract: (p.abstract ?? '').replace(/\s+/g, ' ').trim(), authors: (p.authors ?? '').trim(), year: (p.year ?? '').match(/\d{4}/)?.[0] ?? '', journal: (p.journal ?? '').trim(), doi: cleanDoi(p.doi ?? ''), pmid: (p.pmid ?? '').trim(), source, dup: '' };
  r.key = recKey(r);
  return r;
}
const fromItem = (it: Item, source: string): Rec => mk({ title: titleOf(it) === '(no title)' ? '' : titleOf(it), abstract: it.fields.abstract ?? '', authors: authorsOf(it).join('; '), year: yearOf(it), journal: it.fields.journal ?? it.fields.booktitle ?? '', doi: doiOf(it), pmid: it.fields.pmid ?? '' }, source);

/** PubMed "MEDLINE" / .nbib text: lines like "PMID- 123", "TI  - Title", continuation lines start with spaces. */
export function parseMedline(text: string, source = 'PubMed'): Rec[] {
  const out: Rec[] = [];
  let cur: Record<string, string[]> | null = null, last = '';
  const flush = () => {
    if (!cur) return;
    const g = (k: string) => (cur![k] ?? []).join(' ');
    const doi = (cur['LID'] ?? []).concat(cur['AID'] ?? []).map((x) => /^(\S+)\s+\[doi\]/i.exec(x.trim())?.[1]).find(Boolean) ?? '';
    const r = mk({ title: g('TI'), abstract: g('AB'), authors: (cur['AU'] ?? cur['FAU'] ?? []).join('; '), year: g('DP') || g('DEP'), journal: g('JT') || g('TA'), doi, pmid: g('PMID') }, source);
    if (r.title || r.abstract) out.push(r);
    cur = null; last = '';
  };
  for (const line of text.replace(/\r\n?/g, '\n').split('\n')) {
    const m = /^([A-Z][A-Z0-9 ]{1,3}?)\s*- (.*)$/.exec(line);
    if (m) {
      const tag = m[1].trim();
      if (tag === 'PMID') flush();
      cur ??= {};
      (cur[tag] ??= []).push(m[2].trim()); last = tag;
    } else if (/^\s{4,}\S/.test(line) && cur && last) {
      const a = cur[last]; a[a.length - 1] += ' ' + line.trim();
    } else if (!line.trim() && cur && !('PMID' in cur) && Object.keys(cur).length) { /* keep going */ }
  }
  flush();
  return out;
}

const COLS: Record<string, string[]> = {
  title: ['title', 'article title', 'ti', 'primary title', 'document title', 'study title'],
  abstract: ['abstract', 'ab', 'abstract note', 'summary', 'notes abstract'],
  authors: ['authors', 'author', 'au', 'author names', 'author full names', 'creators'],
  year: ['year', 'publication year', 'py', 'pub year', 'date', 'publication date', 'year published'],
  journal: ['journal', 'source title', 'so', 'journal title', 'publication title', 'source', 'secondary title'],
  doi: ['doi', 'di', 'doi number', 'digital object identifier'],
  pmid: ['pmid', 'pubmed id', 'pubmed_id'],
};
export function parseCsvRecords(text: string, source = 'CSV'): { recs: Rec[]; problem: string } {
  const rows = parseCsv(text).filter((r) => r.some((c) => c.trim()));
  if (rows.length < 2) return { recs: [], problem: 'A CSV needs a header row and at least one record.' };
  const head = rows[0].map((h) => h.trim().toLowerCase());
  const idx: Record<string, number> = {};
  for (const [k, names] of Object.entries(COLS)) { const i = head.findIndex((h) => names.includes(h)); if (i >= 0) idx[k] = i; }
  if (idx.title === undefined && idx.abstract === undefined) return { recs: [], problem: 'No Title or Abstract column found in the header row.' };
  const recs = rows.slice(1).map((r) => { const p: Partial<Rec> = {}; for (const [k, i] of Object.entries(idx)) (p as any)[k] = r[i] ?? ''; return mk(p, source); }).filter((r) => r.title || r.abstract);
  return { recs, problem: '' };
}

export type Imported = { recs: Rec[]; format: string; problems: string[] };
/** Read RIS, BibTeX, CSL-JSON, PubMed text or CSV (worked out from the text). */
export function importRecords(text: string, source = 'import'): Imported {
  const t = text.replace(/^﻿/, '').trim();
  if (!t) return { recs: [], format: 'unknown', problems: ['The file is empty.'] };
  if (/^PMID- /m.test(t) || /^TI {2}- /m.test(t) && /^(AB|PT|FAU) {1,2}- /m.test(t) && !/^TY {2}- /m.test(t)) { const recs = parseMedline(t, source); return { recs, format: 'PubMed', problems: recs.length ? [] : ['No PubMed records found.'] }; }
  if (/^TY {2}-/m.test(t) || /@\w+\s*[{(]/.test(t) || /^[[{]/.test(t)) {
    const r = importText(t);
    return { recs: r.items.map((i) => fromItem(i, source)).filter((x) => x.title || x.abstract), format: r.format === 'ris' ? 'RIS' : r.format === 'bibtex' ? 'BibTeX' : 'CSL-JSON', problems: r.errors };
  }
  const c = parseCsvRecords(t, source);
  return { recs: c.recs, format: 'CSV', problems: c.problem ? [c.problem] : [] };
}

/** Mark duplicates: same DOI or PMID, same title, or a very close title in the same year (+-1). The first record is kept. */
export function dedupe(all: Rec[], threshold = 0.92): { dups: number; groups: number } {
  for (const r of all) r.dup = '';
  const seen = new Map<string, Rec>();
  let dups = 0;
  const mark = (r: Rec, o: Rec, why: string) => { r.dup = `${why} as "${o.title.slice(0, 60)}"`; dups++; };
  const pool: Rec[] = [];
  for (const r of all) {
    const keys = [r.doi && 'd:' + r.doi, r.pmid && 'p:' + r.pmid].filter(Boolean) as string[];
    const nt = norm(r.title);
    if (nt.length >= 8) keys.push('t:' + nt + '|' + r.year);
    const hit = keys.map((k) => seen.get(k)).find(Boolean);
    if (hit) { mark(r, hit, keys.some((k) => k[0] === 'd' && seen.get(k)) ? 'Same DOI' : keys.some((k) => k[0] === 'p' && seen.get(k)) ? 'Same PubMed ID' : 'Same title'); continue; }
    if (nt.length >= 12) {
      const y = Number(r.year);
      const o = pool.find((p) => (!y || !p.year || Math.abs(Number(p.year) - y) <= 1) && (r.doi && p.doi && r.doi !== p.doi ? false : true) && titleSimilarity(p.title, r.title) >= threshold);
      if (o) { mark(r, o, 'Very similar title'); continue; }
    }
    for (const k of keys) seen.set(k, r);
    pool.push(r);
  }
  return { dups, groups: new Set(all.filter((r) => r.dup).map((r) => r.dup.split(' as ')[1])).size };
}

// ---------- highlighting ----------
export type Seg = { t: string; k: '' | 'inc' | 'exc' };
export const words = (s: string) => s.split(/[,\n;]/).map((x) => x.trim()).filter(Boolean);
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
/** Cut text into pieces, tagging those that match an include word ('inc') or an exclude word ('exc'). A trailing * is a wildcard. */
export function highlight(text: string, inc: string[], exc: string[]): Seg[] {
  const list: [string, 'inc' | 'exc'][] = [...inc.map((w) => [w, 'inc'] as [string, 'inc']), ...exc.map((w) => [w, 'exc'] as [string, 'exc'])].filter(([w]) => w);
  if (!text) return [];
  if (!list.length) return [{ t: text, k: '' }];
  const kind = new Map<string, 'inc' | 'exc'>();
  const pats = list.map(([w, k]) => { const base = w.replace(/\*+$/, ''); const p = esc(base) + (w.endsWith('*') ? '\\w*' : ''); kind.set(w.toLowerCase(), k); return { p, w, k }; });
  const re = new RegExp(`(?<![\\p{L}\\p{N}])(${pats.map((x) => x.p).join('|')})(?![\\p{L}\\p{N}])`, 'giu');
  const out: Seg[] = []; let last = 0, m: RegExpExecArray | null;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push({ t: text.slice(last, m.index), k: '' });
    const hit = m[0].toLowerCase();
    const found = pats.find((x) => new RegExp(`^${x.p}$`, 'iu').test(hit));
    out.push({ t: m[0], k: found?.k ?? 'inc' });
    last = m.index + m[0].length;
    if (m[0].length === 0) re.lastIndex++;
  }
  if (last < text.length) out.push({ t: text.slice(last), k: '' });
  return out;
}

// ---------- agreement ----------
export type Kappa = { n: number; agree: number; po: number; pe: number; kappa: number | null; label: string };
/** Cohen's kappa for two reviewers over the records both decided. Categories: include, exclude, maybe. */
export function cohenKappa(a: Decisions, b: Decisions, keys: string[]): Kappa {
  const cats: Decision[] = ['include', 'exclude', 'maybe'];
  const both = keys.filter((k) => a[k] && b[k]);
  const n = both.length;
  if (!n) return { n: 0, agree: 0, po: NaN, pe: NaN, kappa: null, label: 'No records decided by both reviewers yet.' };
  const agree = both.filter((k) => a[k].d === b[k].d).length;
  const po = agree / n;
  let pe = 0;
  for (const c of cats) pe += (both.filter((k) => a[k].d === c).length / n) * (both.filter((k) => b[k].d === c).length / n);
  const kappa = pe >= 1 ? (po >= 1 ? 1 : null) : (po - pe) / (1 - pe);
  return { n, agree, po, pe, kappa, label: kappa === null ? 'Not defined' : kappaLabel(kappa) };
}
/** Landis and Koch (1977) wording. */
export function kappaLabel(k: number): string {
  return k < 0 ? 'Poor (worse than chance)' : k <= 0.2 ? 'Slight' : k <= 0.4 ? 'Fair' : k <= 0.6 ? 'Moderate' : k <= 0.8 ? 'Substantial' : 'Almost perfect';
}
export const conflicts = (a: Decisions, b: Decisions, keys: string[]) => keys.filter((k) => a[k] && b[k] && a[k].d !== b[k].d);

// ---------- results and counts ----------
export type Final = Decision | 'conflict' | 'open';
/** The decision that counts for a record: a resolved one, else both reviewers agreeing, else this reviewer alone (when no second file is loaded). */
export function finalOf(k: string, mine: Decisions, other: Decisions | null, resolved: Decisions): Final {
  if (resolved[k]) return resolved[k].d;
  const m = mine[k], o = other?.[k];
  if (other) { if (m && o) return m.d === o.d ? m.d : 'conflict'; return 'open'; }
  return m ? m.d : 'open';
}
export type Counts = { identified: number; duplicates: number; screened: number; include: number; exclude: number; maybe: number; conflict: number; open: number };
export function counts(recs: Rec[], mine: Decisions, other: Decisions | null, resolved: Decisions): Counts {
  const c: Counts = { identified: recs.length, duplicates: 0, screened: 0, include: 0, exclude: 0, maybe: 0, conflict: 0, open: 0 };
  for (const r of recs) {
    if (r.dup) { c.duplicates++; continue; }
    c.screened++;
    c[finalOf(r.key, mine, other, resolved)]++;
  }
  return c;
}
/** Link that fills the PRISMA diagram tool: identified, duplicates removed, records excluded at screening (the records left are the reports sought for full-text reading). */
export const prismaUrl = (c: Counts) => `/science/prisma-flow-diagram/?identified=${c.identified}&duplicates=${c.duplicates}&excluded=${c.exclude}`;

export function decisionsCsv(recs: Rec[], mine: Decisions, other: Decisions | null, resolved: Decisions): string {
  const head = ['Key', 'Title', 'Authors', 'Year', 'Journal', 'DOI', 'Duplicate of', 'My decision', 'My reason', 'Other reviewer', 'Other reason', 'Final'];
  const rows = recs.map((r) => [r.key, r.title, r.authors, r.year, r.journal, r.doi, r.dup, mine[r.key]?.d ?? '', mine[r.key]?.r ?? '', other?.[r.key]?.d ?? '', other?.[r.key]?.r ?? '', r.dup ? 'duplicate' : finalOf(r.key, mine, other, resolved)]);
  return toCsv([head, ...rows]);
}
const risName = (a: string) => a.trim();
export function includedRis(recs: Rec[], mine: Decisions, other: Decisions | null, resolved: Decisions, withMaybe: boolean): string {
  const out: string[] = [];
  for (const r of recs) {
    if (r.dup) continue;
    const f = finalOf(r.key, mine, other, resolved);
    if (f !== 'include' && !(withMaybe && f === 'maybe')) continue;
    out.push('TY  - JOUR');
    for (const a of r.authors.split(/;\s*/).filter(Boolean)) out.push(`AU  - ${risName(a)}`);
    out.push(`TI  - ${r.title}`);
    if (r.journal) out.push(`JO  - ${r.journal}`);
    if (r.year) out.push(`PY  - ${r.year}`);
    if (r.doi) out.push(`DO  - ${r.doi}`);
    if (r.pmid) out.push(`AN  - ${r.pmid}`);
    if (r.abstract) out.push(`AB  - ${r.abstract}`);
    out.push('ER  - ', '');
  }
  return out.join('\r\n');
}

// ---------- decisions file (one reviewer) ----------
export function decisionsFile(reviewer: string, mine: Decisions, saved = new Date().toISOString().slice(0, 10)): string {
  return JSON.stringify({ fibub: 'review-screening-decisions', version: 1, reviewer: reviewer || 'Reviewer', saved, decisions: mine }, null, 1);
}
export function readDecisionsFile(text: string): { reviewer: string; decisions: Decisions } | string {
  let j: any; try { j = JSON.parse(text); } catch { return 'This is not a decisions file (it is not valid JSON).'; }
  if (!j || j.fibub !== 'review-screening-decisions' || typeof j.decisions !== 'object') return 'This is not a fibub decisions file. Use "Download my decisions" from the other reviewer.';
  const out: Decisions = {};
  for (const [k, v] of Object.entries<any>(j.decisions)) if (v && ['include', 'exclude', 'maybe'].includes(v.d)) out[k] = { d: v.d, ...(v.r ? { r: String(v.r) } : {}) };
  return { reviewer: String(j.reviewer ?? 'Other reviewer'), decisions: out };
}
