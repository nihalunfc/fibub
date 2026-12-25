// Blood pressure categories from the 2025 AHA/ACC guideline, plus a UK comparison. Pure maths, no DOM.
// Not medical advice. Cut-offs: 2025 AHA/ACC High Blood Pressure Guideline (professional.heart.org, checked 2026-12-05).
export interface Reading { sys: number; dia: number }
export type Cat = 'low' | 'normal' | 'elevated' | 'stage1' | 'stage2' | 'urgent';
export const CAT_NAME: Record<Cat, string> = { low: 'Low (under 90/60)', normal: 'Normal', elevated: 'Elevated', stage1: 'Stage 1 high blood pressure', stage2: 'Stage 2 high blood pressure', urgent: 'Very high (180/120 or more)' };
export const CAT_RANGE: [Cat, string][] = [['normal', 'under 120 and under 80'], ['elevated', '120 to 129 and under 80'], ['stage1', '130 to 139 or 80 to 89'], ['stage2', '140 or more or 90 or more']];
/** Category for one reading (or an average). Either number can raise the category. */
export function category(sys: number, dia: number): Cat {
  if (sys >= 180 || dia >= 120) return 'urgent';
  if (sys >= 140 || dia >= 90) return 'stage2';
  if (sys >= 130 || dia >= 80) return 'stage1';
  if (sys >= 120) return 'elevated';
  if (sys < 90 || dia < 60) return 'low';
  return 'normal';
}
/** Parse lines such as "120/80", "135 85", "118/76 pulse 64". Returns readings and the lines that could not be read. */
export function parseReadings(text: string): { readings: Reading[]; bad: string[] } {
  const readings: Reading[] = [], bad: string[] = [];
  for (const raw of String(text).split(/\r?\n|;/)) {
    const line = raw.trim(); if (!line) continue;
    const m = /^(\d{2,3})\s*(?:\/|\\|-|\s|over)\s*(\d{2,3})(?:\D.*)?$/i.exec(line);
    if (!m) { bad.push(line); continue; }
    const sys = +m[1], dia = +m[2];
    if (sys < 50 || sys > 300 || dia < 30 || dia > 200 || dia >= sys) { bad.push(line); continue; }
    readings.push({ sys, dia });
  }
  return { readings, bad };
}
export function summarise(rs: Reading[]) {
  if (!rs.length) return null;
  const avg = (f: (r: Reading) => number) => rs.reduce((s, r) => s + f(r), 0) / rs.length;
  const sys = Math.round(avg((r) => r.sys)), dia = Math.round(avg((r) => r.dia));
  const cats = rs.map((r) => category(r.sys, r.dia));
  return {
    count: rs.length, sys, dia, cat: category(sys, dia), cats,
    maxSys: Math.max(...rs.map((r) => r.sys)), minSys: Math.min(...rs.map((r) => r.sys)),
    maxDia: Math.max(...rs.map((r) => r.dia)), minDia: Math.min(...rs.map((r) => r.dia)),
    pulsePressure: sys - dia,
    homeHigh: sys >= 135 || dia >= 85, // UK/NICE home-reading level for suspected high blood pressure
    clinicHigh: sys >= 140 || dia >= 90,
    anyUrgent: cats.includes('urgent'),
  };
}
