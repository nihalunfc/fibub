// Shared logic for form-and-report tools (components/kit/FormTool.astro): reads the settings (data-k), repeating rows,
// draws the live report from Section[] (the same data the PDF, Word and image downloads use), keeps the form on this
// device only when the visitor ticks the box, and exports CSV. All typed text is put on the page with textContent.
import { fileSafe, paint, save, wireDownloads } from './report';
import type { Section } from './report';

export type RowField = { k: string; label: string; type?: 'text' | 'num' | 'date' | 'time' | 'select' | 'check'; options?: readonly (string | readonly [string, string])[]; wide?: boolean; hint?: string };
export type Row = Record<string, string>;
export type RowSpec = { fields: RowField[]; start: Row[]; blank?: Row };
export type View = { error: string } | { big: string; mean?: string; sections: Section[]; csv?: string; title?: string; subtitle?: string };
export type Api = {
  root: HTMLElement;
  /** Text of a setting. */ val: (k: string) => string;
  /** Number of a setting; blank gives `blank` (0 unless told otherwise), anything unreadable gives NaN. */ num: (k: string, blank?: number) => number;
  on: (k: string) => boolean;
  rows: (name: string) => Row[];
  setRows: (name: string, rows: Row[]) => void;
  run: () => void;
};
export type Spec = { cls: string; file: string; title: string; key?: string; rows?: Record<string, RowSpec>; view: (a: Api) => View };

/** Read a typed number: spaces and thousands commas are fine, "1,5" is read as 1.5. Blank gives `blank`. */
export function readNum(s: string | undefined, blank = NaN): number {
  let t = (s ?? '').trim().replace(/[\s$£€₹%]/g, '');
  if (!t) return blank;
  if (/^-?\d{1,3}(,\d{2,3})*,\d{3}(\.\d+)?$/.test(t)) t = t.replace(/,/g, '');
  else if (/^-?\d+,\d{1,2}$/.test(t)) t = t.replace(',', '.');
  return /^-?(\d+\.?\d*|\.\d+)$/.test(t) ? Number(t) : NaN;
}
/** CSV text. Cells that a spreadsheet could run as a formula get a leading apostrophe. */
export function toCsv(rows: (string | number)[][]): string {
  return rows.map((r) => r.map((c) => {
    let s = String(c);
    if (typeof c === 'string' && /^[=+\-@\t\r]/.test(s) && !/^-?[\d.,]+$/.test(s)) s = "'" + s;
    return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  }).join(',')).join('\r\n');
}
export const money = (v: number, cur = '') => (v < 0 ? '-' : '') + cur + Math.abs(v).toFixed(2).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
export const localToday = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };

const el = <K extends keyof HTMLElementTagNameMap>(tag: K, text = '', cls = '') => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };

export function renderSections(box: HTMLElement, sections: Section[]) {
  box.replaceChildren();
  for (const s of sections) {
    box.append(el('h4', s.title));
    for (const t of s.text ?? []) box.append(el('p', t));
    if (s.facts?.length) {
      const g = el('div', '', 'ft-facts');
      for (const [k, v] of s.facts) { const d = el('div'); d.append(el('span', k), el('b', v)); g.append(d); }
      box.append(g);
    }
    if (s.figure) { const c = el('canvas'); c.setAttribute('role', 'img'); box.append(c); paint(c, s.figure); }
    if (s.table) {
      const w = el('div', '', 'ft-tw'), t = el('table'), h = el('tr'), al = s.table.align ?? [];
      s.table.head.forEach((x, i) => { const c = el('th', x, al[i] === 'r' ? 'r' : ''); c.scope = 'col'; h.append(c); });
      const th = el('thead'), tb = el('tbody'); th.append(h);
      for (const r of s.table.rows) {
        const tr = el('tr');
        r.forEach((x, i) => {
          const c = el('td', x === '[ ]' ? '' : x, al[i] === 'r' ? 'r' : '');
          if (x === '[ ]') { const b = el('input'); b.type = 'checkbox'; b.className = 'ft-tick'; b.setAttribute('aria-label', 'Done: ' + (r[i + 1] ?? '')); c.append(b); }
          tr.append(c);
        });
        tb.append(tr);
      }
      t.append(th, tb); w.append(t); box.append(w);
    }
    if (s.note) box.append(el('p', s.note, 'ft-note'));
  }
}

export function formTool(spec: Spec): Api {
  const root = document.querySelector<HTMLElement>('.' + spec.cls)!;
  const q = <T extends HTMLElement>(s: string) => root.querySelector<T>(s);
  type F = HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement;
  const ctl = (k: string) => q<F>(`[data-k="${k}"]`)!;
  const defs = new Map<string, string>();
  const isChk = (f: F): f is HTMLInputElement => f instanceof HTMLInputElement && f.type === 'checkbox';
  const get = (f: F) => (isChk(f) ? (f.checked ? '1' : '') : f.value);
  const set = (f: F, v: string) => { if (isChk(f)) f.checked = v === '1'; else f.value = v; };
  const settings = () => [...root.querySelectorAll<F>('[data-k]')];
  settings().forEach((f) => defs.set(f.dataset.k!, get(f)));

  const boxOf = (n: string) => q(`[data-rows="${n}"]`)!;
  const addRow = (n: string, r: Row) => {
    const d = el('div', '', 'ft-row');
    for (const f of spec.rows![n].fields) {
      const l = el('label', f.type === 'check' ? '' : f.label, f.type === 'check' ? 'chk' : f.wide ? 'wide' : '');
      let c: F;
      if (f.type === 'select') {
        c = el('select');
        for (const o of f.options ?? []) { const [v, t] = typeof o === 'string' ? [o, o] : o; const op = el('option', t); op.value = v; c.append(op); }
      } else {
        const i = el('input');
        if (f.type === 'num') i.inputMode = 'decimal'; else if (f.type && f.type !== 'text') i.type = f.type === 'check' ? 'checkbox' : f.type;
        if (f.type === undefined || f.type === 'text') i.maxLength = 300;
        if (f.hint) i.placeholder = f.hint;
        c = i;
      }
      c.dataset.r = f.k;
      const v = r[f.k] ?? '';
      if (f.type !== 'select' || v) set(c, v);
      l.append(c); if (f.type === 'check') l.append(el('span', f.label));
      d.append(l);
    }
    const rm = el('button', 'Remove', 'btn secondary'); rm.type = 'button';
    rm.addEventListener('click', () => { d.remove(); run(); });
    d.append(rm); boxOf(n).append(d);
  };
  const readRows = (n: string) => [...boxOf(n).children].map((d) => Object.fromEntries([...d.querySelectorAll<F>('[data-r]')].map((f) => [f.dataset.r!, get(f).trim()])));
  const setRows = (n: string, rows: Row[]) => { boxOf(n).replaceChildren(); rows.forEach((r) => addRow(n, r)); };

  const keep = q<HTMLInputElement>('.ft-keep');
  const store = () => {
    if (!spec.key || !keep) return;
    try {
      if (keep.checked) localStorage.setItem(spec.key, JSON.stringify({ v: Object.fromEntries(settings().map((f) => [f.dataset.k!, get(f)])), rows: Object.fromEntries(Object.keys(spec.rows ?? {}).map((n) => [n, readRows(n)])) }));
      else localStorage.removeItem(spec.key);
    } catch { /* storage blocked or full: nothing kept */ }
  };
  let last: Exclude<View, { error: string }> | null = null;
  const run = () => {
    const v = spec.view(api);
    const big = q('.ft-big')!, mean = q('.ft-mean')!, rep = q('.ft-report')!, btns = q('.ft-btns')!;
    if ('error' in v) { last = null; big.textContent = v.error; mean.textContent = ''; rep.replaceChildren(); }
    else {
      last = v; big.textContent = v.big; mean.textContent = v.mean ?? '';
      const ticks = new Set([...rep.querySelectorAll<HTMLInputElement>('.ft-tick:checked')].map((b) => b.getAttribute('aria-label')));
      renderSections(rep, v.sections);
      rep.querySelectorAll<HTMLInputElement>('.ft-tick').forEach((b) => { b.checked = ticks.has(b.getAttribute('aria-label')); });
    }
    btns.querySelectorAll('button').forEach((b) => { if (!b.classList.contains('ft-blank')) b.disabled = !last; });
    store();
  };
  const api: Api = {
    root, val: (k) => get(ctl(k)).trim(), num: (k, blank = 0) => readNum(get(ctl(k)), blank), on: (k) => get(ctl(k)) === '1',
    rows: readRows, setRows, run,
  };

  for (const n of Object.keys(spec.rows ?? {})) {
    setRows(n, spec.rows![n].start);
    q(`[data-add="${n}"]`)?.addEventListener('click', () => { addRow(n, spec.rows![n].blank ?? {}); run(); boxOf(n).lastElementChild?.querySelector<HTMLElement>('input,select')?.focus(); });
  }
  if (spec.key && keep) {
    try {
      const k = JSON.parse(localStorage.getItem(spec.key) || 'null');
      if (k?.v) {
        keep.checked = true;
        for (const f of settings()) if (typeof k.v[f.dataset.k!] === 'string') set(f, k.v[f.dataset.k!]);
        for (const n of Object.keys(spec.rows ?? {})) if (Array.isArray(k.rows?.[n])) setRows(n, k.rows[n]);
      }
    } catch { /* unreadable: start fresh */ }
    q('.ft-clear')!.addEventListener('click', () => {
      try { localStorage.removeItem(spec.key!); } catch { /* ignore */ }
      keep.checked = false;
      settings().forEach((f) => set(f, defs.get(f.dataset.k!) ?? ''));
      for (const n of Object.keys(spec.rows ?? {})) setRows(n, spec.rows![n].start);
      run();
    });
  }
  q('.ft-blank')?.addEventListener('click', () => {
    for (const n of Object.keys(spec.rows ?? {})) setRows(n, [spec.rows![n].blank ?? {}]);
    root.querySelectorAll<F>('[data-ex]').forEach((f) => set(f, ''));
    run();
  });
  wireDownloads(root, () => ({ title: last?.title ?? spec.title, subtitle: last?.subtitle, sections: last ? [{ title: last.big, text: last.mean ? [last.mean] : [] }, ...last.sections] : [], file: fileSafe(spec.file) }));
  q('.ft-csv')?.addEventListener('click', () => { if (last?.csv) save(new Blob(['\ufeff' + last.csv], { type: 'text/csv' }), `${spec.file}.csv`, 'text/csv'); });
  const cp = q<HTMLButtonElement>('.ft-copy');
  cp?.addEventListener('click', async () => {
    if (!last) return;
    const lines = [last.big, last.mean ?? '', ...last.sections.flatMap((s) => ['', s.title, ...(s.text ?? []), ...(s.facts ?? []).map(([k, v]) => `${k}: ${v}`), ...(s.table ? s.table.rows.map((r) => r.join(' | ')) : []), s.note ?? ''])];
    let ok = true;
    try { await navigator.clipboard.writeText(lines.join('\n').replace(/\n{3,}/g, '\n\n').trim()); } catch { ok = false; }
    cp.textContent = ok ? 'Copied' : 'Copy not allowed here'; setTimeout(() => { cp.textContent = 'Copy result'; }, 1500);
  });
  root.addEventListener('input', (e) => { if (!(e.target as HTMLElement).closest('.ft-report')) run(); });
  root.addEventListener('change', (e) => { if (!(e.target as HTMLElement).closest('.ft-report')) run(); });
  run();
  return api;
}
