// Pre-filling a formula box from the address: ?eq=<formula>, repeated (?eq=a&eq=b) or ;-separated.
// The text only ever goes into the formula box; the tool's own safe parser reads it. Nothing is evaluated here.
export const EQ_MAX = 500;

const clean = (s: string) => s.replace(/[\u0000-\u001f\u007f]/g, ' ').trim().slice(0, EQ_MAX);

/** Formulas from a query string ("?eq=a&eq=b;c"). At most `limit` come back, each at most 500 characters. */
export function parseEq(search: string, limit = 8): string[] {
  const out: string[] = [];
  let p: URLSearchParams;
  try { p = new URLSearchParams(search); } catch { return out; }
  for (const v of p.getAll('eq')) {
    for (const part of v.split(';')) { const t = clean(part); if (t && out.length < limit) out.push(t); }
  }
  return out;
}

/** A link that opens the page with these formulas filled in. */
export function eqLink(base: string, eqs: string[]): string {
  const u = new URL(base);
  u.search = '';
  u.hash = '';
  const list = eqs.map(clean).filter(Boolean);
  if (!list.length) return u.toString();
  const q = list.map((e) => 'eq=' + encodeURIComponent(e).replace(/%20/g, '+').replace(/%3B/gi, '%3B')).join('&');
  return `${u.toString()}?${q}`;
}

/** Put text in a formula box and let the page know, so it draws as if it was typed. */
export function fillBox(el: HTMLInputElement, text: string) {
  el.value = text;
  el.dispatchEvent(new Event('input', { bubbles: true }));
}
