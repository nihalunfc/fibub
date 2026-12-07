// Small page helpers shared by the GLM, ANCOVA and mixed-model calculators: number formatting, table and fact
// rendering, a copy button and checkbox lists of columns. No statistics here.
import { fmtExp } from './num.ts';

export const g = (v: number, n = 5) => (!Number.isFinite(v) ? (Number.isNaN(v) ? '–' : v > 0 ? '∞' : '−∞') : v === 0 ? '0' : Math.abs(v) >= 1e6 || Math.abs(v) < 1e-4 ? fmtExp(v, n) : String(Number(v.toPrecision(n))).replace('-', '−'));
export const fp = (p: number) => (!Number.isFinite(p) ? '–' : p < 1e-4 ? (p < 1e-300 ? '< 1e-300' : '< 0.0001') : String(Number(p.toPrecision(3))));
export const stars = (p: number) => (p < 0.001 ? '***' : p < 0.01 ? '**' : p < 0.05 ? '*' : '');

export function fillTable(el: HTMLElement, head: string[], rows: string[][], boldFirst: boolean[] = []) {
  el.innerHTML = '<thead><tr></tr></thead><tbody></tbody>';
  el.querySelector('thead tr')!.replaceChildren(...head.map((t, i) => { const th = document.createElement('th'); th.textContent = t; if (i) th.className = 'r'; return th; }));
  el.querySelector('tbody')!.replaceChildren(...rows.map((r, k) => { const tr = document.createElement('tr'); r.forEach((c, i) => { const td = document.createElement('td'); td.textContent = c; if (i) td.className = 'r'; if (boldFirst[k] && i === 0) td.style.fontWeight = '700'; tr.append(td); }); return tr; }));
}
export function setFacts(el: HTMLElement, rows: [string, string][]) {
  el.replaceChildren(...rows.map(([k, v]) => { const x = document.createElement('div'), dt = document.createElement('dt'), dd = document.createElement('dd'); dt.textContent = k; dd.textContent = v; x.append(dt, dd); return x; }));
}
export function checkList(el: HTMLElement, names: string[], checked: string[], disabled: string[] = []) {
  el.replaceChildren(...names.map((c) => { const l = document.createElement('label'), i = document.createElement('input'); i.type = 'checkbox'; i.value = c; i.checked = checked.includes(c); i.disabled = disabled.includes(c); l.append(i, ` ${c}`); return l; }));
}
export const checked = (el: HTMLElement) => [...el.querySelectorAll<HTMLInputElement>('input:checked')].map((i) => i.value);
export function wireCopy(btn: HTMLButtonElement, text: () => string) {
  const label = btn.textContent;
  btn.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(text()); btn.textContent = 'Copied'; }
    catch { const ta = document.createElement('textarea'); ta.value = text(); document.body.append(ta); ta.select(); try { document.execCommand('copy'); btn.textContent = 'Copied'; } catch { btn.textContent = 'Press Ctrl+C'; } ta.remove(); }
    setTimeout(() => { btn.textContent = label; }, 1500);
  });
}
