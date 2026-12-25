// Format checks for bank details. Nothing is looked up or sent anywhere. Plain maths, no DOM.
export type Part = { label: string; value: string; meaning: string };
export type Check = { ok: boolean | null; summary: string; parts: Part[] };

export const IBAN_LENGTHS: Record<string, number> = {
  AD: 24, AE: 23, AL: 28, AT: 20, AZ: 28, BA: 20, BE: 16, BG: 22, BH: 22, BR: 29, BY: 28, CH: 21, CR: 22, CY: 28, CZ: 24, DE: 22, DK: 18, DO: 28, EE: 20, EG: 29, ES: 24, FI: 18, FO: 18, FR: 27, GB: 22, GE: 22, GI: 23, GL: 18, GR: 27, GT: 28, HR: 21, HU: 28, IE: 22, IL: 23, IQ: 23, IS: 26, IT: 27, JO: 30, KW: 30, KZ: 20, LB: 28, LC: 32, LI: 21, LT: 20, LU: 20, LV: 21, LY: 25, MC: 27, MD: 24, ME: 22, MK: 19, MR: 27, MT: 31, MU: 30, NL: 18, NO: 15, PK: 24, PL: 28, PS: 29, PT: 25, QA: 29, RO: 24, RS: 22, SA: 24, SC: 31, SD: 18, SE: 24, SI: 19, SK: 24, SM: 27, ST: 25, SV: 28, TL: 23, TN: 24, TR: 26, UA: 29, VA: 22, VG: 24, XK: 20,
};

const clean = (s: string) => s.replace(/[\s\-.]/g, '');

/** Remainder of a long digit string divided by 97, done in chunks so nothing overflows. */
export function mod97(digits: string): number {
  let r = 0;
  for (const ch of digits) r = (r * 10 + Number(ch)) % 97;
  return r;
}

export function checkIban(raw: string): Check {
  const s = clean(raw).toUpperCase();
  if (!s) return { ok: null, summary: 'Type an IBAN to check it.', parts: [] };
  if (!/^[A-Z0-9]+$/.test(s)) return { ok: false, summary: 'An IBAN has only letters and numbers (spaces are fine).', parts: [] };
  if (!/^[A-Z]{2}\d{2}/.test(s)) return { ok: false, summary: 'An IBAN starts with 2 letters (the country) and 2 check digits.', parts: [] };
  const cc = s.slice(0, 2), want = IBAN_LENGTHS[cc];
  const parts: Part[] = [
    { label: 'Country', value: cc, meaning: want ? 'Two-letter country code.' : 'This country is not in our IBAN list.' },
    { label: 'Check digits', value: s.slice(2, 4), meaning: 'Two digits that catch typing mistakes (mod 97 test).' },
    { label: 'Bank and account', value: s.slice(4), meaning: 'The national bank code, branch and account number, in that country\'s own layout.' },
  ];
  if (!want) return { ok: false, summary: `${cc} is not a country that uses IBANs in our table. (The USA, Canada and India do not use IBANs.)`, parts };
  if (s.length !== want) return { ok: false, summary: `A ${cc} IBAN has ${want} characters. This one has ${s.length}.`, parts };
  const moved = s.slice(4) + s.slice(0, 4);
  const digits = moved.replace(/[A-Z]/g, (c) => String(c.charCodeAt(0) - 55));
  const good = mod97(digits) === 1;
  return { ok: good, summary: good ? `Format is valid: ${want} characters for ${cc} and the mod 97 check passes. This does not prove the account exists.` : 'The length is right but the check digits do not match: there is probably a typing mistake.', parts };
}

export function checkBic(raw: string): Check {
  const s = clean(raw).toUpperCase();
  if (!s) return { ok: null, summary: 'Type a SWIFT/BIC code to check it.', parts: [] };
  if (s.length !== 8 && s.length !== 11) return { ok: false, summary: `A SWIFT/BIC code has 8 or 11 characters. This one has ${s.length}.`, parts: [] };
  const re = /^([A-Z]{4})([A-Z]{2})([A-Z0-9]{2})([A-Z0-9]{3})?$/;
  const m = re.exec(s);
  if (!m) return { ok: false, summary: 'Format: 4 letters (bank), 2 letters (country), 2 letters or digits (place), then optional 3 letters or digits (branch).', parts: [] };
  const parts: Part[] = [
    { label: 'Bank code', value: m[1], meaning: 'Four letters that name the bank.' },
    { label: 'Country', value: m[2], meaning: 'Two-letter country code of the bank.' },
    { label: 'Place', value: m[3], meaning: 'Two characters for the bank\'s city or region. A 1 in the second place often means a test code, 0 a test BIC.' },
    { label: 'Branch', value: m[4] || 'none', meaning: m[4] ? 'Three characters for a branch. XXX means the head office.' : 'Eight characters means the main office.' },
  ];
  return { ok: true, summary: 'Format is valid. This does not prove the bank exists.', parts };
}

export function checkIfsc(raw: string): Check {
  const s = clean(raw).toUpperCase();
  if (!s) return { ok: null, summary: 'Type an IFSC code to check it.', parts: [] };
  if (s.length !== 11) return { ok: false, summary: `An IFSC has 11 characters. This one has ${s.length}.`, parts: [] };
  const m = /^([A-Z]{4})0([A-Z0-9]{6})$/.exec(s);
  if (!m) return { ok: false, summary: 'Format: 4 letters (bank), the digit 0, then 6 letters or digits (branch).', parts: [] };
  return { ok: true, summary: 'Format is valid. This does not prove the branch exists.', parts: [
    { label: 'Bank code', value: m[1], meaning: 'Four letters that name the bank.' },
    { label: 'Zero', value: '0', meaning: 'Always 0 (kept for future use).' },
    { label: 'Branch code', value: m[2], meaning: 'Six characters that identify the branch.' },
  ] };
}

export function abaSum(d: string): number {
  const n = d.split('').map(Number);
  return (3 * (n[0] + n[3] + n[6]) + 7 * (n[1] + n[4] + n[7]) + (n[2] + n[5] + n[8])) % 10;
}
export function checkAba(raw: string): Check {
  const s = clean(raw);
  if (!s) return { ok: null, summary: 'Type a 9-digit US routing number to check it.', parts: [] };
  if (!/^\d+$/.test(s)) return { ok: false, summary: 'A routing number has digits only.', parts: [] };
  if (s.length !== 9) return { ok: false, summary: `A US ABA routing number has 9 digits. This one has ${s.length}.`, parts: [] };
  const good = abaSum(s) === 0;
  return { ok: good, summary: good ? 'Format is valid: the 3-7-1 checksum passes. This does not prove the bank exists.' : 'The checksum fails (3x digits 1, 4, 7 plus 7x digits 2, 5, 8 plus digits 3, 6, 9 must be a multiple of 10): probably a typing mistake.', parts: [
    { label: 'Federal Reserve district', value: s.slice(0, 2), meaning: 'Usually 01 to 12 for banks (21 to 32 for some thrifts and credit unions).' },
    { label: 'Check routing symbol', value: s.slice(2, 4), meaning: 'Identifies the Federal Reserve check processing office.' },
    { label: 'Bank identifier', value: s.slice(4, 8), meaning: 'Identifies the bank.' },
    { label: 'Check digit', value: s.slice(8), meaning: 'The last digit makes the checksum work.' },
  ] };
}

const CA_BANKS: Record<string, string> = { '001': 'Bank of Montreal', '002': 'Scotiabank', '003': 'Royal Bank of Canada', '004': 'TD Canada Trust', '006': 'National Bank of Canada', '010': 'CIBC' };
export function checkCa(transitRaw: string, instRaw: string): Check {
  const t = clean(transitRaw), i = clean(instRaw);
  if (!t && !i) return { ok: null, summary: 'Type the 5-digit transit number and the 3-digit institution number.', parts: [] };
  const problems: string[] = [];
  if (!/^\d{5}$/.test(t)) problems.push('The transit (branch) number has exactly 5 digits.');
  if (!/^\d{3}$/.test(i)) problems.push('The institution number has exactly 3 digits.');
  const parts: Part[] = [
    { label: 'Transit number', value: t, meaning: 'Five digits that identify the branch.' },
    { label: 'Institution number', value: i, meaning: CA_BANKS[i] ? `Three digits that identify the bank (${CA_BANKS[i]}).` : 'Three digits that identify the bank or credit union.' },
  ];
  if (problems.length) return { ok: false, summary: problems.join(' '), parts };
  parts.push({ label: 'Electronic format', value: `0${i}${t}`, meaning: 'Some forms want it as 0 + institution + transit (9 digits). Paper cheques show transit-institution.' });
  return { ok: true, summary: `Format is valid (${t}-${i}). No checksum exists for these, so a typing slip cannot be caught.`, parts };
}

export function checkSort(sortRaw: string, accRaw: string): Check {
  const s = clean(sortRaw), a = clean(accRaw);
  if (!s) return { ok: null, summary: 'Type a 6-digit UK sort code (and, if you like, the 8-digit account number).', parts: [] };
  if (!/^\d{6}$/.test(s)) return { ok: false, summary: 'A UK sort code has exactly 6 digits, usually written 12-34-56.', parts: [] };
  const parts: Part[] = [{ label: 'Sort code', value: `${s.slice(0, 2)}-${s.slice(2, 4)}-${s.slice(4)}`, meaning: 'Six digits that identify the bank and branch; the first two or so point to the bank.' }];
  if (a) {
    if (!/^\d{6,8}$/.test(a)) return { ok: false, summary: 'A UK account number has 8 digits (some older ones have 6 or 7).', parts };
    parts.push({ label: 'Account number', value: a, meaning: a.length === 8 ? 'Eight digits that identify the account.' : 'Shorter than 8: banks usually pad it with zeros at the front.' });
  }
  return { ok: true, summary: 'Format is valid. This does not prove the account exists (banks also run a separate modulus check).', parts };
}

export function luhn(d: string): boolean {
  let sum = 0, alt = false;
  for (let i = d.length - 1; i >= 0; i--) {
    let x = d.charCodeAt(i) - 48;
    if (alt) { x *= 2; if (x > 9) x -= 9; }
    sum += x; alt = !alt;
  }
  return sum % 10 === 0;
}

export function cardNetwork(d: string): string {
  const p = (n: number) => Number(d.slice(0, n));
  if (/^4/.test(d)) return 'Visa';
  if ((p(2) >= 51 && p(2) <= 55) || (p(4) >= 2221 && p(4) <= 2720)) return 'Mastercard';
  if (/^3[47]/.test(d)) return 'American Express';
  if (/^6011/.test(d) || (p(3) >= 644 && p(3) <= 649) || (p(6) >= 622126 && p(6) <= 622925)) return 'Discover';
  if (/^62/.test(d)) return 'UnionPay';
  if (/^65/.test(d)) return 'Discover or RuPay';
  if (/^(60|81|82|508)/.test(d)) return 'RuPay';
  if (/^(36|38|39|30[0-5])/.test(d)) return 'Diners Club';
  if (p(4) >= 3528 && p(4) <= 3589) return 'JCB';
  return 'Unknown network';
}

export function checkCard(raw: string): Check {
  const s = clean(raw);
  if (!s) return { ok: null, summary: 'Type a card number to check its format. It is not stored or sent anywhere.', parts: [] };
  if (!/^\d+$/.test(s)) return { ok: false, summary: 'A card number has digits only.', parts: [] };
  if (s.length < 12 || s.length > 19) return { ok: false, summary: `Card numbers have 12 to 19 digits (most have 15 or 16). This one has ${s.length}.`, parts: [] };
  const good = luhn(s);
  return { ok: good, summary: good ? 'Format is valid: the Luhn check passes. This does not mean the card is real or active.' : 'The Luhn check fails: probably a typing mistake.', parts: [
    { label: 'Network', value: cardNetwork(s), meaning: 'Guessed from the first digits.' },
    { label: 'Issuer number (first 6 to 8 digits)', value: s.slice(0, 6), meaning: 'Identifies the card network and the bank that issued the card.' },
    { label: 'Account number', value: s.slice(6, -1) || '-', meaning: 'Identifies the account at the issuer.' },
    { label: 'Check digit', value: s.slice(-1), meaning: 'The last digit makes the Luhn sum a multiple of 10.' },
  ] };
}
