// Contacts (vCard 2.1, 3.0, 4.0) reader, duplicate finder, merger and CSV converter. Plain TypeScript, no DOM.
export type Typed = { type: string; value: string };
export type Adr = { type: string; parts: string[] }; // pobox, ext, street, city, region, postcode, country
export type Contact = { fn: string; family: string; given: string; middle: string; org: string; title: string; phones: Typed[]; emails: Typed[]; adrs: Adr[]; urls: string[]; note: string; bday: string };
export const blank = (): Contact => ({ fn: '', family: '', given: '', middle: '', org: '', title: '', phones: [], emails: [], adrs: [], urls: [], note: '', bday: '' });

function qpDecode(s: string, charset: string): string {
  const bytes: number[] = [];
  for (let i = 0; i < s.length; i++) {
    if (s[i] === '=' && /^[0-9A-Fa-f]{2}$/.test(s.slice(i + 1, i + 3))) { bytes.push(parseInt(s.slice(i + 1, i + 3), 16)); i += 2; }
    else for (const b of new TextEncoder().encode(s[i])) bytes.push(b);
  }
  try { return new TextDecoder(charset || 'utf-8').decode(new Uint8Array(bytes)); } catch { return new TextDecoder().decode(new Uint8Array(bytes)); }
}
/** Split on separators that are not escaped with a backslash. */
const splitUnescaped = (s: string, sep: string) => { const out: string[] = []; let cur = ''; for (let i = 0; i < s.length; i++) { if (s[i] === '\\' && i + 1 < s.length) { cur += s[i] + s[i + 1]; i++; } else if (s[i] === sep) { out.push(cur); cur = ''; } else cur += s[i]; } out.push(cur); return out; };
const unesc = (s: string) => s.replace(/\\([nN,;\\])/g, (_m, c) => (c === 'n' || c === 'N' ? '\n' : c));
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');

export function unfoldVcf(text: string): string[] {
  const raw = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n').split('\n');
  const out: string[] = [];
  for (let i = 0; i < raw.length; i++) {
    let l = raw[i];
    if (/ENCODING=QUOTED-PRINTABLE|;QUOTED-PRINTABLE/i.test(l.split(':')[0])) while (/=$/.test(l) && i + 1 < raw.length) l = l.slice(0, -1) + raw[++i];
    if (/^[ \t]/.test(l) && out.length) out[out.length - 1] += l.slice(1); else out.push(l);
  }
  return out.filter((l) => l.trim());
}

const SKIP = new Set(['ENCODING', 'CHARSET', 'VALUE', 'LANGUAGE', 'PREF', 'PID', 'ALTID', 'LABEL', 'GEO', 'TZ', 'MEDIATYPE']);
function head(h: string) {
  const parts = splitQuoted(h); const name = parts[0].replace(/^[\w-]+\./, '').toUpperCase();
  const types: string[] = []; let enc = '', charset = '';
  for (const p of parts.slice(1)) {
    const e = p.indexOf('='); const k = (e < 0 ? 'TYPE' : p.slice(0, e)).toUpperCase(), v = (e < 0 ? p : p.slice(e + 1)).replace(/^"|"$/g, '');
    if (k === 'ENCODING') enc = v.toUpperCase(); else if (k === 'CHARSET') charset = v;
    else if (e < 0 && /^QUOTED-PRINTABLE$/i.test(p)) enc = 'QUOTED-PRINTABLE';
    else if (k === 'TYPE') types.push(...v.split(',').map((x) => x.toLowerCase())); else if (!SKIP.has(k)) { /* ignore */ }
  }
  return { name, types, enc, charset };
}
function splitQuoted(s: string) { const o: string[] = []; let c = '', q = false; for (const ch of s) { if (ch === '"') q = !q; if (ch === ';' && !q) { o.push(c); c = ''; } else c += ch; } o.push(c); return o; }

export function parseVcf(text: string): Contact[] {
  const lines = unfoldVcf(text), out: Contact[] = [];
  let c: Contact | null = null, hasN = false;
  for (const line of lines) {
    const u = line.trim().toUpperCase();
    if (u === 'BEGIN:VCARD') { c = blank(); hasN = false; continue; }
    if (u === 'END:VCARD') { if (c) { if (!c.fn) c.fn = [c.given, c.middle, c.family].filter(Boolean).join(' ') || c.org; if (!hasN && c.fn && !c.given && !c.family) { const i = c.fn.lastIndexOf(' '); if (i > 0) { c.given = c.fn.slice(0, i); c.family = c.fn.slice(i + 1); } else c.given = c.fn; } out.push(c); } c = null; continue; }
    if (!c) continue;
    const colon = line.indexOf(':'); if (colon < 0) continue;
    const h = head(line.slice(0, colon)); let v = line.slice(colon + 1);
    const qp = h.enc === 'QUOTED-PRINTABLE';
    const val = (s: string) => unesc(qp ? qpDecode(s, h.charset) : s);
    const typeOf = (def: string) => h.types.filter((t) => t !== 'pref' && t !== 'voice' && t !== 'internet').join(',') || def;
    switch (h.name) {
      case 'FN': c.fn = val(v).trim(); break;
      case 'N': { const p = splitUnescaped(qp ? qpDecode(v, h.charset) : v, ';').map(unesc); c.family = (p[0] || '').trim(); c.given = (p[1] || '').trim(); c.middle = (p[2] || '').trim(); hasN = !!(c.family || c.given); break; }
      case 'ORG': c.org = splitUnescaped(qp ? qpDecode(v, h.charset) : v, ';').map(unesc).filter(Boolean).join(', '); break;
      case 'TITLE': c.title = val(v); break;
      case 'TEL': v = val(v).replace(/^tel:/i, '').trim(); if (v) c.phones.push({ type: typeOf(''), value: v }); break;
      case 'EMAIL': v = val(v).replace(/^mailto:/i, '').trim(); if (v) c.emails.push({ type: typeOf(''), value: v }); break;
      case 'ADR': { const p = splitUnescaped(qp ? qpDecode(v, h.charset) : v, ';').map(unesc); while (p.length < 7) p.push(''); if (p.some(Boolean)) c.adrs.push({ type: typeOf(''), parts: p.slice(0, 7) }); break; }
      case 'URL': if (val(v)) c.urls.push(val(v)); break;
      case 'NOTE': c.note = val(v); break;
      case 'BDAY': c.bday = v.trim(); break;
    }
  }
  return out;
}

// ---- duplicates and merging ----
export const phoneKey = (p: string) => { const d = p.replace(/\D/g, ''); return d.length >= 7 ? (d.length >= 10 ? d.slice(-10) : d) : ''; };
export const emailKey = (e: string) => e.trim().toLowerCase();
const keys = (c: Contact) => [...c.phones.map((p) => phoneKey(p.value)).filter(Boolean).map((k) => 'p' + k), ...c.emails.map((e) => emailKey(e.value)).filter(Boolean).map((k) => 'e' + k)];

/** Groups of indices that share a phone number (same digits, last 10 compared) or an email address. */
export function findDuplicates(list: Contact[]): number[][] {
  const parent = list.map((_, i) => i); const find = (x: number): number => (parent[x] === x ? x : (parent[x] = find(parent[x])));
  const seen = new Map<string, number>();
  list.forEach((c, i) => { for (const k of keys(c)) { const j = seen.get(k); if (j === undefined) seen.set(k, i); else parent[find(i)] = find(j); } });
  const g = new Map<number, number[]>(); list.forEach((_, i) => { const r = find(i); g.set(r, [...(g.get(r) || []), i]); });
  return [...g.values()].filter((a) => a.length > 1);
}

export function mergeContacts(cs: Contact[]): Contact {
  const m = blank();
  for (const c of cs) {
    if (c.fn.length > m.fn.length) { m.fn = c.fn; }
    for (const k of ['family', 'given', 'middle', 'org', 'title', 'bday'] as const) if (!m[k] && c[k]) m[k] = c[k];
    for (const p of c.phones) if (!m.phones.some((x) => phoneKey(x.value) === phoneKey(p.value) && phoneKey(p.value))) m.phones.push(p);
    for (const e of c.emails) if (!m.emails.some((x) => emailKey(x.value) === emailKey(e.value))) m.emails.push(e);
    for (const a of c.adrs) if (!m.adrs.some((x) => x.parts.join('|').toLowerCase() === a.parts.join('|').toLowerCase())) m.adrs.push(a);
    for (const u of c.urls) if (!m.urls.includes(u)) m.urls.push(u);
    if (c.note && !m.note.includes(c.note)) m.note = m.note ? m.note + '\n' + c.note : c.note;
  }
  return m;
}
/** Merge every duplicate group, keep the rest. Order follows the first member of each group. */
export function dedupe(list: Contact[]): Contact[] {
  const groups = findDuplicates(list), gone = new Set<number>(), repl = new Map<number, Contact>();
  for (const g of groups) { repl.set(g[0], mergeContacts(g.map((i) => list[i]))); g.slice(1).forEach((i) => gone.add(i)); }
  return list.flatMap((c, i) => (gone.has(i) ? [] : [repl.get(i) || c]));
}

// ---- writing ----
function fold(line: string): string {
  const enc = new TextEncoder(); if (enc.encode(line).length <= 75) return line;
  const out: string[] = []; let cur = '', len = 0;
  for (const ch of line) { const b = enc.encode(ch).length, max = out.length ? 74 : 75; if (len + b > max) { out.push(cur); cur = ''; len = 0; } cur += ch; len += b; }
  out.push(cur); return out.join('\r\n ');
}
const T3 = (t: string) => (t ? ';TYPE=' + t.split(',').map((x) => x.toUpperCase()).join(',') : '');
export function toVcf(list: Contact[]): string {
  const out: string[] = [];
  for (const c of list) {
    out.push('BEGIN:VCARD', 'VERSION:3.0');
    out.push('FN:' + esc(c.fn || [c.given, c.family].filter(Boolean).join(' ') || c.org || 'No name'));
    out.push(`N:${esc(c.family)};${esc(c.given)};${esc(c.middle)};;`);
    if (c.org) out.push('ORG:' + esc(c.org)); if (c.title) out.push('TITLE:' + esc(c.title));
    for (const p of c.phones) out.push(`TEL${T3(p.type)}:${p.value}`);
    for (const e of c.emails) out.push(`EMAIL${T3(e.type)}:${e.value}`);
    for (const a of c.adrs) out.push(`ADR${T3(a.type)}:${a.parts.map(esc).join(';')}`);
    for (const u of c.urls) out.push('URL:' + u);
    if (c.bday) out.push('BDAY:' + c.bday); if (c.note) out.push('NOTE:' + esc(c.note));
    out.push('END:VCARD');
  }
  return out.map(fold).join('\r\n') + (out.length ? '\r\n' : '');
}

// ---- CSV ----
const cell = (s: string) => (/[",\r\n]/.test(s) ? '"' + s.replace(/"/g, '""') + '"' : s);
const label = (t: string) => (/cell|mobile/.test(t) ? 'Mobile' : /home/.test(t) ? 'Home' : /work|business/.test(t) ? 'Work' : 'Other');
const adrText = (a: Adr) => [a.parts[2], a.parts[3], a.parts[4], a.parts[5], a.parts[6]].filter(Boolean).join(', ');
export function toCsv(list: Contact[], style: 'google' | 'outlook'): string {
  const rows: string[][] = [];
  if (style === 'google') {
    rows.push(['First Name', 'Middle Name', 'Last Name', 'Organization Name', 'Organization Title', 'Birthday', 'Notes', 'Website 1 - Value', 'E-mail 1 - Label', 'E-mail 1 - Value', 'E-mail 2 - Label', 'E-mail 2 - Value', 'Phone 1 - Label', 'Phone 1 - Value', 'Phone 2 - Label', 'Phone 2 - Value', 'Phone 3 - Label', 'Phone 3 - Value', 'Address 1 - Formatted']);
    for (const c of list) {
      const e = c.emails, p = c.phones;
      rows.push([c.given || c.fn, c.middle, c.family, c.org, c.title, c.bday, c.note, c.urls[0] || '', e[0] ? label(e[0].type) : '', e[0]?.value || '', e[1] ? label(e[1].type) : '', e[1]?.value || '', p[0] ? label(p[0].type) : '', p[0]?.value || '', p[1] ? label(p[1].type) : '', p[1]?.value || '', p[2] ? label(p[2].type) : '', p[2]?.value || '', c.adrs[0] ? adrText(c.adrs[0]) : '']);
    }
  } else {
    rows.push(['First Name', 'Middle Name', 'Last Name', 'Company', 'Job Title', 'E-mail Address', 'E-mail 2 Address', 'E-mail 3 Address', 'Mobile Phone', 'Home Phone', 'Business Phone', 'Other Phone', 'Home Street', 'Home City', 'Home State', 'Home Postal Code', 'Home Country/Region', 'Notes', 'Birthday', 'Web Page']);
    for (const c of list) {
      const ph = (l: string) => c.phones.filter((p) => label(p.type) === l).map((p) => p.value).join(' / ');
      const a = c.adrs[0]?.parts || [];
      rows.push([c.given || c.fn, c.middle, c.family, c.org, c.title, c.emails[0]?.value || '', c.emails[1]?.value || '', c.emails[2]?.value || '', ph('Mobile'), ph('Home'), ph('Work'), ph('Other'), a[2] || '', a[3] || '', a[4] || '', a[5] || '', a[6] || '', c.note, c.bday, c.urls[0] || '']);
    }
  }
  return rows.map((r) => r.map(cell).join(',')).join('\r\n') + '\r\n';
}

export function parseCsv(text: string): string[][] {
  const rows: string[][] = []; let row: string[] = [], cur = '', q = false;
  const t = text.replace(/^\uFEFF/, '');
  for (let i = 0; i < t.length; i++) {
    const ch = t[i];
    if (q) { if (ch === '"') { if (t[i + 1] === '"') { cur += '"'; i++; } else q = false; } else cur += ch; }
    else if (ch === '"') q = true;
    else if (ch === ',') { row.push(cur); cur = ''; }
    else if (ch === '\n' || ch === '\r') { if (ch === '\r' && t[i + 1] === '\n') i++; row.push(cur); cur = ''; if (row.some((x) => x.trim())) rows.push(row); row = []; }
    else cur += ch;
  }
  row.push(cur); if (row.some((x) => x.trim())) rows.push(row);
  return rows;
}

/** CSV with a header row (Google, Outlook or your own) to contacts. */
export function csvToContacts(text: string): Contact[] {
  const rows = parseCsv(text); if (rows.length < 2) return [];
  const hs = rows[0].map((h) => h.toLowerCase().replace(/[^a-z0-9]/g, ''));
  const out: Contact[] = [];
  for (const r of rows.slice(1)) {
    const c = blank(); const adr = ['', '', '', '', '', '', ''];
    hs.forEach((h, i) => {
      const v = (r[i] || '').trim(); if (!v || /label$|type$/.test(h)) return;
      if (/mail/.test(h)) c.emails.push({ type: /home/.test(h) ? 'home' : /work|business/.test(h) ? 'work' : '', value: v });
      else if (/phone|mobile|tel|fax/.test(h) && !/^organization/.test(h)) c.phones.push({ type: /mobile|cell/.test(h) ? 'cell' : /home/.test(h) ? 'home' : /work|business/.test(h) ? 'work' : '', value: v });
      else if (h === 'firstname' || h === 'givenname') c.given = v;
      else if (h === 'lastname' || h === 'familyname' || h === 'surname') c.family = v;
      else if (h === 'middlename' || h === 'additionalname') c.middle = v;
      else if (h === 'name' || h === 'fullname' || h === 'displayname') c.fn = v;
      else if (/^(company|organization|organizationname|org)$/.test(h)) c.org = v;
      else if (/^(jobtitle|title|organizationtitle)$/.test(h)) c.title = v;
      else if (/^(notes|note)$/.test(h)) c.note = v;
      else if (/birthday|bday|birthdate/.test(h)) c.bday = v;
      else if (/web|url/.test(h)) c.urls.push(v);
      else if (/street/.test(h)) adr[2] = v; else if (/city/.test(h)) adr[3] = v; else if (/state|region$|province/.test(h) && !/country/.test(h)) adr[4] = v;
      else if (/postal|zip/.test(h)) adr[5] = v; else if (/country/.test(h)) adr[6] = v;
      else if (/^address/.test(h)) adr[2] = adr[2] || v;
    });
    if (adr.some(Boolean)) c.adrs.push({ type: 'home', parts: adr });
    c.fn = c.fn || [c.given, c.middle, c.family].filter(Boolean).join(' ') || c.org;
    if (c.fn || c.phones.length || c.emails.length) out.push(c);
  }
  return out;
}
