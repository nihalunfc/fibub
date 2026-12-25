// Work out what a scanned code holds (link, Wi-Fi, contact ...). Plain TypeScript, no DOM.
export type Kind = 'url' | 'wifi' | 'contact' | 'email' | 'phone' | 'sms' | 'geo' | 'event' | 'text' | 'unsafe';
export interface Parsed { kind: Kind; label: string; fields: [string, string][]; url?: string; host?: string }

const unesc = (s: string) => s.replace(/\\([\;,:"])/g, '$1');

export function parseWifi(t: string): Record<string, string> {
  const out: Record<string, string> = {};
  const body = t.slice(5);
  const re = /([A-Za-z]):((?:\\.|[^;\\])*);/g; let m: RegExpExecArray | null;
  while ((m = re.exec(body))) out[m[1].toUpperCase()] = unesc(m[2]);
  return out;
}

export function classify(raw: string): Parsed {
  const t = raw.trim();
  if (/^WIFI:/i.test(t)) {
    const w = parseWifi(t);
    return { kind: 'wifi', label: 'Wi-Fi network', fields: [['Network name', w.S || ''], ['Password', w.P || '(none)'], ['Security', w.T || 'none'], ['Hidden', w.H === 'true' ? 'yes' : 'no']] };
  }
  if (/^BEGIN:VCARD/i.test(t) || /^MECARD:/i.test(t)) {
    const f: [string, string][] = [];
    if (/^MECARD:/i.test(t)) {
      for (const part of t.slice(7).split(/;(?=[A-Z]+:)/)) { const [k, ...v] = part.replace(/;;?$/, '').split(':'); const val = v.join(':'); if (k === 'N') f.push(['Name', val.split(',').reverse().join(' ').trim()]); else if (k === 'TEL') f.push(['Phone', val]); else if (k === 'EMAIL') f.push(['Email', val]); else if (k === 'ADR') f.push(['Address', val.replace(/,+/g, ', ')]); else if (k === 'ORG') f.push(['Organisation', val]); }
    } else {
      for (const line of t.split(/\r?\n/)) { const m = line.match(/^([A-Z]+)(?:;[^:]*)?:(.*)$/i); if (!m) continue; const k = m[1].toUpperCase(), v = m[2].replace(/\\n/g, ', ').replace(/;+/g, ' ').trim(); if (k === 'FN') f.push(['Name', v]); else if (k === 'TEL') f.push(['Phone', v]); else if (k === 'EMAIL') f.push(['Email', v]); else if (k === 'ORG') f.push(['Organisation', v]); else if (k === 'ADR') f.push(['Address', v]); else if (k === 'URL') f.push(['Website', v]); else if (k === 'TITLE') f.push(['Title', v]); }
    }
    return { kind: 'contact', label: 'Contact card', fields: f };
  }
  if (/^BEGIN:VEVENT/i.test(t) || /^BEGIN:VCALENDAR/i.test(t)) return { kind: 'event', label: 'Calendar event', fields: [] };
  if (/^mailto:/i.test(t)) return { kind: 'email', label: 'Email address', fields: [['To', t.slice(7).split('?')[0]]] };
  if (/^tel:/i.test(t)) return { kind: 'phone', label: 'Phone number', fields: [['Number', t.slice(4)]] };
  if (/^smsto?:/i.test(t)) { const p = t.replace(/^smsto?:/i, '').split(':'); return { kind: 'sms', label: 'Text message', fields: [['To', p[0]], ['Message', p.slice(1).join(':')]] }; }
  if (/^geo:/i.test(t)) return { kind: 'geo', label: 'Map location', fields: [['Latitude, longitude', t.slice(4).split('?')[0]]] };
  if (/^(javascript|data|vbscript|file):/i.test(t)) return { kind: 'unsafe', label: 'Code or file link (not opened)', fields: [] };
  if (/^https?:\/\//i.test(t) || /^www\.[^\s]+\.[a-z]{2,}/i.test(t)) {
    const u = /^www\./i.test(t) ? 'https://' + t : t;
    try {
      const url = new URL(u);
      return { kind: 'url', label: 'Web link', fields: [['Site', url.hostname], ['Full address', url.href]], url: url.href, host: url.hostname };
    } catch { /* fall through to text */ }
  }
  return { kind: 'text', label: 'Plain text', fields: [] };
}

/** Plain-language cautions for a web link, based only on what the address itself looks like. */
export function linkWarnings(url: string): string[] {
  const out: string[] = [];
  let u: URL; try { u = new URL(url); } catch { return out; }
  if (u.protocol === 'http:') out.push('This link is not encrypted (http, not https).');
  if (/^\d{1,3}(\.\d{1,3}){3}$/.test(u.hostname)) out.push('The address is a bare number (an IP address), not a name.');
  if (u.hostname.startsWith('xn--') || u.hostname.includes('.xn--')) out.push('The site name uses look-alike letters (punycode). Check it carefully.');
  if (u.username || u.password) out.push('The address contains a user name or password part before the site name, a trick used to disguise links.');
  if (/(^|\.)(bit\.ly|tinyurl\.com|t\.co|goo\.gl|ow\.ly|is\.gd|cutt\.ly|rb\.gy|shorturl\.at)$/i.test(u.hostname)) out.push('This is a link shortener, so you cannot tell where it goes until you open it.');
  if (u.hostname.split('.').length > 4) out.push('The site name has many parts. Only the last two or three parts say who runs it.');
  return out;
}
