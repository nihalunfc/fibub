// Pure logic for the email signature maker: table-based, inline-styled HTML. No DOM.
export type Sig = { name: string; role: string; company: string; phone: string; email: string; website: string; address: string; image: string; accent: string };
export type Layout = 'classic' | 'compact' | 'banner';

export const esc = (s: string): string => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export const safeColour = (c: string): string => (/^#[0-9a-f]{6}$/i.test(c.trim()) ? c.trim() : '#1a56db');

// Only http(s) image addresses are allowed in the output.
export const safeUrl = (u: string): string => {
  const t = u.trim();
  if (!t) return '';
  const full = /^[a-z][a-z0-9+.-]*:/i.test(t) ? t : 'https://' + t;
  return /^https?:\/\/[^\s"'<>]+$/i.test(full) ? full : '';
};

const telHref = (p: string): string => 'tel:' + p.replace(/[^\d+]/g, '');
const FONT = 'font-family:Arial,Helvetica,sans-serif;';

// placeholder: when true, the image is drawn as a grey box so the preview loads nothing from outside.
export function buildSignature(d: Sig, layout: Layout = 'classic', placeholder = false): string {
  const a = safeColour(d.accent);
  const img = safeUrl(d.image);
  const web = safeUrl(d.website);
  const line = (html: string, style = '') => `<tr><td style="${FONT}font-size:13px;line-height:18px;color:#444444;${style}">${html}</td></tr>`;
  const link = (href: string, text: string) => `<a href="${esc(href)}" style="color:${a};text-decoration:none;">${esc(text)}</a>`;
  const imgHtml = (size: number): string => {
    if (!img) return '';
    if (placeholder) return `<div style="width:${size}px;height:${size}px;background:#dddddd;color:#666666;${FONT}font-size:11px;line-height:${size}px;text-align:center;">image</div>`;
    return `<img src="${esc(img)}" width="${size}" height="${size}" alt="${esc(d.name || d.company || 'Logo')}" style="display:block;border:0;width:${size}px;height:${size}px;" />`;
  };
  const contacts: string[] = [];
  if (d.phone.trim()) contacts.push(`<span style="color:#888888;">T</span> ${link(telHref(d.phone), d.phone.trim())}`);
  if (d.email.trim()) contacts.push(`<span style="color:#888888;">E</span> ${link('mailto:' + d.email.trim(), d.email.trim())}`);
  if (web) contacts.push(`<span style="color:#888888;">W</span> ${link(web, web.replace(/^https?:\/\//i, '').replace(/\/$/, ''))}`);
  const nameRows = (): string => [
    d.name.trim() && line(`<strong>${esc(d.name.trim())}</strong>`, `font-size:16px;line-height:22px;color:#111111;`),
    (d.role.trim() || d.company.trim()) && line([d.role.trim() && esc(d.role.trim()), d.company.trim() && `<strong style="color:${a};">${esc(d.company.trim())}</strong>`].filter(Boolean).join(' | ')),
  ].filter(Boolean).join('');
  const table = (inner: string) => `<table cellpadding="0" cellspacing="0" border="0" role="presentation" style="border-collapse:collapse;${FONT}">${inner}</table>`;
  const addr = d.address.trim() ? line(esc(d.address.trim()), 'color:#777777;') : '';

  if (layout === 'compact') {
    const rows = [nameRows(), contacts.length ? line(contacts.join(' &nbsp;|&nbsp; ')) : '', addr].join('');
    return table(`<tr><td style="padding-left:10px;border-left:3px solid ${a};">${table(rows)}</td></tr>`);
  }
  if (layout === 'banner') {
    const rows = [nameRows(), ...contacts.map((c) => line(c)), addr].join('');
    const top = img ? `<tr><td style="padding-bottom:8px;">${imgHtml(64)}</td></tr>` : '';
    return table(`${top}<tr><td style="padding-bottom:8px;border-bottom:3px solid ${a};">${table(rows)}</td></tr>`);
  }
  const rows = [nameRows(), ...contacts.map((c) => line(c)), addr].join('');
  const left = img ? `<td valign="top" style="padding-right:14px;">${imgHtml(80)}</td>` : '';
  const border = img ? `border-left:3px solid ${a};padding-left:14px;` : '';
  return table(`<tr>${left}<td valign="top" style="${border}">${table(rows)}</td></tr>`);
}

export function plainText(d: Sig): string {
  const web = safeUrl(d.website);
  return [d.name.trim(), [d.role.trim(), d.company.trim()].filter(Boolean).join(' | '), d.phone.trim(), d.email.trim(), web.replace(/^https?:\/\//i, ''), d.address.trim()].filter(Boolean).join('\n');
}

// Gmail and Outlook limits are not hard, but small signatures are safer.
export function sizeNote(html: string): string | null {
  return html.length > 10000 ? 'This signature is long. Gmail allows up to 10,000 characters in a signature.' : null;
}
