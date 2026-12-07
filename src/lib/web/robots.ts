// Pure helpers for the robots.txt and sitemap.xml maker. No DOM.
export const AI_BOTS = ['GPTBot', 'ChatGPT-User', 'OAI-SearchBot', 'ClaudeBot', 'anthropic-ai', 'CCBot', 'Google-Extended', 'PerplexityBot', 'Bytespider', 'Applebot-Extended', 'Amazonbot', 'meta-externalagent'];

export type RobotsOpts = {
  site: string; allowAll: boolean; disallow: string[]; allow: string[];
  crawlDelay: number; blockAi: boolean; sitemapUrl: string; host?: string;
};

export function cleanPaths(text: string): string[] {
  return text.split(/\r?\n/).map((s) => s.trim()).filter(Boolean).map((s) => (/^(https?:)?\/\//.test(s) || s.startsWith('/') || s.startsWith('*') ? s : '/' + s));
}

export function normaliseSite(s: string): string {
  s = s.trim().replace(/\/+$/, '');
  if (!s) return '';
  if (!/^https?:\/\//i.test(s)) s = 'https://' + s;
  try { const u = new URL(s); return u.origin + (u.pathname === '/' ? '' : u.pathname.replace(/\/+$/, '')); } catch { return ''; }
}

export function buildRobots(o: RobotsOpts): string {
  const out: string[] = [];
  if (o.blockAi) {
    for (const b of AI_BOTS) out.push(`User-agent: ${b}`);
    out.push('Disallow: /', '');
  }
  out.push('User-agent: *');
  const dis = o.allowAll ? [] : o.disallow;
  if (!dis.length && !o.allow.length) out.push('Disallow:');
  for (const p of o.allow) out.push(`Allow: ${p}`);
  for (const p of dis) out.push(`Disallow: ${p}`);
  if (o.crawlDelay > 0 && isFinite(o.crawlDelay)) out.push(`Crawl-delay: ${Math.round(o.crawlDelay * 100) / 100}`);
  if (o.sitemapUrl) out.push('', `Sitemap: ${o.sitemapUrl}`);
  return out.join('\n') + '\n';
}

export type Entry = { loc: string; lastmod?: string; priority?: string; changefreq?: string };
export type ParseResult = { entries: Entry[]; problems: string[] };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');

export function validDate(s: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(s)) return false;
  const d = new Date(s + 'T00:00:00Z');
  return !isNaN(d.getTime()) && d.toISOString().slice(0, 10) === s;
}

// Each line: address, then optional lastmod (YYYY-MM-DD) and priority (0 to 1), split by spaces, commas or tabs.
export function parseUrls(text: string, site: string, defPriority = '', defFreq = '', defLastmod = ''): ParseResult {
  const entries: Entry[] = []; const problems: string[] = []; const seen = new Set<string>();
  text.split(/\r?\n/).forEach((raw, i) => {
    const line = raw.trim(); if (!line || line.startsWith('#')) return;
    const parts = line.split(/[\s,;]+/).filter(Boolean);
    let loc = parts[0];
    if (!/^https?:\/\//i.test(loc)) {
      if (!site) { problems.push(`Line ${i + 1}: "${loc}" needs a site address above, or a full https:// address.`); return; }
      loc = site + (loc.startsWith('/') ? '' : '/') + loc;
    }
    try { new URL(loc); } catch { problems.push(`Line ${i + 1}: "${parts[0]}" is not a valid address.`); return; }
    if (loc.length > 2048) { problems.push(`Line ${i + 1}: address is longer than 2,048 characters.`); return; }
    if (seen.has(loc)) { problems.push(`Line ${i + 1}: repeated address left out.`); return; }
    seen.add(loc);
    const e: Entry = { loc };
    for (const p of parts.slice(1)) {
      if (validDate(p)) e.lastmod = p;
      else if (/^(0(\.\d+)?|1(\.0+)?)$/.test(p)) e.priority = String(Number(p));
      else problems.push(`Line ${i + 1}: "${p}" is not a date (YYYY-MM-DD) or a priority from 0 to 1, so it was ignored.`);
    }
    if (!e.lastmod && defLastmod && validDate(defLastmod)) e.lastmod = defLastmod;
    if (!e.priority && defPriority) e.priority = defPriority;
    if (defFreq) e.changefreq = defFreq;
    entries.push(e);
  });
  if (entries.length > 50000) problems.push('A sitemap file may hold at most 50,000 addresses; split it into several files and list them in a sitemap index.');
  return { entries, problems };
}

export function buildSitemap(entries: Entry[]): string {
  const rows = entries.map((e) => {
    let s = `  <url>\n    <loc>${esc(e.loc)}</loc>\n`;
    if (e.lastmod) s += `    <lastmod>${e.lastmod}</lastmod>\n`;
    if (e.changefreq) s += `    <changefreq>${e.changefreq}</changefreq>\n`;
    if (e.priority) s += `    <priority>${e.priority}</priority>\n`;
    return s + '  </url>';
  });
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${rows.join('\n')}${rows.length ? '\n' : ''}</urlset>\n`;
}
