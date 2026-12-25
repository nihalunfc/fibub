// Pure logic for the UTM builder: add, read and bulk-build campaign tags. No DOM.
export type Utm = { source?: string; medium?: string; campaign?: string; term?: string; content?: string; id?: string };
export const UTM_KEYS = ['source', 'medium', 'campaign', 'term', 'content', 'id'] as const;
const PARAM = (k: string) => 'utm_' + k;

const fixUrl = (u: string): string => {
  const t = u.trim();
  if (!t) return '';
  return /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : 'https://' + t;
};

export function tidyValue(v: string, lower: boolean): string {
  const t = v.trim();
  return lower ? t.toLowerCase() : t;
}

// Adds the utm_ tags to one link. Keeps the other query parts and the #hash. Existing utm_ tags are replaced.
export function buildUtm(link: string, utm: Utm, lower = false): string | null {
  const raw = fixUrl(link);
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  if (!/^https?:$/.test(u.protocol)) return null;
  for (const k of UTM_KEYS) {
    const v = utm[k];
    const val = v === undefined ? '' : tidyValue(v, lower);
    if (val) u.searchParams.set(PARAM(k), val);
    else if (v !== undefined) u.searchParams.delete(PARAM(k));
  }
  let s = u.toString();
  // URLSearchParams writes spaces as +; %20 reads clearer in analytics links
  s = s.replace(/\+/g, (m, off) => (off > s.indexOf('?') && (s.indexOf('#') < 0 || off < s.indexOf('#')) ? '%20' : m));
  return s;
}

export function buildBulk(text: string, utm: Utm, lower = false): { line: string; out: string | null }[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((line) => ({ line, out: buildUtm(line, utm, lower) }));
}

export type Parsed = { base: string; tags: Record<string, string>; otherQuery: string; hash: string };
export function parseUtm(link: string): Parsed | null {
  const raw = fixUrl(link);
  if (!raw) return null;
  let u: URL;
  try { u = new URL(raw); } catch { return null; }
  const tags: Record<string, string> = {};
  const rest = new URLSearchParams();
  u.searchParams.forEach((v, k) => { if (k.toLowerCase().startsWith('utm_')) tags[k.toLowerCase()] = v; else rest.append(k, v); });
  const r = rest.toString().replace(/\+/g, '%20');
  return { base: u.origin + u.pathname, tags, otherQuery: r, hash: u.hash };
}

export function warnings(utm: Utm): string[] {
  const w: string[] = [];
  if (!utm.source?.trim()) w.push('utm_source is missing. Analytics tools expect it (for example newsletter or google).');
  if (!utm.medium?.trim()) w.push('utm_medium is missing. Analytics tools expect it (for example email or cpc).');
  if (!utm.campaign?.trim()) w.push('utm_campaign is missing. Add a name so you can group results.');
  for (const k of UTM_KEYS) {
    const v = utm[k];
    if (v && v !== v.toLowerCase()) { w.push('Capital letters are counted as different values (Email and email are two rows). Tick "lowercase" to keep them tidy.'); break; }
  }
  return w;
}
