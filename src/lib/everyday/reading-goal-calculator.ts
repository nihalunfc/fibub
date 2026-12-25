// Reading goal pace (fibub's own arithmetic, no outside rates). Dates are plain y/m/d so time zones never matter.
export type In = { goalKind: 'books' | 'pages'; goal: number; pagesPerBook: number; year: number; month: number; day: number; doneBooks: number; donePages: number; pagesPerHour: number };
export type Out = { ok: false; msg: string } | {
  ok: true; targetPages: number; targetBooks: number; daysInYear: number; dayOfYear: number; daysLeft: number;
  perDay: number; minPerDay: number; expected: number; done: number; aheadPages: number; aheadDays: number;
  needPerDay: number; needMinPerDay: number; finished: boolean; perWeek: number; perMonth: number;
};
export const isLeap = (y: number) => (y % 4 === 0 && y % 100 !== 0) || y % 400 === 0;
export const dayOfYear = (y: number, m: number, d: number) => Math.round((Date.UTC(y, m - 1, d) - Date.UTC(y, 0, 1)) / 864e5) + 1;
export function pace(i: In): Out {
  if (!(i.goal > 0)) return { ok: false, msg: 'Type a goal of more than 0.' };
  if (i.goalKind === 'books' && !(i.pagesPerBook > 0)) return { ok: false, msg: 'Type how many pages a book has (more than 0).' };
  if (!(i.pagesPerHour > 0)) return { ok: false, msg: 'Type your reading speed in pages per hour (more than 0).' };
  if (!(i.doneBooks >= 0) || !(i.donePages >= 0)) return { ok: false, msg: 'Books and pages read so far must be 0 or more.' };
  if (!(i.year >= 1900 && i.year <= 2200) || !(i.month >= 1 && i.month <= 12) || !(i.day >= 1 && i.day <= 31)) return { ok: false, msg: 'Pick today\'s date.' };
  const dt = new Date(Date.UTC(i.year, i.month - 1, i.day));
  if (dt.getUTCMonth() !== i.month - 1) return { ok: false, msg: 'That date does not exist.' };
  const ppb = i.pagesPerBook > 0 ? i.pagesPerBook : 0;
  const targetPages = i.goalKind === 'books' ? i.goal * ppb : i.goal;
  if (targetPages > 1e7) return { ok: false, msg: 'That goal is bigger than anyone can read in a year. Check the number.' };
  const daysInYear = isLeap(i.year) ? 366 : 365, doy = dayOfYear(i.year, i.month, i.day), daysLeft = daysInYear - doy + 1;
  const perDay = targetPages / daysInYear;
  const done = i.donePages + i.doneBooks * ppb;
  const expected = perDay * doy;   // by the end of today
  const aheadPages = done - expected;
  const need = Math.max(0, targetPages - done);
  return {
    ok: true, targetPages, targetBooks: ppb ? targetPages / ppb : 0, daysInYear, dayOfYear: doy, daysLeft, perDay,
    minPerDay: (perDay / i.pagesPerHour) * 60, expected, done, aheadPages, aheadDays: aheadPages / perDay,
    needPerDay: need / daysLeft, needMinPerDay: (need / daysLeft / i.pagesPerHour) * 60, finished: done >= targetPages,
    perWeek: perDay * 7, perMonth: targetPages / 12,
  };
}
