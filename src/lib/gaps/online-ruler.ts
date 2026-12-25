// #T1481 Online ruler: pure logic (calibration, ticks, readouts). No DOM.
export const CARD_W_MM = 85.6; // ISO/IEC 7810 ID-1 bank card
export const CARD_H_MM = 53.98;
export const MM_PER_INCH = 25.4;
export const DEFAULT_PX_PER_MM = 96 / MM_PER_INCH; // what CSS assumes, until the visitor calibrates

// CSS pixels per millimetre from the on-screen size of a bank card side.
export function fromCard(sidePx: number, side: 'width' | 'height'): number {
  const mm = side === 'width' ? CARD_W_MM : CARD_H_MM;
  return sidePx > 0 ? sidePx / mm : DEFAULT_PX_PER_MM;
}
// CSS pixels per millimetre from the screen's diagonal (inches) and its size in CSS pixels.
export function fromDiagonal(diagInches: number, wPx: number, hPx: number): number {
  if (!(diagInches > 0 && wPx > 0 && hPx > 0)) return DEFAULT_PX_PER_MM;
  return Math.hypot(wPx, hPx) / diagInches / MM_PER_INCH;
}
export const pixelsPerInch = (pxPerMm: number) => pxPerMm * MM_PER_INCH;
export const mmToPx = (mm: number, pxPerMm: number) => mm * pxPerMm;
export const pxToMm = (px: number, pxPerMm: number) => px / pxPerMm;

export type Tick = { mm: number; kind: 'major' | 'half' | 'minor'; label?: string };
// Ticks along a ruler up to lengthMm. cm: a tick every mm, longer every 5, numbered every 10.
// inch: a tick every 1/16 inch, longer at 1/2 and 1/4 and 1/8, numbered at whole inches.
export function ticks(lengthMm: number, unit: 'cm' | 'in'): Tick[] {
  const out: Tick[] = [];
  if (unit === 'cm') {
    for (let i = 0; i <= Math.floor(lengthMm); i++) {
      if (i % 10 === 0) out.push({ mm: i, kind: 'major', label: String(i / 10) });
      else if (i % 5 === 0) out.push({ mm: i, kind: 'half' });
      else out.push({ mm: i, kind: 'minor' });
    }
  } else {
    const step = MM_PER_INCH / 16;
    for (let i = 0; i * step <= lengthMm; i++) {
      const mm = i * step;
      if (i % 16 === 0) out.push({ mm, kind: 'major', label: String(i / 16) });
      else if (i % 8 === 0) out.push({ mm, kind: 'half' });
      else if (i % 4 === 0) out.push({ mm, kind: 'half' });
      else out.push({ mm, kind: 'minor' });
    }
  }
  return out;
}
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
// Inches as a whole number and a fraction of 1/16, e.g. 38.1 mm -> "1 1/2 in".
export function formatInchFraction(mm: number): string {
  const sixteenths = Math.round((Math.max(0, mm) / MM_PER_INCH) * 16);
  const whole = Math.floor(sixteenths / 16), rem = sixteenths % 16;
  if (rem === 0) return whole + ' in';
  const g = gcd(rem, 16), frac = rem / g + '/' + 16 / g;
  return (whole ? whole + ' ' : '') + frac + ' in';
}
export function readout(mm: number): { mm: string; cm: string; inch: string; frac: string } {
  const m = Math.max(0, mm);
  return { mm: (Math.round(m * 10) / 10).toFixed(1) + ' mm', cm: (Math.round(m) / 10).toFixed(1) + ' cm', inch: (m / MM_PER_INCH).toFixed(2) + ' in', frac: formatInchFraction(m) };
}
