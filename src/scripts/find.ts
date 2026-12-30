// Site-wide tool search. The list of every live tool (/tools.json) and the search suggestions (/search.json)
// are two small files, loaded the first time someone searches or has starred tools, and kept for the rest of
// the visit. The matching itself is in src/lib/search.ts.
import { suggest, jobFor, type Entry, type SearchData } from '../lib/search';
export { rank, search, sure, words, type Entry, type Found } from '../lib/search';

const get = <T,>(url: string, none: T): Promise<T> => fetch(url).then((r) => (r.ok ? r.json() : none));
let hints: SearchData = { s: [], c: [] };
let index: Promise<Entry[]> | null = null;
export function loadIndex(): Promise<Entry[]> {
  index ??= Promise.all([get<Entry[]>('/tools.json', []), get<SearchData>('/search.json', hints).catch(() => hints)]).then(([list, data]) => {
    hints = data;
    const byId = new Map(list.map((e) => [e.id, e]));
    for (const [phrase, id] of data.s) { const e = byId.get(id); if (e) (e.j ??= []).push(phrase); }
    return list;
  }).catch(() => { index = null; return []; });
  return index;
}

/**
 * What to offer while typing: matching categories as links, and longer searches as buttons that fill the box.
 * Call after loadIndex(). Hides `box` when there is nothing to offer.
 */
export function showHints(box: HTMLElement, input: HTMLInputElement, fixed?: string) {
  const { phrases, cats } = suggest(hints, fixed ?? input.value);
  box.hidden = !phrases.length && !cats.length;
  box.replaceChildren(
    ...cats.map((c) => {
      const a = document.createElement('a'), n = document.createElement('small');
      a.className = 'sg-cat'; a.href = c.u; a.textContent = c.n; n.textContent = `See all ${c.t}`; a.append(n);
      return a;
    }),
    ...phrases.map((p) => {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'sg-q'; b.textContent = p;
      b.addEventListener('click', () => { input.value = p; input.dispatchEvent(new Event('input', { bubbles: true })); input.focus(); });
      return b;
    }),
  );
}

/** Down and Up arrows move from a search box through its results and back. */
export function arrowKeys(input: HTMLInputElement, list: HTMLElement) {
  const links = () => [...list.querySelectorAll<HTMLAnchorElement>('a')];
  input.addEventListener('keydown', (e) => { if (e.key === 'ArrowDown' && links()[0]) { e.preventDefault(); links()[0].focus(); } });
  list.addEventListener('keydown', (e) => {
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    const all = links(), i = all.indexOf(document.activeElement as HTMLAnchorElement); if (i < 0) return;
    e.preventDefault();
    (e.key === 'ArrowDown' ? all[Math.min(i + 1, all.length - 1)] : all[i - 1] ?? input).focus();
  });
}

const STAR = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9z"/></svg>';

/** One tool row, the same markup as the server-rendered rows: name, where it sits, #number, star. */
export function row(e: Entry, opts: { star?: boolean; pinned?: boolean; place?: boolean; q?: string } = {}) {
  const li = document.createElement('li');
  li.className = 'ti'; li.dataset.id = e.id; if (e.k) li.dataset.num = e.k;
  const a = document.createElement('a'); a.href = e.u;
  const nm = document.createElement('span'); nm.className = 'nm'; nm.textContent = e.n;
  const sm = document.createElement('span'); sm.className = 'sm'; sm.textContent = opts.place ? e.p : e.s;
  const job = opts.q && jobFor(e, opts.q);
  if (job) { const b = document.createElement('b'); b.textContent = `For ${job}`; sm.prepend(b, ' · '); }
  a.append(nm, sm);
  const num = document.createElement('span'); num.className = 'num'; num.textContent = e.k ? `#${e.k}` : '';
  li.append(a, num);
  if (opts.star) {
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'pin'; b.innerHTML = STAR;
    b.setAttribute('aria-pressed', String(!!opts.pinned));
    b.setAttribute('aria-label', `${opts.pinned ? 'Remove' : 'Add'} ${e.n} ${opts.pinned ? 'from' : 'to'} My tools`);
    b.title = opts.pinned ? 'Remove from My tools' : 'Add to My tools';
    li.append(b);
  }
  return li;
}
