// Small page helpers shared by reshape-data, join-tables and missing-data: preview table, downloads, copy.
import { toCsv, tableToXlsx } from '../convert/table';
import { save } from '../report';
export type Table = string[][];

export function preview(el: HTMLElement, t: Table, maxRows = 12) {
  el.replaceChildren();
  const tbl = document.createElement('table');
  const mk = (cells: string[], tag: 'th' | 'td') => { const tr = document.createElement('tr'); for (const c of cells) { const d = document.createElement(tag); d.textContent = c; tr.append(d); } return tr; };
  const thead = document.createElement('thead'); if (t[0]) thead.append(mk(t[0], 'th'));
  const tb = document.createElement('tbody'); t.slice(1, 1 + maxRows).forEach((r) => tb.append(mk(r, 'td')));
  tbl.append(thead, tb); el.append(tbl);
  if (t.length - 1 > maxRows) { const p = document.createElement('p'); p.className = 'ax-help'; p.textContent = `Showing the first ${maxRows} of ${(t.length - 1).toLocaleString('en')} rows. The downloads have all of them.`; el.append(p); }
}

export function wireOutput(root: HTMLElement, get: () => Table | null, base: string) {
  const q = (c: string) => root.querySelector(c) as HTMLElement;
  const note = q('.dh-done');
  q('.dh-csv').addEventListener('click', () => { const t = get(); if (t) save(new Blob(['﻿' + toCsv(t)], { type: 'text/csv' }), `${base}.csv`, 'text/csv'); });
  q('.dh-xlsx').addEventListener('click', () => { const t = get(); if (t) save(tableToXlsx(t, 'Sheet1'), `${base}.xlsx`, 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'); });
  q('.dh-copy').addEventListener('click', async () => {
    const t = get(); if (!t) return;
    const text = t.map((r) => r.join('\t')).join('\n');
    try { await navigator.clipboard.writeText(text); note.textContent = 'Copied. Paste it into a spreadsheet.'; } catch { note.textContent = 'Your browser blocked copying: use a download instead.'; }
  });
}

export const debounce = (f: () => void, ms = 200) => { let t = 0; return () => { clearTimeout(t); t = window.setTimeout(f, ms); }; };
