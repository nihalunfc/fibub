// Biodata maker: the default form, age from date of birth, and saving/loading. Plain TypeScript, no DOM.
export interface Row { key: string; label: string; value: string; custom?: boolean }
export interface Section { id: string; title: string; rows: Row[] }
const r = (key: string, label: string): Row => ({ key, label, value: '' });
/** The starting form. No religion, caste or community rows: people can add their own custom rows if they want them. */
export function defaultSections(): Section[] {
  return [
    { id: 'personal', title: 'Personal details', rows: [r('name', 'Full name'), r('dob', 'Date of birth'), r('age', 'Age'), r('height', 'Height'), r('marital', 'Marital status'), r('birthplace', 'Place of birth'), r('languages', 'Languages known'), r('diet', 'Diet')] },
    { id: 'family', title: 'Family details', rows: [r('father', "Father's name"), r('fatherjob', "Father's occupation"), r('mother', "Mother's name"), r('motherjob', "Mother's occupation"), r('siblings', 'Brothers and sisters')] },
    { id: 'education', title: 'Education', rows: [r('qual', 'Highest qualification'), r('college', 'College or university'), r('year', 'Year of completion')] },
    { id: 'career', title: 'Career', rows: [r('job', 'Occupation'), r('employer', 'Employer'), r('worksat', 'Work location'), r('income', 'Income (optional)')] },
    { id: 'contact', title: 'Contact', rows: [r('phone', 'Phone'), r('email', 'Email'), r('city', 'Town or city')] },
  ];
}
/** Age in whole years on `today` for a date written YYYY-MM-DD, or null when the date is missing or invalid. */
export function ageOn(dob: string, today: Date): number | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dob.trim()); if (!m) return null;
  const y = +m[1], mo = +m[2], d = +m[3], t = new Date(Date.UTC(y, mo - 1, d));
  if (t.getUTCFullYear() !== y || t.getUTCMonth() !== mo - 1 || t.getUTCDate() !== d) return null;
  let age = today.getFullYear() - y;
  if (today.getMonth() + 1 < mo || (today.getMonth() + 1 === mo && today.getDate() < d)) age--;
  return age >= 0 && age < 130 ? age : null;
}
/** Date shown as 14 March 1996 (the month spelled out so nobody mixes up day and month). */
export function longDate(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim()); if (!m || +m[2] < 1 || +m[2] > 12) return iso;
  const names = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  return +m[3] + ' ' + names[+m[2] - 1] + ' ' + m[1];
}
/** What each row shows on the page: the age row fills itself from the date of birth. Empty rows are left out. */
export function shownRows(sections: Section[], today: Date): { id: string; title: string; rows: { label: string; value: string }[] }[] {
  const dob = sections.flatMap((s) => s.rows).find((x) => x.key === 'dob')?.value || '';
  return sections.map((s) => ({
    id: s.id, title: s.title,
    rows: s.rows.map((x) => {
      let v = x.value.trim();
      if (x.key === 'age' && !v) { const a = ageOn(dob, today); v = a === null ? '' : a + ' years'; }
      if (x.key === 'dob' && v) v = longDate(v);
      return { label: x.label.trim(), value: v };
    }).filter((x) => x.value !== '' && x.label !== ''),
  })).filter((s) => s.rows.length > 0);
}
export function serialise(sections: Section[], title: string): string { return JSON.stringify({ v: 1, title, sections }); }
/** Reads saved text back; returns null when it is not a valid saved form. Only the known text fields are kept. */
export function restore(text: string): { title: string; sections: Section[] } | null {
  try {
    const o = JSON.parse(text); if (!o || o.v !== 1 || !Array.isArray(o.sections)) return null;
    const secs: Section[] = o.sections.slice(0, 20).map((s: any, i: number) => ({
      id: String(s.id || 's' + i).slice(0, 40), title: String(s.title || '').slice(0, 80),
      rows: (Array.isArray(s.rows) ? s.rows : []).slice(0, 60).map((x: any) => ({ key: String(x.key || '').slice(0, 40), label: String(x.label || '').slice(0, 80), value: String(x.value || '').slice(0, 400), custom: !!x.custom })),
    }));
    return { title: String(o.title || 'Biodata').slice(0, 80), sections: secs };
  } catch { return null; }
}
