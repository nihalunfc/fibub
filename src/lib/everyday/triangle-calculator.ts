// #T1874 Triangle calculator: solve a triangle from any three known parts (at least one side). Standard geometry, no outside rates. No DOM.
const D = Math.PI / 180;
const sin = (d: number) => Math.sin(d * D), cos = (d: number) => Math.cos(d * D);
const acos = (x: number) => Math.acos(Math.max(-1, Math.min(1, x))) / D;
const asin = (x: number) => Math.asin(Math.max(-1, Math.min(1, x))) / D;

export const fmt = (x: number, dp = 3): string => { if (!Number.isFinite(x)) return 'n/a'; const s = (Math.round(x * 10 ** dp) / 10 ** dp).toFixed(dp); const t = s.includes('.') ? s.replace(/0+$/, '').replace(/\.$/, '') : s; return t === '-0' ? '0' : t; };

export type Tri = {
  a: number; b: number; c: number; A: number; B: number; C: number;
  area: number; perimeter: number; inradius: number; circumradius: number; heights: [number, number, number];
  bySides: string; byAngles: string; steps: string[];
};
export type Input = { a?: number; b?: number; c?: number; A?: number; B?: number; C?: number };
export type Outcome = { case: string; solutions: Tri[]; note?: string } | { error: string };

const SN = ['a', 'b', 'c'] as const, AN = ['A', 'B', 'C'] as const;

function finish(s: number[], A: number[], steps: string[]): Tri {
  const [a, b, c] = s, area = 0.5 * a * b * sin(A[2]), per = a + b + c;
  const bySides = Math.abs(a - b) < 1e-9 * per && Math.abs(b - c) < 1e-9 * per ? 'equilateral' : Math.abs(a - b) < 1e-9 * per || Math.abs(b - c) < 1e-9 * per || Math.abs(a - c) < 1e-9 * per ? 'isosceles' : 'scalene';
  const mx = Math.max(...A);
  const byAngles = Math.abs(mx - 90) < 1e-7 ? 'right' : mx > 90 ? 'obtuse' : 'acute';
  return { a, b, c, A: A[0], B: A[1], C: A[2], area, perimeter: per, inradius: (2 * area) / per, circumradius: a / (2 * sin(A[0])), heights: [(2 * area) / a, (2 * area) / b, (2 * area) / c], bySides, byAngles, steps };
}

export function solve(inp: Input): Outcome {
  const S: (number | undefined)[] = [inp.a, inp.b, inp.c], A: (number | undefined)[] = [inp.A, inp.B, inp.C];
  const all = [...S, ...A];
  for (const v of all) if (v !== undefined && (!Number.isFinite(v) || v <= 0)) return { error: 'Every length and angle must be more than 0.' };
  for (const v of A) if (v !== undefined && v >= 180) return { error: 'An angle in a triangle must be less than 180 degrees.' };
  const ns = S.filter((v) => v !== undefined).length, na = A.filter((v) => v !== undefined).length;
  if (ns + na < 3) return { error: `Fill in three of the six boxes (you have ${ns + na}). At least one must be a side.` };
  if (ns + na > 3) return { error: 'Fill in exactly three boxes. Clear the extras and the calculator works out the rest.' };
  if (ns === 0) return { error: 'Three angles alone give the shape but not the size. Add at least one side.' };
  const idx = (arr: (number | undefined)[]) => [0, 1, 2].filter((i) => arr[i] !== undefined);
  const si = idx(S), ai = idx(A);

  if (ns === 3) {
    const [a, b, c] = S as number[];
    if (a + b <= c || a + c <= b || b + c <= a) return { error: `These sides cannot make a triangle: the two shorter ones must add to more than the longest (${fmt(Math.max(a, b, c))}).` };
    const a1 = acos((b * b + c * c - a * a) / (2 * b * c)), b1 = acos((a * a + c * c - b * b) / (2 * a * c)), c1 = 180 - a1 - b1;
    const st = [
      `Three sides known (SSS). Law of cosines: cos A = (b² + c² − a²) ÷ (2bc) = (${fmt(b * b)} + ${fmt(c * c)} − ${fmt(a * a)}) ÷ ${fmt(2 * b * c)}, so A = ${fmt(a1)}°.`,
      `cos B = (a² + c² − b²) ÷ (2ac), so B = ${fmt(b1)}°.`,
      `The angles add to 180°: C = 180 − ${fmt(a1)} − ${fmt(b1)} = ${fmt(c1)}°.`,
    ];
    return { case: 'SSS', solutions: [finish([a, b, c], [a1, b1, c1], st)] };
  }

  if (ns === 2 && na === 1) {
    const ang = ai[0]; // index of known angle; its opposite side has the same index
    if (!si.includes(ang)) {
      // SAS: the angle sits between the two known sides
      const [i, j] = si; const x = S[i] as number, y = S[j] as number, X = A[ang] as number;
      const third = Math.sqrt(x * x + y * y - 2 * x * y * cos(X));
      const s = [0, 0, 0]; s[i] = x; s[j] = y; s[ang] = third;
      const a1 = acos((s[1] ** 2 + s[2] ** 2 - s[0] ** 2) / (2 * s[1] * s[2])), b1 = acos((s[0] ** 2 + s[2] ** 2 - s[1] ** 2) / (2 * s[0] * s[2])), c1 = 180 - a1 - b1;
      const st = [
        `Two sides and the angle between them (SAS). Law of cosines: ${SN[ang]}² = ${SN[i]}² + ${SN[j]}² − 2·${SN[i]}·${SN[j]}·cos ${AN[ang]} = ${fmt(x * x)} + ${fmt(y * y)} − ${fmt(2 * x * y)} × ${fmt(cos(X), 4)} = ${fmt(third * third)}.`,
        `So side ${SN[ang]} = ${fmt(third)}.`,
        `The other angles come from the law of cosines again: ${AN[i]} = ${fmt([a1, b1, c1][i])}°, ${AN[j]} = ${fmt([a1, b1, c1][j])}°.`,
        `Check: the angles add to ${fmt(a1 + b1 + c1)}°.`,
      ];
      return { case: 'SAS', solutions: [finish(s, [a1, b1, c1], st)] };
    }
    // SSA: known angle X is opposite a known side x; y is the other known side
    const other = si.find((v) => v !== ang) as number; const x = S[ang] as number, y = S[other] as number, X = A[ang] as number;
    if (X >= 90 && y >= x) return { error: `No triangle: ${AN[ang]} = ${fmt(X)}° is 90° or more, so the side opposite it (${SN[ang]} = ${fmt(x)}) must be the longest side, but ${SN[other]} = ${fmt(y)} is not shorter.` };
    const sv = (y * sin(X)) / x;
    if (sv > 1 + 1e-12) return { error: `No triangle: with side ${SN[ang]} = ${fmt(x)} opposite angle ${AN[ang]} = ${fmt(X)}°, the other side ${SN[other]} = ${fmt(y)} is too long to ever reach (sin ${AN[other]} would be ${fmt(sv, 4)}, more than 1).` };
    const Y1 = asin(Math.min(1, sv)), cands = Math.abs(sv - 1) < 1e-12 ? [90] : Y1 < 90 - 1e-9 && Math.abs(180 - Y1 - Y1) > 1e-9 ? [Y1, 180 - Y1] : [Y1];
    const sols: Tri[] = [];
    for (const Y of cands) {
      const Z = 180 - X - Y; if (Z <= 1e-9) continue;
      const k3 = [0, 1, 2].find((v) => v !== ang && v !== other) as number;
      const z = (x * sin(Z)) / sin(X);
      const s = [0, 0, 0], an = [0, 0, 0]; s[ang] = x; s[other] = y; s[k3] = z; an[ang] = X; an[other] = Y; an[k3] = Z;
      const st = [
        `Two sides and an angle not between them (SSA). Law of sines: sin ${AN[other]} = ${SN[other]} · sin ${AN[ang]} ÷ ${SN[ang]} = ${fmt(y)} × ${fmt(sin(X), 4)} ÷ ${fmt(x)} = ${fmt(sv, 4)}.`,
        cands.length === 2 ? `${AN[other]} = ${fmt(Y)}° ${Y === cands[0] ? '(the sharp angle)' : '(the blunt angle, 180° minus the sharp one)'}. This is the ambiguous case: two triangles fit.` : `${AN[other]} = ${fmt(Y)}°.`,
        `${AN[k3]} = 180° − ${fmt(X)}° − ${fmt(Y)}° = ${fmt(Z)}°.`,
        `Law of sines for the last side: ${SN[k3]} = ${SN[ang]} · sin ${AN[k3]} ÷ sin ${AN[ang]} = ${fmt(z)}.`,
      ];
      sols.push(finish(s, an, st));
    }
    if (!sols.length) return { error: 'No triangle fits: the angles would add to 180 degrees or more.' };
    return { case: 'SSA', solutions: sols, note: sols.length === 2 ? 'Two different triangles fit these three numbers (the ambiguous case). Both are shown.' : undefined };
  }

  // one side, two angles: ASA or AAS
  const sIdx = si[0], x = S[sIdx] as number; const [p, q2] = ai; const third = [0, 1, 2].find((v) => v !== p && v !== q2) as number;
  const tot = (A[p] as number) + (A[q2] as number);
  if (tot >= 180) return { error: `Those two angles add to ${fmt(tot)}°. Two angles of a triangle must add to less than 180°.` };
  const an = [0, 0, 0]; an[p] = A[p] as number; an[q2] = A[q2] as number; an[third] = 180 - tot;
  const k1 = x / sin(an[sIdx]); const s = an.map((v) => k1 * sin(v)); s[sIdx] = x;
  const caseName = [p, q2].includes(sIdx) ? 'AAS' : 'ASA';
  const st = [
    `Two angles and a side (${caseName}). The third angle: ${AN[third]} = 180° − ${fmt(tot)}° = ${fmt(an[third])}°.`,
    `Law of sines: ${SN[sIdx]} ÷ sin ${AN[sIdx]} = ${fmt(x)} ÷ ${fmt(sin(an[sIdx]), 4)} = ${fmt(k1, 4)}.`,
    ...[0, 1, 2].filter((v) => v !== sIdx).map((v) => `${SN[v]} = ${fmt(k1, 4)} × sin ${AN[v]} (${fmt(an[v])}°) = ${fmt(s[v])}.`),
  ];
  return { case: caseName, solutions: [finish(s, an, st)] };
}

/** A to-scale drawing as an SVG string (A at the left, B at the right). Side c is the base. */
export function drawing(t: Tri, w = 320, h = 220): string {
  const pts = [[0, 0], [t.c, 0], [t.b * cos(t.A), t.b * sin(t.A)]];
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); const minX = Math.min(...xs), maxX = Math.max(...xs), maxY = Math.max(...ys);
  const pad = 34, sc = Math.min((w - 2 * pad) / (maxX - minX || 1), (h - 2 * pad) / (maxY || 1));
  const P = pts.map(([x, y]) => [pad + (x - minX) * sc + ((w - 2 * pad) - (maxX - minX) * sc) / 2, h - pad - y * sc - ((h - 2 * pad) - maxY * sc) / 2]);
  const r = (v: number) => Math.round(v * 10) / 10;
  const mid = (i: number, j: number, off: number) => { const mx = (P[i][0] + P[j][0]) / 2, my = (P[i][1] + P[j][1]) / 2, cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3; const dx = mx - cx, dy = my - cy, l = Math.hypot(dx, dy) || 1; return [mx + (dx / l) * off, my + (dy / l) * off]; };
  const vl = (i: number) => { const cx = (P[0][0] + P[1][0] + P[2][0]) / 3, cy = (P[0][1] + P[1][1] + P[2][1]) / 3; const dx = P[i][0] - cx, dy = P[i][1] - cy, l = Math.hypot(dx, dy) || 1; return [P[i][0] + (dx / l) * 16, P[i][1] + (dy / l) * 16]; };
  const side = (i: number, j: number, name: string, val: number) => { const [x, y] = mid(i, j, 14); return `<text x="${r(x)}" y="${r(y + 4)}" text-anchor="middle" style="fill:var(--ink)">${name} = ${fmt(val)}</text>`; };
  const vert = (i: number, name: string, val: number) => { const [x, y] = vl(i); return `<text x="${r(x)}" y="${r(y + 4)}" text-anchor="middle" style="fill:var(--accent);font-weight:600">${name} ${fmt(val, 1)}°</text>`; };
  // side a is opposite A (between B and C), b opposite B (A and C), c opposite C (A and B)
  return `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="Triangle drawn to scale with sides ${fmt(t.a)}, ${fmt(t.b)}, ${fmt(t.c)}" xmlns="http://www.w3.org/2000/svg" style="width:100%;height:auto;max-width:${w}px;font:12px system-ui,sans-serif"><polygon points="${P.map((p) => r(p[0]) + ',' + r(p[1])).join(' ')}" style="fill:var(--accent-soft);stroke:var(--ink);stroke-width:2;stroke-linejoin:round"/>${side(1, 2, 'a', t.a)}${side(0, 2, 'b', t.b)}${side(0, 1, 'c', t.c)}${vert(0, 'A', t.A)}${vert(1, 'B', t.B)}${vert(2, 'C', t.C)}</svg>`;
}
