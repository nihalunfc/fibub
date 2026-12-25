// #T2143 US required minimum distribution (RMD) from the IRS Uniform Lifetime Table. Plain maths, no DOM.
// Confirmed on irs.gov/publications/p590b (checked 2026-12-08): age 73 uses 26.5 and age 75 uses 24.6 in Table III; first RMD may wait
// until April 1 of the following year. The rest of the table below is the IRS Table III (2022 onwards) as recorded from memory and was
// NOT re-read on that page (the fetched text stopped before Appendix B): check the official source.
export const ULT: Record<number, number> = {
  72: 27.4, 73: 26.5, 74: 25.5, 75: 24.6, 76: 23.7, 77: 22.9, 78: 22.0, 79: 21.1, 80: 20.2, 81: 19.4, 82: 18.5, 83: 17.7, 84: 16.8, 85: 16.0,
  86: 15.2, 87: 14.4, 88: 13.7, 89: 12.9, 90: 12.2, 91: 11.5, 92: 10.8, 93: 10.1, 94: 9.5, 95: 8.9, 96: 8.4, 97: 7.8, 98: 7.3, 99: 6.8,
  100: 6.4, 101: 6.0, 102: 5.6, 103: 5.2, 104: 4.9, 105: 4.6, 106: 4.3, 107: 4.1, 108: 3.9, 109: 3.7, 110: 3.5, 111: 3.4, 112: 3.3, 113: 3.1,
  114: 3.0, 115: 2.9, 116: 2.8, 117: 2.7, 118: 2.5, 119: 2.3, 120: 2.0,
};
/** Distribution period for an age (ages under 72 use the 72 row only as a guide; 120 and over use 2.0). */
export const factor = (age: number) => ULT[Math.min(120, Math.max(72, Math.floor(age)))];
/** SECURE 2.0: born 1951 to 1959 starts at 73; born 1960 or later starts at 75; born before 1951 is already past the start age. */
export const startAge = (birthYear: number) => (birthYear >= 1960 ? 75 : birthYear >= 1951 ? 73 : birthYear >= 1950 ? 72 : 70.5);
export const startYear = (birthYear: number) => (birthYear >= 1951 ? birthYear + startAge(birthYear) : birthYear + 72);
export interface RmdIn { birthYear: number; year: number; balance: number; ret: number; until: number }
export function rmd(a: RmdIn) {
  const age = a.year - a.birthYear, sa = startAge(a.birthYear), sy = startYear(a.birthYear);
  const bal = a.balance > 0 && isFinite(a.balance) ? a.balance : 0;
  const due = a.year >= sy;
  const f = due ? factor(age) : 0;
  const amount = due ? bal / f : 0;
  // Projection: each year take the RMD from the prior 31 Dec balance, then grow what is left; return is a guess.
  const rows: { year: number; age: number; factor: number; start: number; rmd: number; end: number }[] = [];
  let b = bal;
  for (let y = a.year; y - a.birthYear <= a.until && rows.length < 60; y++) {
    const ag = y - a.birthYear, d = y >= sy, ff = d ? factor(ag) : 0, r = d ? b / ff : 0;
    const end = (b - r) * (1 + a.ret / 100);
    rows.push({ year: y, age: ag, factor: ff, start: b, rmd: r, end }); b = end;
  }
  return { age, startAge: sa, startYear: sy, due, factor: f, amount, firstDeadline: `April 1, ${sy + 1}`, yearEnd: `December 31, ${a.year}`, rows };
}
