// Phone number checker: turns the result of libphonenumber-js (MIT) into plain rows, and builds the bulk table and CSV.
// The library is passed in (the page loads it with import()), so this file has no imports and no DOM.
export type ParseFn = (text: string, country?: any) => any;
export type Row = {
  input: string; ok: boolean; valid: boolean; possible: boolean; type: string; country: string; callingCode: string;
  e164: string; international: string; national: string; rfc3966: string; note: string;
};

export const TYPES: Record<string, string> = {
  MOBILE: 'Mobile', FIXED_LINE: 'Fixed line (landline)', FIXED_LINE_OR_MOBILE: 'Fixed line or mobile (cannot tell apart)', TOLL_FREE: 'Toll free',
  PREMIUM_RATE: 'Premium rate (costs extra)', SHARED_COST: 'Shared cost', VOIP: 'Internet phone (VoIP)', PERSONAL_NUMBER: 'Personal number', PAGER: 'Pager', UAN: 'Company-wide number (UAN)', VOICEMAIL: 'Voicemail',
};
export const typeLabel = (t: string | undefined) => (t ? TYPES[t] || t : '');

/** Check one number against a default country (used when the number has no + code). */
export function analyse(parse: ParseFn, input: string, defaultCountry: string): Row {
  const raw = input.trim();
  const empty: Row = { input: raw, ok: false, valid: false, possible: false, type: '', country: '', callingCode: '', e164: '', international: '', national: '', rfc3966: '', note: '' };
  if (!raw) return empty;
  let p: any;
  try { p = parse(raw, defaultCountry || undefined); } catch { p = undefined; }
  if (!p) return { ...empty, note: 'This does not look like a phone number.' };
  const valid = !!p.isValid(), possible = !!p.isPossible();
  return {
    input: raw, ok: true, valid, possible, type: valid ? typeLabel(p.getType()) : '', country: p.country || '', callingCode: p.countryCallingCode ? '+' + p.countryCallingCode : '',
    e164: p.number || '', international: p.formatInternational(), national: p.formatNational(), rfc3966: p.getURI(),
    note: valid ? '' : possible ? 'The length is possible, but no number like this is in use in that country.' : 'The length is wrong for that country, or it is not a real number.',
  };
}

export const HEAD = ['Input', 'Valid', 'Possible', 'Type', 'Country', 'E.164', 'International', 'National', 'RFC 3966', 'Note'];
export const rowCells = (r: Row, name: (c: string) => string = (c) => c): string[] => [r.input, r.ok ? (r.valid ? 'yes' : 'no') : 'no', r.ok ? (r.possible ? 'yes' : 'no') : 'no', r.type, r.country ? name(r.country) : '', r.e164, r.international, r.national, r.rfc3966, r.note];

/** One number per line (blank lines skipped). */
export function bulk(parse: ParseFn, text: string, defaultCountry: string): Row[] {
  return text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean).map((l) => analyse(parse, l, defaultCountry));
}
const q = (v: string) => (/[",\r\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v);
export const toCsv = (rows: Row[], name?: (c: string) => string) => [HEAD, ...rows.map((r) => rowCells(r, name))].map((r) => r.map(q).join(',')).join('\n') + '\n';
