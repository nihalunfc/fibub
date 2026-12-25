// Pure logic for the Exam countdown and revision planner (#T1246). No DOM.
export type Exam = { name: string; date: string; topics: string[] };
export type Session = { date: string; exam: string; topic: string };

const DAY = 86400000;
/** Whole-day number for a yyyy-mm-dd string (UTC, so no daylight-saving drift); NaN if invalid. */
export const dayNum = (s: string) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s); if (!m) return NaN; const t = Date.UTC(+m[1], +m[2] - 1, +m[3]); return new Date(t).getUTCMonth() === +m[2] - 1 ? t / DAY : NaN; };
export const dayStr = (n: number) => new Date(n * DAY).toISOString().slice(0, 10);
/** Days from `from` to `to` (negative if past). */
export const daysBetween = (from: string, to: string) => dayNum(to) - dayNum(from);
/** Weekday 0 = Sunday for a yyyy-mm-dd string. */
export const weekday = (s: string) => new Date(dayNum(s) * DAY).getUTCDay();

/** Split typed topics on new lines and commas. */
export const parseTopics = (s: string) => s.split(/[\n,;]/).map((x) => x.trim()).filter(Boolean);

/**
 * Spread revision over the days from `today` up to the day before each exam.
 * perDay = sessions that fit in one day; restDays = weekdays (0 Sunday) with no revision.
 * Each slot goes to the exam with the most sessions still to place per available day left.
 * An exam with no topics gets `fallback` general sessions.
 */
export function plan(exams: Exam[], today: string, perDay: number, restDays: number[], fallback = 4) {
  const ex = exams.filter((e) => e.name && !isNaN(dayNum(e.date)) && daysBetween(today, e.date) > 0).sort((a, b) => dayNum(a.date) - dayNum(b.date));
  const queue = ex.map((e) => ({ e, left: (e.topics.length ? e.topics : Array.from({ length: fallback }, (_, i) => `Revise ${e.name}, part ${i + 1}`)).slice() }));
  const sessions: Session[] = [];
  if (!ex.length || perDay < 1) return { sessions, unplaced: queue.flatMap((x) => x.left.map((t) => ({ exam: x.e.name, topic: t }))), ex };
  const last = dayNum(ex[ex.length - 1].date);
  const free = (d: number) => !restDays.includes(new Date(d * DAY).getUTCDay());
  for (let d = dayNum(today); d < last; d++) {
    if (!free(d)) continue;
    for (let slot = 0; slot < perDay; slot++) {
      let best = -1, score = -1;
      queue.forEach((x, i) => {
        if (!x.left.length || dayNum(x.e.date) <= d) return;
        let avail = 0; for (let k = d; k < dayNum(x.e.date); k++) if (free(k)) avail++;
        const s = x.left.length / Math.max(1, avail * perDay - slot);
        if (s > score + 1e-9) { score = s; best = i; }
      });
      if (best < 0) break;
      const x = queue[best]; sessions.push({ date: dayStr(d), exam: x.e.name, topic: x.left.shift()! });
    }
  }
  return { sessions, unplaced: queue.flatMap((x) => x.left.map((t) => ({ exam: x.e.name, topic: t }))), ex };
}

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\r?\n/g, '\\n');
const cmp = (s: string) => s.replace(/-/g, '');
/** A calendar file: the exams as all-day events and each revision session as a timed event starting at `startHour`. */
export function toIcs(exams: Exam[], sessions: Session[], startHour: number, hoursEach: number, stamp = '20260101T000000Z') {
  const L = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//fibub.com//Exam countdown//EN', 'CALSCALE:GREGORIAN'];
  exams.filter((e) => e.name && !isNaN(dayNum(e.date))).forEach((e, i) => L.push('BEGIN:VEVENT', `UID:exam-${i}-${cmp(e.date)}@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART;VALUE=DATE:${cmp(e.date)}`, `DTEND;VALUE=DATE:${cmp(dayStr(dayNum(e.date) + 1))}`, `SUMMARY:${esc('Exam: ' + e.name)}`, 'END:VEVENT'));
  const slot: Record<string, number> = {};
  sessions.forEach((s, i) => {
    const n = (slot[s.date] = (slot[s.date] ?? -1) + 1);
    const st = Math.round((startHour + n * hoursEach) * 60), en = st + Math.round(hoursEach * 60);
    const t = (m: number) => `${cmp(s.date)}T${String(Math.floor(m / 60) % 24).padStart(2, '0')}${String(m % 60).padStart(2, '0')}00`;
    L.push('BEGIN:VEVENT', `UID:rev-${i}-${cmp(s.date)}@fibub.com`, `DTSTAMP:${stamp}`, `DTSTART:${t(st)}`, `DTEND:${t(en)}`, `SUMMARY:${esc(s.exam + ': ' + s.topic)}`, 'END:VEVENT');
  });
  L.push('END:VCALENDAR');
  return L.join('\r\n') + '\r\n';
}
