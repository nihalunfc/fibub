// Pure logic for the Reference list checker (#T1252). No DOM. The rules are fibub's own plain-language
// reading of the usual APA 7 and MLA 9 conventions, not copied from either manual: a nudge, not a verdict.
export type Style = 'apa' | 'mla';
export type Issue = { level: 'fix' | 'check'; msg: string };
export type Result = { text: string; issues: Issue[] };

/** Split a pasted list into references: blank lines separate them, or one per line when there are none. */
export function splitRefs(s: string): string[] {
  const t = s.replace(/\r/g, '').trim(); if (!t) return [];
  return (/\n\s*\n/.test(t) ? t.split(/\n\s*\n/) : t.split('\n')).map((x) => x.replace(/\s*\n\s*/g, ' ').trim()).filter(Boolean);
}
const strip = (s: string) => s.replace(/[*_]/g, '');
const URLRE = /https?:\/\/\S+/gi;
const INIT = /^(?:\p{Lu}\.(?:\s?-?\p{Lu}\.)*|\p{Lu}\.-\p{Lu}\.)$/u;
/** First author's surname (or first word for a group or title), lower case, for ordering. */
export function sortKey(ref: string): string {
  let t = strip(ref).replace(/^["“'(]+/, '').trim().toLowerCase();
  t = t.replace(/^(the|a|an)\s+/, '');
  const c = t.indexOf(','); const d = t.indexOf('.');
  const cut = c >= 0 && (d < 0 || c < d) ? c : d >= 0 ? d : t.length;
  return t.slice(0, cut).replace(/[^\p{L}\p{N}\s-]/gu, '').trim();
}
const tail = (s: string) => /https?:\/\/\S+$/i.test(s.replace(/\.$/, '')) ;

function common(raw: string, style: Style, out: Issue[]) {
  const t = strip(raw);
  if (/ {2,}/.test(raw)) out.push({ level: 'fix', msg: 'Two spaces in a row. Use one space.' });
  if (/\s[,.;:]/.test(t.replace(URLRE, ''))) out.push({ level: 'fix', msg: 'A space before a comma, full stop, colon or semicolon.' });
  if (/\.\./.test(t.replace(URLRE, '').replace(/\.\.\./g, ''))) out.push({ level: 'fix', msg: 'Two full stops in a row.' });
  const noUrl = t.replace(URLRE, ' ').replace(/\b10\.\d{4,9}\/\S+/g, ' ');
  if (/\d-\d/.test(noUrl) && /\b(?:pp?\.\s*)?\d+-\d+\b/.test(noUrl)) out.push({ level: 'check', msg: 'Use an en dash (–) in page ranges, such as 12–34, not a hyphen.' });
  // DOI and web addresses
  if (/\bdoi\s*:\s*10\./i.test(t)) out.push({ level: style === 'apa' ? 'fix' : 'check', msg: 'Write the DOI as a link: https://doi.org/10.xxxx/xxxxx.' });
  else if (/dx\.doi\.org/i.test(t)) out.push({ level: 'fix', msg: 'Use https://doi.org/ for a DOI, not dx.doi.org.' });
  else if (/http:\/\/doi\.org/i.test(t)) out.push({ level: 'fix', msg: 'Use https://doi.org/ (with the s) for a DOI.' });
  else if (/(^|\s)10\.\d{4,9}\/\S+/.test(t.replace(URLRE, ' '))) out.push({ level: 'fix', msg: 'A bare DOI needs the https://doi.org/ in front of it.' });
}

function apa(raw: string, out: Issue[]) {
  const t = strip(raw);
  const y = /\((\d{4}[a-z]?|n\.d\.)(?:,\s*[^)]+)?\)/.exec(t);
  if (!y) {
    if (/\b(?:19|20)\d{2}\b/.test(t)) out.push({ level: 'fix', msg: 'The year belongs in round brackets right after the authors, like (2020).' });
    else out.push({ level: 'fix', msg: 'No year found. Add (2020) after the authors, or (n.d.) if there is no date.' });
  }
  const authors = y ? t.slice(0, y.index).trim() : '';
  if (y) {
    if (!authors) out.push({ level: 'check', msg: 'Nothing before the year. APA starts with the author, or with the title if there is no author.' });
    else if (!authors.endsWith('.')) out.push({ level: 'fix', msg: 'Put a full stop after the authors, before the year bracket.' });
    if (t[y.index + y[0].length] !== '.') out.push({ level: 'fix', msg: 'Put a full stop after the closing bracket of the year: (2020).' });
  }
  if (authors) {
    if (/\bet al\.?/i.test(authors)) out.push({ level: 'fix', msg: 'A reference list names the authors (up to 20). Use et al. only in the text.' });
    if (/\sand\s/i.test(authors.replace(/&/g, ''))) out.push({ level: 'fix', msg: 'Use & before the last author, not "and".' });
    const toks = authors.replace(/\.$/, '.').replace(/,?\s*&\s*/g, ', ').split(/,\s+/).map((x) => x.trim()).filter(Boolean);
    if (toks.length > 1 || /^\p{Lu}[\p{Ll}'’-]+\s\p{Lu}\.?$/u.test(authors.replace(/\.$/, ''))) {
      let full = false, nocomma = false, noper = false;
      toks.forEach((tk, i) => {
        if (i % 2 === 1) { if (INIT.test(tk) || INIT.test(tk + '.')) { if (!tk.endsWith('.')) noper = true; } else if (/^\p{Lu}{1,3}\.?$/u.test(tk) || /^(\p{Lu}\s?){1,3}$/u.test(tk)) noper = true; else if (/^\p{Lu}\p{Ll}{2,}/u.test(tk)) full = true; }
        else if (/\s\p{Lu}\.?$/u.test(tk) && /^\p{Lu}\p{Ll}/u.test(tk)) nocomma = true;
      });
      if (full) out.push({ level: 'fix', msg: 'Use initials, not full first names: Smith, J. A.' });
      if (nocomma) out.push({ level: 'fix', msg: 'Put a comma between the surname and the initials: Smith, J. A.' });
      if (noper) out.push({ level: 'fix', msg: 'Each initial needs a full stop: J. A., not J A or JA.' });
    }
  }
  const after = y ? t.slice(y.index + y[0].length).replace(/^\.?\s*/, '') : '';
  if (y) {
    if (!after.replace(URLRE, '').trim()) out.push({ level: 'fix', msg: 'No title after the year.' });
    else {
      const segs = after.split(/\.\s+/).filter(Boolean);
      if (segs.length < 2 && !/https?:\/\//.test(after)) out.push({ level: 'fix', msg: 'No source after the title (publisher, journal or website).' });
      const title = segs[0].split(/:\s/).map((p, i) => (i ? '' : p)).join('');
      const w = title.split(/\s+/).slice(1).filter((x) => /^[\p{Lu}][\p{Ll}]+$/u.test(x) && x.length > 3 && !['The', 'And'].includes(x));
      if (w.length >= 3 && w.length >= (title.split(/\s+/).length - 1) * 0.6) out.push({ level: 'check', msg: 'The title looks like Title Case. APA 7 uses sentence case: only the first word, names and the first word after a colon get capitals.' });
    }
    if (/\d+\s*\(\d+\)\s*,\s*\d/.test(t) === false && /\b\d+[–-]\d+\b/.test(t.replace(URLRE, '')) && !/https?:\/\//.test(t) && !/\b10\.\d{4}/.test(t)) out.push({ level: 'check', msg: 'This looks like a journal article. Add the DOI or link if it has one.' });
  }
  if (/\bRetrieved from\b/i.test(t) && !/Retrieved\s+\p{Lu}\p{Ll}+\s+\d/u.test(t)) out.push({ level: 'check', msg: 'APA 7 no longer needs "Retrieved from" for most sources. Give the link only.' });
  if (!/[.]$/.test(t) && !/https?:\/\/\S+$/i.test(t) && !/\b10\.\d{4,9}\/\S+$/.test(t)) out.push({ level: 'fix', msg: 'The reference does not end with a full stop. (After a link, APA has none.)' });
  if (tail(t) && /\.$/.test(t)) out.push({ level: 'fix', msg: 'No full stop after a DOI or web link at the end.' });
}

function mla(raw: string, out: Issue[]) {
  const t = strip(raw);
  // Author part: up to the first full stop that is not an initial.
  let end = -1; for (let i = 0; i < t.length; i++) if (t[i] === '.' && !/(^|\s)\p{Lu}$/u.test(t.slice(0, i)) && t[i + 1] === ' ') { end = i; break; }
  const authors = end > 0 ? t.slice(0, end) : '';
  if (/^[^"“]*\(\d{4}[a-z]?\)\s*\./.test(t)) out.push({ level: 'fix', msg: 'The year in brackets after the author is APA style. MLA puts the year later, with the publisher or in the container details.' });
  if (authors && /,/.test(authors)) {
    if (/&/.test(authors)) out.push({ level: 'fix', msg: 'Use "and", not "&", between authors.' });
    if (/,\s*\p{Lu}\.(?:\s?\p{Lu}\.)*(?=,|\s|$)/u.test(authors)) out.push({ level: 'check', msg: 'MLA gives the first name in full where you know it: Smith, John, not Smith, J.' });
    const names = authors.split(/,\s+(?:and\s+|&\s*)?/).filter(Boolean);
    // MLA order is "Surname, First, Second Author": surname + first name, then one part per author. If later parts are bare
    // initials, the list is in "Surname, I." pairs (APA-like), so count two parts per author.
    const paired = names.slice(2).some((n) => /^(?:\p{Lu}\.\s?)+(?:\(|$)/u.test(n.trim()));
    const count = paired ? Math.ceil(names.length / 2) : names.length - 1;
    if (count >= 3 && !/et al/i.test(authors)) out.push({ level: 'fix', msg: 'With three or more authors, give the first author then "et al.": Smith, John, et al.' });
  }
  if (!/\b(?:19|20)\d{2}\b/.test(t)) out.push({ level: 'check', msg: 'No year found. MLA gives the date of the source, usually near the end.' });
  if (/\b\d+\(\d+\)/.test(t.replace(URLRE, ''))) out.push({ level: 'fix', msg: 'Volume(issue) like 12(3) is APA style. MLA writes vol. 12, no. 3.' });
  if (/\b\d+[–-]\d+\b/.test(t.replace(URLRE, '').replace(/\b10\.\d{4}\S+/g, '')) && !/\bpp?\./.test(t)) out.push({ level: 'check', msg: 'A page range needs "pp." before it: pp. 12–34.' });
  if (/\bvol\.|\bno\.|\bpp?\./.test(t) && !/["“]/.test(t)) out.push({ level: 'check', msg: 'This looks like an article or chapter. MLA puts its title in double quotation marks.' });
  if (/[^.,?!:;\s]["”]\./.test(t)) out.push({ level: 'fix', msg: 'The full stop or comma goes inside the closing quotation mark: "Title."' });
  if (/\bRetrieved from\b/i.test(t)) out.push({ level: 'fix', msg: 'MLA does not use "Retrieved from". Give the link, and optionally "Accessed 3 Mar. 2024."' });
  if (!/[.]$/.test(t)) out.push({ level: 'fix', msg: 'An MLA entry ends with a full stop.' });
}

/** Check each reference, then the order of the list. */
export function checkList(refs: string[], style: Style): { results: Result[]; italics: boolean } {
  const results = refs.map((r) => { const issues: Issue[] = []; common(r, style, issues); (style === 'apa' ? apa : mla)(r, issues); return { text: r, issues }; });
  refs.forEach((r, i) => {
    if (i && sortKey(r) && sortKey(refs[i - 1]) && sortKey(r).localeCompare(sortKey(refs[i - 1]), 'en', { sensitivity: 'base' }) < 0) results[i].issues.push({ level: 'fix', msg: `Out of alphabetical order: it should come before the one above (${strip(refs[i - 1]).slice(0, 30).trim()}...).` });
  });
  return { results, italics: refs.some((r) => /(\*[^*]+\*|\b_[^_]+_\b)/.test(r)) };
}
