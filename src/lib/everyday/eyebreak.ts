// Eye break timer helpers (20-20-20 rule). No DOM.
export const mmss = (sec: number) => { const s = Math.max(0, Math.ceil(sec)); return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`; };

/** "09:30" to minutes after midnight, or NaN. */
export function toMin(s: string): number {
  const m = /^(\d{1,2}):(\d{2})$/.exec(s.trim());
  if (!m) return NaN;
  const h = +m[1], mi = +m[2];
  return h > 23 || mi > 59 ? NaN : h * 60 + mi;
}

/** Is a minute of the day inside the work hours? Handles hours that pass midnight (22:00 to 02:00). Equal start and end means all day. */
export function inHours(now: number, start: number, end: number): boolean {
  if (start === end) return true;
  return start < end ? now >= start && now < end : now >= start || now < end;
}

/** How many reminders fit in a work period of this many minutes. */
export const breaksIn = (workMinutes: number, everyMin: number) => Math.floor(workMinutes / everyMin);

export const feet = (m: number) => m * 3.28084;
