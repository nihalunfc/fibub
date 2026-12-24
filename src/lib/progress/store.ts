// Where course progress lives in this browser: sessionStorage (this tab) until the learner chooses to keep it,
// then localStorage. Practice questions (`fibub-qbank-*`, src/scripts/qbank.ts) and home-skills step ticks
// (`fibub-skill-*`, src/lib/learn/skill.ts) also go into the progress file. Nothing is sent anywhere.
import { cleanProgress, hasWork, mergeProgress, type Courses, type Progress } from './code';

const COURSE = /^fibub-course-([a-z0-9-]+)-v1$/, QBANK = /^fibub-qbank-([a-z0-9-]+)-v1$/, SKILL = /^fibub-skill-([a-z0-9-]+)-v1$/;
export const courseKey = (id: string) => `fibub-course-${id}-v1`;
const stores = () => { const out: Storage[] = []; for (const f of [() => sessionStorage, () => localStorage]) try { out.push(f()); } catch { /* blocked */ } return out; };
const json = (s: string | null) => { try { return JSON.parse(s ?? 'null'); } catch { return null; } };

type Marks = Record<string, 0 | 1>;
export type Extras = { qbank: Record<string, Marks>; skills: Record<string, boolean[]> };
export type ProgressFile = { v: 1; kind: 'fibub-progress'; saved: string; courses: Courses } & Extras;

/** Every course with progress in this browser. A kept copy (localStorage) wins, as on the course pages. */
export function readCourses(): Courses {
  const out: Courses = {};
  for (const s of stores()) for (const k of Object.keys(s)) {
    const id = k.match(COURSE)?.[1], p = id ? cleanProgress(json(s.getItem(k))) : null;
    if (id && p && p.course === id) out[id] = p;
  }
  return out;
}
const marks = (x: unknown): Marks => Object.fromEntries(Object.entries((x ?? {}) as object).filter(([k, v]) => /^[\w./:-]{1,120}$/.test(k) && k !== '__proto__' && (v === 0 || v === 1))) as Marks;
export function readExtras(): Extras {
  const out: Extras = { qbank: {}, skills: {} };
  for (const s of stores()) for (const k of Object.keys(s)) {
    const q = k.match(QBANK)?.[1], sk = k.match(SKILL)?.[1], v = q || sk ? json(s.getItem(k)) : null;
    if (q && v?.v === 1) { const m = marks(v.done); if (Object.keys(m).length) out.qbank[q] = m; }
    if (sk && Array.isArray(v)) out.skills[sk] = v.map(Boolean);
  }
  return out;
}
export const countMarks = (x: Extras) => Object.values(x.qbank).reduce((s, m) => s + Object.keys(m).length, 0);
export const hasAnyProgress = () => Object.values(readCourses()).some(hasWork);
export const isKept = (id: string) => { try { return !!localStorage.getItem(courseKey(id)); } catch { return false; } };

export function makeFile(today: string): ProgressFile {
  return { v: 1, kind: 'fibub-progress', saved: today, courses: readCourses(), ...readExtras() };
}
/** Read a progress file: the whole-site one, or the older one-course file. */
export function parseFile(text: string): { courses: Courses; extras: Extras; saved: string } | null {
  const x = json(text); if (!x || typeof x !== 'object') return null;
  const one = cleanProgress(x);
  if (one) return { courses: { [one.course]: one }, extras: { qbank: {}, skills: {} }, saved: '' };
  if (x.kind !== 'fibub-progress' || x.v !== 1) return null;
  const courses: Courses = {}, extras: Extras = { qbank: {}, skills: {} }, id = /^[a-z0-9-]{1,80}$/;
  for (const v of Object.values(x.courses ?? {})) { const p = cleanProgress(v); if (p) courses[p.course] = p; }
  for (const [k, v] of Object.entries(x.qbank ?? {})) if (id.test(k)) extras.qbank[k] = marks(v);
  for (const [k, v] of Object.entries(x.skills ?? {})) if (id.test(k) && Array.isArray(v)) extras.skills[k] = v.slice(0, 200).map(Boolean);
  return { courses, extras, saved: /^\d{4}-\d\d-\d\d$/.test(String(x.saved)) ? x.saved : '' };
}

/** Write to the kept copy if there is one or the learner asked to keep it, else to this tab. */
function put(key: string, value: unknown, keep: boolean) {
  const s = JSON.stringify(value);
  if (keep || localStorage.getItem(key) !== null) { localStorage.setItem(key, s); sessionStorage.removeItem(key); }
  else sessionStorage.setItem(key, s);
}
/** Add progress to what this browser has. Never removes anything. Returns false if the browser blocks storage. */
export function restore(courses: Courses, extras: Extras | null, keep: boolean): boolean {
  try {
    const now = readCourses(), mine = readExtras();
    for (const [id, p] of Object.entries(courses)) put(courseKey(id), now[id] ? mergeProgress(now[id], p) : p, keep);
    for (const [id, m] of Object.entries(extras?.qbank ?? {})) {
      const done = { ...m }; for (const [k, v] of Object.entries(mine.qbank[id] ?? {})) if (v === 1 || !(k in done)) done[k] = v;
      put(`fibub-qbank-${id}-v1`, { v: 1, done }, keep);
    }
    // Step ticks have no "this tab only" copy, so they come back only when keeping.
    if (keep) for (const [id, t] of Object.entries(extras?.skills ?? {})) { const old = mine.skills[id] ?? []; put(`fibub-skill-${id}-v1`, Array.from({ length: Math.max(t.length, old.length) }, (_, i) => !!(t[i] || old[i])), true); }
    return true;
  } catch { return false; }
}
/** Move everything this tab holds into the kept copy. */
export function keepAll(): boolean {
  const ok = restore(readCourses(), readExtras(), true); if (ok) void askToPersist(); return ok;
}
/** Ask the browser not to clear fibub's storage when space runs low. True if it agrees. */
export async function askToPersist(): Promise<boolean> {
  try { return (await navigator.storage?.persisted?.()) || (await navigator.storage?.persist?.()) || false; } catch { return false; }
}

const ASKED = 'fibub-course-asked'; // this tab only: the learner has answered "Studied here before?"
export const wasAsked = () => { try { return sessionStorage.getItem(ASKED) === '1'; } catch { return true; } };
export const setAsked = () => { try { sessionStorage.setItem(ASKED, '1'); } catch { /* */ } };
export const isApp = () => matchMedia('(display-mode: standalone)').matches || (navigator as { standalone?: boolean }).standalone === true;
export const todayStr = () => new Date().toISOString().slice(0, 10);
