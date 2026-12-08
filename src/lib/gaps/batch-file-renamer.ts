// Rule engine for the batch file renamer. Rules apply in order to the name without its extension.
export type Rule =
  | { type: 'replace'; find: string; with: string; regex?: boolean; all?: boolean; ignoreCase?: boolean }
  | { type: 'prefix'; text: string }
  | { type: 'suffix'; text: string }
  | { type: 'number'; start: number; step: number; pad: number; where: 'start' | 'end'; sep: string }
  | { type: 'case'; mode: 'lower' | 'upper' | 'title' | 'sentence' }
  | { type: 'date'; where: 'start' | 'end'; format: string; sep: string };
export interface Item { name: string; date?: Date | null }

const p2 = (n: number, w = 2) => String(n).padStart(w, '0');
export function formatDate(d: Date, fmt: string): string {
  const map: Record<string, string> = { YYYY: String(d.getFullYear()), YY: p2(d.getFullYear() % 100), MM: p2(d.getMonth() + 1), DD: p2(d.getDate()), HH: p2(d.getHours()), mm: p2(d.getMinutes()), ss: p2(d.getSeconds()) };
  return fmt.replace(/YYYY|YY|MM|DD|HH|mm|ss/g, (m) => map[m]);
}
export function splitExt(name: string): { base: string; ext: string } {
  const i = name.lastIndexOf('.');
  if (i <= 0 || i === name.length - 1) return { base: name, ext: '' };
  return { base: name.slice(0, i), ext: name.slice(i) };
}
export function changeCase(s: string, mode: string): string {
  if (mode === 'lower') return s.toLowerCase();
  if (mode === 'upper') return s.toUpperCase();
  if (mode === 'title') return s.toLowerCase().replace(/(^|[\s_\-.])([a-zà-ɏ])/g, (_m, a, b) => a + b.toUpperCase());
  if (mode === 'sentence') { const l = s.toLowerCase(); return l.charAt(0).toUpperCase() + l.slice(1); }
  return s;
}
/** Characters that are not allowed in file names on Windows (also bad on other systems). */
export function cleanName(s: string): string { return s.replace(/[\\/:*?"<>|\u0000-\u001f]/g, '_'); }

export function applyRules(items: Item[], rules: Rule[], keepExt = true): { out: string; error?: string }[] {
  const res: { out: string; error?: string }[] = []; let error: string | undefined;
  const bases = items.map((it) => (keepExt ? splitExt(it.name) : { base: it.name, ext: '' }));
  const cur = bases.map((b) => b.base);
  rules.forEach((r) => {
    if (r.type === 'replace') {
      if (!r.find) return;
      let re: RegExp | null = null;
      try { re = r.regex ? new RegExp(r.find, (r.all === false ? '' : 'g') + (r.ignoreCase ? 'i' : '')) : null; } catch (e) { error = 'The pattern is not valid.'; return; }
      for (let i = 0; i < cur.length; i++) {
        if (re) cur[i] = cur[i].replace(re, r.with);
        else if (r.ignoreCase) { const rx = new RegExp(r.find.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), r.all === false ? 'i' : 'gi'); cur[i] = cur[i].replace(rx, () => r.with); }
        else cur[i] = r.all === false ? cur[i].replace(r.find, () => r.with) : cur[i].split(r.find).join(r.with);
      }
    } else if (r.type === 'prefix') { for (let i = 0; i < cur.length; i++) cur[i] = r.text + cur[i]; }
    else if (r.type === 'suffix') { for (let i = 0; i < cur.length; i++) cur[i] = cur[i] + r.text; }
    else if (r.type === 'number') {
      for (let i = 0; i < cur.length; i++) {
        const n = p2(r.start + i * r.step, Math.max(1, r.pad));
        cur[i] = r.where === 'start' ? n + r.sep + cur[i] : cur[i] + r.sep + n;
      }
    } else if (r.type === 'case') { for (let i = 0; i < cur.length; i++) cur[i] = changeCase(cur[i], r.mode); }
    else if (r.type === 'date') {
      for (let i = 0; i < cur.length; i++) {
        const d = items[i].date; if (!d) continue;
        const s = formatDate(d, r.format);
        cur[i] = r.where === 'start' ? s + r.sep + cur[i] : cur[i] + r.sep + s;
      }
    }
  });
  for (let i = 0; i < cur.length; i++) {
    let b = cleanName(cur[i]).trim(); if (!b) b = 'file';
    res.push({ out: b + bases[i].ext, error });
  }
  return res;
}
/** Index list of names that clash (same name, ignoring case) in the new list. */
export function findClashes(names: string[]): Set<number> {
  const m = new Map<string, number[]>(); names.forEach((n, i) => { const k = n.toLowerCase(); m.set(k, [...(m.get(k) || []), i]); });
  const s = new Set<number>(); m.forEach((v) => { if (v.length > 1) v.forEach((i) => s.add(i)); });
  return s;
}
