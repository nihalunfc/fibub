// Pull emails, links, phone numbers, numbers, hashtags, mentions, dates and IPv4 addresses out of text. Plain TypeScript, no DOM.
export type Kind = 'emails' | 'urls' | 'phones' | 'numbers' | 'hashtags' | 'mentions' | 'dates' | 'ips';
export const KINDS: { id: Kind; label: string }[] = [
  { id: 'emails', label: 'Email addresses' }, { id: 'urls', label: 'Links (URLs)' }, { id: 'phones', label: 'Phone numbers' },
  { id: 'numbers', label: 'Numbers' }, { id: 'hashtags', label: 'Hashtags' }, { id: 'mentions', label: '@mentions' },
  { id: 'dates', label: 'Dates' }, { id: 'ips', label: 'IPv4 addresses' },
];
export type Opts = { unique: boolean; sort: 'none' | 'az' | 'za' | 'count' };
export type Found = { items: string[]; counts: number[]; total: number };

const EMAIL = /[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)*\.[A-Za-z]{2,}/g;
const URL_RE = /\b(?:https?:\/\/|www\.)[^\s<>"'`]+/gi;
const IP = /(?<![\d.])(?:(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)\.){3}(?:25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(?!\.?\d)/g;
const ISO = /(?<![\d./-])\d{4}-\d{2}-\d{2}(?![\d])/g;
const DMY = /(?<![\d./-])\d{1,2}[/.-]\d{1,2}[/.-](?:\d{4}|\d{2})(?![\d])/g;
const PHONE = /(?<![\w@.])\+?\(?\d[\d ().-]{5,}\d(?!\w)/g;
const NUMBER = /(?<![\w.])[-+]?(?:\d{1,3}(?:,\d{3})+|\d+)(?:\.\d+)?(?!\w)/g;
const TAG = /(?<![\w&])#[\p{L}_][\p{L}\p{N}_]*/gu;
const MENTION = /(?<![\w@.])@[A-Za-z0-9_]{1,30}(?![\w@])/g;

const trimUrl = (u: string) => { let s = u; while (/[.,;:!?)\]}'"]$/.test(s)) { if (s.endsWith(')') && (s.match(/\(/g) || []).length >= (s.match(/\)/g) || []).length) break; s = s.slice(0, -1); } return s; };
const mask = (t: string, found: { index: number; len: number }[]) => { const a = t.split(''); for (const f of found) for (let i = f.index; i < f.index + f.len && i < a.length; i++) a[i] = ' '; return a.join(''); };
const all = (t: string, re: RegExp) => Array.from(t.matchAll(re)).map((m) => ({ text: m[0], index: m.index!, len: m[0].length }));
const validDate = (s: string) => {
  const p = s.split(/[/.-]/).map(Number);
  if (/^\d{4}-/.test(s)) return p[1] >= 1 && p[1] <= 12 && p[2] >= 1 && p[2] <= 31;
  return (p[0] >= 1 && p[0] <= 31 && p[1] >= 1 && p[1] <= 12) || (p[0] >= 1 && p[0] <= 12 && p[1] >= 1 && p[1] <= 31);
};

/** Every match of each kind, in the order found. A match is never counted under two kinds (a date is not also a number). */
export function findAll(text: string): Record<Kind, string[]> {
  const r: Record<Kind, string[]> = { emails: [], urls: [], phones: [], numbers: [], hashtags: [], mentions: [], dates: [], ips: [] };
  const em = all(text, EMAIL); r.emails = em.map((m) => m.text);
  let t = mask(text, em);
  const ur = all(t, URL_RE).map((m) => { const s = trimUrl(m.text); return { text: s, index: m.index, len: m.len }; });
  r.urls = ur.map((m) => m.text); t = mask(t, ur);
  const ips = all(t, IP); r.ips = ips.map((m) => m.text); t = mask(t, ips);
  const ds = [...all(t, ISO), ...all(t, DMY)].filter((m) => validDate(m.text)).sort((a, b) => a.index - b.index);
  r.dates = ds.map((m) => m.text); t = mask(t, ds);
  r.hashtags = all(t, TAG).map((m) => m.text);
  r.mentions = all(t, MENTION).map((m) => m.text);
  const ph = all(t, PHONE).filter((m) => { const d = m.text.replace(/\D/g, '').length; return d >= 7 && d <= 15 && !/\d[ ]{2,}\d/.test(m.text) && !/^\d{1,3}(\.\d{1,3}){3}$/.test(m.text); });
  r.phones = ph.map((m) => m.text.trim()); t = mask(t, ph);
  r.numbers = all(t, NUMBER).map((m) => m.text);
  return r;
}

const keyOf = (k: Kind, s: string) => (k === 'emails' || k === 'hashtags' || k === 'mentions' ? s.toLowerCase() : k === 'phones' ? s.replace(/\D/g, '').slice(-10) : k === 'urls' ? s.toLowerCase().replace(/\/$/, '') : s);

export function extract(text: string, o: Opts): Record<Kind, Found> {
  const raw = findAll(text), out = {} as Record<Kind, Found>;
  for (const { id } of KINDS) {
    const list = raw[id]; let items: string[] = [], counts: number[] = [];
    if (o.unique) {
      const idx = new Map<string, number>();
      for (const s of list) { const k = keyOf(id, s); const i = idx.get(k); if (i === undefined) { idx.set(k, items.length); items.push(s); counts.push(1); } else counts[i]++; }
    } else { items = list.slice(); counts = list.map(() => 1); }
    if (o.sort !== 'none') {
      const ord = items.map((_, i) => i);
      const num = id === 'numbers';
      const cmp = (a: string, b: string) => (num ? parseFloat(a.replace(/,/g, '')) - parseFloat(b.replace(/,/g, '')) : a.toLowerCase() < b.toLowerCase() ? -1 : a.toLowerCase() > b.toLowerCase() ? 1 : 0);
      ord.sort((a, b) => (o.sort === 'az' ? cmp(items[a], items[b]) : o.sort === 'za' ? cmp(items[b], items[a]) : counts[b] - counts[a] || a - b));
      items = ord.map((i) => items[i]); counts = ord.map((i) => counts[i]);
    }
    out[id] = { items, counts, total: list.length };
  }
  return out;
}
