// Builds the head tags for a page. Pure text, nothing is fetched.
export type MetaIn = {
  title: string; desc: string; url: string; site: string; image: string; imageAlt: string; lang: string;
  robots: 'index' | 'noindex'; follow: 'follow' | 'nofollow'; bigImage: boolean; ogType: string; card: 'summary' | 'summary_large_image'; handle: string; theme: string; viewport: boolean; charset: boolean;
};
export const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
export function buildMeta(m: MetaIn): string {
  const L: string[] = [];
  if (m.charset) L.push('<meta charset="utf-8">');
  if (m.viewport) L.push('<meta name="viewport" content="width=device-width, initial-scale=1">');
  if (m.title) L.push(`<title>${esc(m.title)}</title>`);
  if (m.desc) L.push(`<meta name="description" content="${esc(m.desc)}">`);
  if (m.url) L.push(`<link rel="canonical" href="${esc(m.url)}">`);
  const rb = [m.robots, m.follow]; if (m.bigImage && m.robots === 'index') rb.push('max-image-preview:large');
  if (!(m.robots === 'index' && m.follow === 'follow' && !m.bigImage)) L.push(`<meta name="robots" content="${rb.join(', ')}">`);
  if (m.theme) L.push(`<meta name="theme-color" content="${esc(m.theme)}">`);
  if (m.title) L.push(`<meta property="og:title" content="${esc(m.title)}">`);
  if (m.desc) L.push(`<meta property="og:description" content="${esc(m.desc)}">`);
  L.push(`<meta property="og:type" content="${esc(m.ogType)}">`);
  if (m.url) L.push(`<meta property="og:url" content="${esc(m.url)}">`);
  if (m.site) L.push(`<meta property="og:site_name" content="${esc(m.site)}">`);
  if (m.lang) L.push(`<meta property="og:locale" content="${esc(m.lang.replace('-', '_'))}">`);
  if (m.image) { L.push(`<meta property="og:image" content="${esc(m.image)}">`); if (m.imageAlt) L.push(`<meta property="og:image:alt" content="${esc(m.imageAlt)}">`); }
  L.push(`<meta name="twitter:card" content="${m.image ? m.card : 'summary'}">`);
  if (m.handle) L.push(`<meta name="twitter:site" content="${esc(m.handle.startsWith('@') ? m.handle : '@' + m.handle)}">`);
  if (m.title) L.push(`<meta name="twitter:title" content="${esc(m.title)}">`);
  if (m.desc) L.push(`<meta name="twitter:description" content="${esc(m.desc)}">`);
  if (m.image) L.push(`<meta name="twitter:image" content="${esc(m.image)}">`);
  if (m.image && m.imageAlt) L.push(`<meta name="twitter:image:alt" content="${esc(m.imageAlt)}">`);
  return L.join('\n');
}
export function validUrl(u: string): boolean { try { const x = new URL(u); return x.protocol === 'https:' || x.protocol === 'http:'; } catch { return false; } }
