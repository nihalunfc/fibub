// Markdown to HTML (reuses the site's safe converter) and HTML to Markdown (a walk over DOM-like nodes).
import { markdownToHtml } from '../docs/markdown.ts';

export type Nodeish = { nodeType: number; nodeName: string; textContent: string | null; childNodes: ArrayLike<Nodeish>; getAttribute?: (n: string) => string | null };

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

// Image addresses: only http(s), data:image and relative paths. Anything else (javascript:, etc.) is dropped.
export function safeImageUrl(u: string): string | null {
  const t = u.trim();
  if (!t || /[\s"<>]/.test(t)) return null;
  if (/^(https?:\/\/|data:image\/(png|jpe?g|gif|webp);base64,)/i.test(t)) return t;
  if (/^[a-z][a-z0-9+.-]*:/i.test(t)) return null;
  return t;
}

// Markdown text to an HTML fragment. Raw HTML in the Markdown is shown as text, never run.
export function mdToHtml(md: string): string {
  const imgs: Record<string, string> = {};
  let n = 0;
  const prepared = md.replace(/!\[([^\]]*)\]\(((?:[^()\s]|\([^()\s]*\))+)(?:\s+"[^"]*")?\)/g, (m, alt, url) => {
    const safe = safeImageUrl(url);
    if (!safe) return alt;
    const key = 'img' + n++;
    imgs[key] = safe;
    return `![${alt}](${key})`;
  });
  return markdownToHtml(prepared, { images: imgs }).html;
}

export function htmlDocument(body: string, title = 'Document'): string {
  return `<!DOCTYPE html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>${esc(title)}</title>\n</head>\n<body>\n${body}\n</body>\n</html>\n`;
}

// ---- HTML to Markdown ----
const BLOCK = new Set(['p', 'div', 'section', 'article', 'header', 'footer', 'main', 'nav', 'aside', 'figure', 'figcaption']);

function inline(n: Nodeish): string {
  return Array.from(n.childNodes).map(walk).join('');
}

function cellText(n: Nodeish): string {
  return inline(n).replace(/\s*\n\s*/g, ' ').replace(/\|/g, '\\|').trim();
}

function list(n: Nodeish, ordered: boolean, depth: number): string {
  const items = Array.from(n.childNodes).filter((c) => c.nodeName.toLowerCase() === 'li');
  const start = ordered ? parseInt(n.getAttribute?.('start') || '1', 10) || 1 : 1;
  const out = items.map((li, i) => {
    const mark = ordered ? `${start + i}. ` : '- ';
    const parts: string[] = [];
    let text = '';
    for (const c of Array.from(li.childNodes)) {
      const t = c.nodeName.toLowerCase();
      if (t === 'ul' || t === 'ol') { parts.push(text.trim()); text = ''; parts.push(list(c, t === 'ol', depth + 1)); }
      else text += walk(c);
    }
    if (text.trim()) parts.push(text.trim());
    const pad = ' '.repeat(mark.length);
    return mark + parts.filter(Boolean).join('\n').split('\n').map((l, k) => (k ? pad + l : l)).join('\n');
  });
  return out.join('\n');
}

function table(n: Nodeish): string {
  const rows: string[][] = [];
  const grab = (x: Nodeish) => {
    for (const c of Array.from(x.childNodes)) {
      const t = c.nodeName.toLowerCase();
      if (t === 'tr') rows.push(Array.from(c.childNodes).filter((d) => /^(td|th)$/i.test(d.nodeName)).map(cellText));
      else if (/^(thead|tbody|tfoot)$/.test(t)) grab(c);
    }
  };
  grab(n);
  if (!rows.length) return '';
  const w = Math.max(...rows.map((r) => r.length));
  const line = (r: string[]) => '| ' + Array.from({ length: w }, (_, i) => r[i] ?? '').join(' | ') + ' |';
  return [line(rows[0]), '| ' + Array(w).fill('---').join(' | ') + ' |', ...rows.slice(1).map(line)].join('\n');
}

function walk(n: Nodeish): string {
  if (n.nodeType === 3) return (n.textContent || '').replace(/\s+/g, ' ').replace(/([\\`*_\[\]])/g, '\\$1');
  if (n.nodeType !== 1) return '';
  const t = n.nodeName.toLowerCase();
  const attr = (k: string) => n.getAttribute?.(k) || '';
  switch (t) {
    case 'script': case 'style': case 'head': case 'title': case 'noscript': return '';
    case 'h1': case 'h2': case 'h3': case 'h4': case 'h5': case 'h6':
      return `\n\n${'#'.repeat(+t[1])} ${inline(n).replace(/\s+/g, ' ').trim()}\n\n`;
    case 'strong': case 'b': { const x = inline(n).trim(); return x ? `**${x}**` : ''; }
    case 'em': case 'i': { const x = inline(n).trim(); return x ? `*${x}*` : ''; }
    case 'del': case 's': case 'strike': { const x = inline(n).trim(); return x ? `~~${x}~~` : ''; }
    case 'code': { const x = n.textContent || ''; return x.includes('`') ? '`` ' + x + ' ``' : '`' + x + '`'; }
    case 'pre': {
      const code = Array.from(n.childNodes).find((c) => c.nodeName.toLowerCase() === 'code');
      const lang = (code?.getAttribute?.('class') || '').match(/(?:lang|language)-([\w+-]+)/)?.[1] || '';
      return `\n\n\`\`\`${lang}\n${(n.textContent || '').replace(/\n$/, '')}\n\`\`\`\n\n`;
    }
    case 'a': {
      const href = attr('href'), x = inline(n).trim();
      return href && !/^\s*javascript:/i.test(href) ? `[${x || href}](${href})` : x;
    }
    case 'img': { const src = attr('src'); return src && !/^\s*javascript:/i.test(src) ? `![${attr('alt')}](${src})` : ''; }
    case 'br': return '  \n';
    case 'hr': return '\n\n---\n\n';
    case 'blockquote': return '\n\n' + inline(n).trim().split('\n').map((l) => (l ? '> ' + l : '>')).join('\n') + '\n\n';
    case 'ul': case 'ol': return '\n\n' + list(n, t === 'ol', 0) + '\n\n';
    case 'table': return '\n\n' + table(n) + '\n\n';
    default: return BLOCK.has(t) ? '\n\n' + inline(n).trim() + '\n\n' : inline(n);
  }
}

export function htmlToMarkdown(root: Nodeish): string {
  return walk(root).replace(/[ \t]+\n/g, (m) => (m.startsWith('  ') && m.length >= 3 ? m : '\n')).replace(/\n{3,}/g, '\n\n').trim() + '\n';
}

// Cleaner output: take the id="..." off headings (they are only needed for in-page links).
export function stripHeadingIds(html: string): string {
  return html.replace(/<(h[1-6]) id="[^"]*">/g, '<$1>');
}
