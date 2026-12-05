// Small shared page helper for the money calculators: reads the inputs marked data-k inside the tool, runs the
// calculation on every change, and draws the answer line, big numbers, a working table, notes, Copy and CSV.
export interface Vals { n(k: string): number; s(k: string): string; b(k: string): boolean; blank(k: string): boolean }
export interface View {
  line: string; warn?: string; stats?: [string, string, string?][];
  table?: { title: string; head: string[]; rows: string[][] }; work?: [string, string][]; notes?: string[]; copy?: string; csv?: string[][]; csvName?: string;
}
export const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c] as string);
export const fmt = (cur: string) => (n: number) => (isFinite(n) ? n : 0).toLocaleString(cur === 'CAD' ? 'en-CA' : 'en-US', { style: 'currency', currency: cur, maximumFractionDigits: 2 });
export const pct = (x: number, d = 1) => `${(Math.round(x * 10 ** (d + 2)) / 10 ** d).toFixed(d)}%`;
export function mount(root: HTMLElement, run: (v: Vals) => View) {
  const el = (k: string) => root.querySelector(`[data-k="${k}"]`) as HTMLInputElement | null;
  const v: Vals = {
    n: (k) => { const t = el(k)?.value ?? ''; const x = parseFloat(String(t).replace(/[^0-9.\-]/g, '')); return isFinite(x) ? x : 0; },
    s: (k) => el(k)?.value ?? '',
    b: (k) => !!el(k)?.checked,
    blank: (k) => (el(k)?.value ?? '').trim() === '',
  };
  const out = root.querySelector('.mc-out') as HTMLElement;
  let last: View | null = null;
  const draw = () => {
    let w: View;
    try { w = run(v); } catch (e) { w = { line: 'Something in the numbers does not work together. Check the boxes above.' }; }
    last = w;
    let h = `<p class="mc-line">${esc(w.line)}</p>`;
    if (w.warn) h += `<p class="mc-warn">${esc(w.warn)}</p>`;
    if (w.stats?.length) h += `<div class="mc-stats">${w.stats.map(([a, b, c]) => `<div class="${c || ''}"><span>${esc(a)}</span><b>${esc(b)}</b></div>`).join('')}</div>`;
    if (w.work?.length) h += `<details class="mc-work" open><summary>How it is worked out</summary><dl>${w.work.map(([a, b]) => `<dt>${esc(a)}</dt><dd>${esc(b)}</dd>`).join('')}</dl></details>`;
    if (w.table) h += `<div class="mc-tw"><table><caption>${esc(w.table.title)}</caption><thead><tr>${w.table.head.map((x) => `<th>${esc(x)}</th>`).join('')}</tr></thead><tbody>${w.table.rows.map((r) => `<tr>${r.map((x) => `<td>${esc(x)}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
    if (w.notes?.length) h += `<ul class="mc-notes">${w.notes.map((x) => `<li>${esc(x)}</li>`).join('')}</ul>`;
    h += `<p class="mc-btns"><button type="button" class="btn mc-copy">Copy result</button>${w.csv ? ' <button type="button" class="btn secondary mc-csv">Download CSV</button>' : ''}</p><p class="mc-ok" aria-live="polite"></p>`;
    out.innerHTML = h;
  };
  out.addEventListener('click', async (e) => {
    const t = e.target as HTMLElement;
    if (t.closest('.mc-copy') && last) {
      const text = last.copy || last.line;
      try { await navigator.clipboard.writeText(text); (out.querySelector('.mc-ok') as HTMLElement).textContent = 'Copied.'; } catch { (out.querySelector('.mc-ok') as HTMLElement).textContent = 'Copy is blocked here. Select the text above instead.'; }
    }
    if (t.closest('.mc-csv') && last?.csv) {
      const body = last.csv.map((r) => r.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(',')).join('\n');
      const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([body], { type: 'text/csv' })); a.download = last.csvName || 'result.csv'; a.click(); URL.revokeObjectURL(a.href);
    }
  });
  root.addEventListener('input', draw); root.addEventListener('change', draw);
  draw();
  return draw;
}
