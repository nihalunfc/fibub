// Slope of a line through two points. Plain TypeScript, no DOM.

/** Round to `d` decimals and drop trailing zeros ("2.5", "-3", "0.3333"). */
export function fmt(v: number, d = 4): string {
  if (!Number.isFinite(v)) return '–';
  const r = +v.toFixed(d);
  return String(Object.is(r, -0) ? 0 : r);
}

function gcd(a: number, b: number): number { a = Math.abs(a); b = Math.abs(b); while (b) [a, b] = [b, a % b]; return a; }

/** rise/run as a reduced fraction when both are whole numbers (or short decimals), else null. */
export function fractionOf(dy: number, dx: number): string | null {
  for (const k of [1, 10, 100]) {
    const a = Math.round(dy * k), b = Math.round(dx * k);
    if (Math.abs(a - dy * k) < 1e-9 && Math.abs(b - dx * k) < 1e-9 && b !== 0) {
      const g = gcd(a, b) || 1; let n = a / g, d = b / g;
      if (d < 0) { n = -n; d = -d; }
      return d === 1 ? String(n) : `${n}/${d}`;
    }
  }
  return null;
}

export type SlopeResult = {
  ok: boolean; error?: string;
  dx: number; dy: number; vertical: boolean; same: boolean;
  m: number; gradePct: number; angle: number; dist: number; mid: [number, number];
  b: number; equation: string; ratio: string; frac: string | null; steps: string[];
};

export function slope(x1: number, y1: number, x2: number, y2: number): SlopeResult {
  const bad = (error: string): SlopeResult => ({ ok: false, error, dx: NaN, dy: NaN, vertical: false, same: false, m: NaN, gradePct: NaN, angle: NaN, dist: NaN, mid: [NaN, NaN], b: NaN, equation: '', ratio: '', frac: null, steps: [] });
  if (![x1, y1, x2, y2].every(Number.isFinite)) return bad('Type a number in all four boxes.');
  if (Math.max(...[x1, y1, x2, y2].map(Math.abs)) > 1e9) return bad('Those numbers are too big: use values under a billion.');
  const dx = x2 - x1, dy = y2 - y1;
  const dist = Math.hypot(dx, dy);
  const mid: [number, number] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const base = { ok: true, dx, dy, dist, mid };
  if (dx === 0 && dy === 0) return { ...bad(''), ...base, error: 'The two points are the same, so there is no line: change one of them.', ok: false, same: true };
  if (dx === 0) {
    return { ...base, vertical: true, same: false, m: Infinity, gradePct: Infinity, angle: 90, b: NaN, equation: `x = ${fmt(x1)}`, ratio: 'vertical (run is 0)', frac: null,
      steps: [`Run = x2 - x1 = ${fmt(x2)} - ${fmt(x1)} = 0`, 'You cannot divide by a run of 0, so the slope is undefined (a vertical line).', `Every point has x = ${fmt(x1)}.`, `Distance = √(0² + ${fmt(dy)}²) = ${fmt(dist)}`, `Midpoint = (${fmt(mid[0])}, ${fmt(mid[1])})`] };
  }
  const m = dy / dx, b = y1 - m * x1;
  const angle = (Math.atan(m) * 180) / Math.PI;
  const eq = dy === 0 ? `y = ${fmt(y1)}` : `y = ${fmt(m) === '1' ? '' : fmt(m) === '-1' ? '-' : fmt(m)}x${Math.abs(b) < 5e-5 ? '' : (b < 0 ? ' - ' : ' + ') + fmt(Math.abs(b))}`;
  const ratio = dy === 0 ? 'flat (rise is 0)' : `1 in ${fmt(Math.abs(dx / dy), 2)} (${dy > 0 ? 'rises' : 'falls'} 1 for every ${fmt(Math.abs(dx / dy), 2)} across)`;
  return {
    ...base, vertical: false, same: false, m, gradePct: m * 100, angle, b, equation: eq, ratio, frac: fractionOf(dy, dx),
    steps: [
      `Rise = y2 - y1 = ${fmt(y2)} - ${fmt(y1)} = ${fmt(dy)}`,
      `Run = x2 - x1 = ${fmt(x2)} - ${fmt(x1)} = ${fmt(dx)}`,
      `Slope m = rise ÷ run = ${fmt(dy)} ÷ ${fmt(dx)} = ${fmt(m)}`,
      `Grade = m × 100 = ${fmt(m * 100, 2)}%`,
      `Angle = arctan(${fmt(m)}) = ${fmt(angle, 2)}°`,
      `Intercept b = y1 - m × x1 = ${fmt(y1)} - ${fmt(m)} × ${fmt(x1)} = ${fmt(b)}`,
      `Distance = √(${fmt(dx)}² + ${fmt(dy)}²) = ${fmt(dist)}`,
      `Midpoint = ((${fmt(x1)} + ${fmt(x2)}) ÷ 2, (${fmt(y1)} + ${fmt(y2)}) ÷ 2) = (${fmt(mid[0])}, ${fmt(mid[1])})`,
    ],
  };
}

/** Slope from a grade percent, angle or "1 in N" back to the others (for the converter row). */
export function fromGrade(pct: number) { return { m: pct / 100, angle: (Math.atan(pct / 100) * 180) / Math.PI, oneIn: pct === 0 ? Infinity : 100 / Math.abs(pct) }; }
export function fromAngle(deg: number) { const m = Math.tan((deg * Math.PI) / 180); return { m, gradePct: m * 100, oneIn: m === 0 ? Infinity : 1 / Math.abs(m) }; }
