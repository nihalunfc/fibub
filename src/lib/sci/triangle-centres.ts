// Triangle centres: barycentric formulas, Euler line, nine-point circle, Fermat point, Morley and Napoleon triangles.
// Plain TypeScript, no DOM. Points are [x, y] with y up.
export type P = [number, number];
export type Bary = [number, number, number];
export type Centre = { key: string; etc: string; name: string; bary: Bary | null; p: P | null; note: string };
export type Tri = {
  degenerate: boolean; A: P; B: P; C: P;
  a: number; b: number; c: number; s: number; area: number; orient: 1 | -1;
  ang: [number, number, number]; R: number; r: number; ra: number; rb: number; rc: number;
  centres: Record<string, Centre>;
  excentres: [P, P, P]; contact: [P, P, P]; nagelTouch: [P, P, P]; medial: [P, P, P];
  nine: { c: P; r: number } | null; circ: { c: P; r: number } | null; inc: { c: P; r: number };
  eulerOK: boolean; oi2: number; oi2formula: number;
  fermat: { p: P; atVertex: number; sum: number; angles: [number, number, number] } | null;
  morley: [P, P, P] | null; morleySide: number; morleySideFormula: number;
  napoleon: [P, P, P] | null; napoleonSide: number; napoleonSideFormula: number;
  feuerbach: P | null; feuerbachEx: [P, P, P] | null;
  kind: string; notes: string[];
};
export const dist = (p: P, q: P) => Math.hypot(p[0] - q[0], p[1] - q[1]);
const add = (p: P, q: P): P => [p[0] + q[0], p[1] + q[1]];
const sub = (p: P, q: P): P => [p[0] - q[0], p[1] - q[1]];
const mul = (p: P, k: number): P => [p[0] * k, p[1] * k];
const mid = (p: P, q: P): P => [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2];
export function fromBary(A: P, B: P, C: P, w: Bary): P | null {
  const t = w[0] + w[1] + w[2];
  if (!Number.isFinite(t) || Math.abs(t) < 1e-12 * (Math.abs(w[0]) + Math.abs(w[1]) + Math.abs(w[2]) + 1e-300)) return null;
  return [(w[0] * A[0] + w[1] * B[0] + w[2] * C[0]) / t, (w[0] * A[1] + w[1] * B[1] + w[2] * C[1]) / t];
}
/** Barycentric coordinates of point p (sum 1). */
export function toBary(A: P, B: P, C: P, p: P): Bary {
  const d = (B[1] - C[1]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[1] - C[1]);
  const u = ((B[1] - C[1]) * (p[0] - C[0]) + (C[0] - B[0]) * (p[1] - C[1])) / d;
  const v = ((C[1] - A[1]) * (p[0] - C[0]) + (A[0] - C[0]) * (p[1] - C[1])) / d;
  return [u, v, 1 - u - v];
}
function lineInter(p1: P, p2: P, p3: P, p4: P): P | null {
  const d1 = sub(p2, p1), d2 = sub(p4, p3), den = d1[0] * d2[1] - d1[1] * d2[0];
  if (Math.abs(den) < 1e-12 * (Math.hypot(...d1) * Math.hypot(...d2) + 1e-300)) return null;
  const t = ((p3[0] - p1[0]) * d2[1] - (p3[1] - p1[1]) * d2[0]) / den;
  return add(p1, mul(d1, t));
}
const rot = (v: P, a: number): P => [v[0] * Math.cos(a) - v[1] * Math.sin(a), v[0] * Math.sin(a) + v[1] * Math.cos(a)];
/** Foot of the perpendicular from p to line (u, v). */
export function foot(p: P, u: P, v: P): P { const d = sub(v, u), t = ((p[0] - u[0]) * d[0] + (p[1] - u[1]) * d[1]) / (d[0] * d[0] + d[1] * d[1]); return add(u, mul(d, t)); }

export function analyse(A: P, B: P, C: P): Tri {
  const a = dist(B, C), b = dist(C, A), c = dist(A, B);
  const signed = ((B[0] - A[0]) * (C[1] - A[1]) - (C[0] - A[0]) * (B[1] - A[1])) / 2;
  const area = Math.abs(signed), s = (a + b + c) / 2, orient: 1 | -1 = signed >= 0 ? 1 : -1;
  const scale = Math.max(a, b, c, 1e-12);
  const base = { A, B, C, a, b, c, s, area, orient } as Tri;
  if (!(area > 1e-9 * scale * scale) || !(a > 0 && b > 0 && c > 0)) {
    return { ...base, degenerate: true, ang: [0, 0, 0], R: Infinity, r: 0, ra: 0, rb: 0, rc: 0, centres: {}, excentres: [A, B, C], contact: [A, B, C], nagelTouch: [A, B, C], medial: [A, B, C], nine: null, circ: null, inc: { c: A, r: 0 }, eulerOK: false, oi2: NaN, oi2formula: NaN, fermat: null, morley: null, morleySide: NaN, morleySideFormula: NaN, napoleon: null, napoleonSide: NaN, napoleonSideFormula: NaN, feuerbach: null, feuerbachEx: null, kind: 'degenerate', notes: ['The three points lie on one line, so there is no triangle: the circumcircle would have an infinite radius and the orthocentre, circumcentre and the rest are undefined.'] };
  }
  const cl = (x: number) => Math.max(-1, Math.min(1, x));
  const ang: [number, number, number] = [Math.acos(cl((b * b + c * c - a * a) / (2 * b * c))), Math.acos(cl((a * a + c * c - b * b) / (2 * a * c))), Math.acos(cl((a * a + b * b - c * c) / (2 * a * b)))];
  const R = (a * b * c) / (4 * area), r = area / s;
  const ra = area / (s - a), rb = area / (s - b), rc = area / (s - c);
  const SA = (b * b + c * c - a * a) / 2, SB = (c * c + a * a - b * b) / 2, SC = (a * a + b * b - c * c) / 2;
  const mk = (key: string, etc: string, name: string, bary: Bary | null, note = '', p?: P | null): Centre => ({ key, etc, name, bary, p: p !== undefined ? p : bary ? fromBary(A, B, C, bary) : null, note });
  const O = fromBary(A, B, C, [a * a * SA, b * b * SB, c * c * SC])!;
  const H = fromBary(A, B, C, [SB * SC, SC * SA, SA * SB])!;
  const I = fromBary(A, B, C, [a, b, c])!;
  const Nn = mid(O, H);
  const centres: Record<string, Centre> = {};
  const put = (c: Centre) => { centres[c.key] = c; };
  put(mk('I', 'X(1)', 'Incentre', [a, b, c], 'Centre of the inscribed circle; where the angle bisectors meet.'));
  put(mk('G', 'X(2)', 'Centroid', [1, 1, 1], 'Where the three medians meet; the balance point.'));
  put(mk('O', 'X(3)', 'Circumcentre', [a * a * SA, b * b * SB, c * c * SC], 'Centre of the circle through all three corners.'));
  put(mk('H', 'X(4)', 'Orthocentre', [SB * SC, SC * SA, SA * SB], 'Where the three altitudes meet.'));
  const nb = toBary(A, B, C, Nn);
  put(mk('N', 'X(5)', 'Nine-point centre', nb, 'Midpoint of the circumcentre and orthocentre.', Nn));
  put(mk('K', 'X(6)', 'Symmedian point', [a * a, b * b, c * c], 'Where the medians reflected in the angle bisectors meet.'));
  put(mk('Ge', 'X(7)', 'Gergonne point', [(s - b) * (s - c), (s - c) * (s - a), (s - a) * (s - b)], 'Lines from each corner to where the incircle touches the opposite side.'));
  put(mk('Na', 'X(8)', 'Nagel point', [s - a, s - b, s - c], 'Lines from each corner to where the excircle touches the opposite side.'));
  put(mk('M', 'X(9)', 'Mittenpunkt', [a * (s - a), b * (s - b), c * (s - c)], 'Symmedian point of the excentral triangle.'));
  put(mk('Sp', 'X(10)', 'Spieker centre', [b + c, c + a, a + b], 'Incentre of the medial triangle; midpoint of the incentre and Nagel point.'));
  const Lg = sub(mul(O, 2), H);
  put(mk('L', 'X(20)', 'De Longchamps point', toBary(A, B, C, Lg), 'Reflection of the orthocentre in the circumcentre.', Lg));
  // excentres, touch points
  const Ja = fromBary(A, B, C, [-a, b, c])!, Jb = fromBary(A, B, C, [a, -b, c])!, Jc = fromBary(A, B, C, [a, b, -c])!;
  const contact: [P, P, P] = [foot(I, B, C), foot(I, C, A), foot(I, A, B)];
  const nagelTouch: [P, P, P] = [foot(Ja, B, C), foot(Jb, C, A), foot(Jc, A, B)];
  // Feuerbach points
  const nine = { c: Nn, r: R / 2 }, circ = { c: O, r: R };
  const dNI = dist(Nn, I);
  const feuerbach: P | null = dNI > 1e-9 * scale ? add(Nn, mul(sub(I, Nn), (R / 2) / dNI)) : null;
  let feuerbachEx: [P, P, P] | null = null;
  { const fx = [Ja, Jb, Jc].map((J) => { const d = dist(Nn, J); return d > 1e-12 ? add(Nn, mul(sub(J, Nn), (R / 2) / d)) : null; }); if (fx.every(Boolean)) feuerbachEx = fx as [P, P, P]; }
  put(mk('Fe', 'X(11)', 'Feuerbach point', feuerbach ? toBary(A, B, C, feuerbach) : null, 'Where the nine-point circle touches the incircle.', feuerbach));
  // outward equilateral apexes / centres
  const sides: [P, P][] = [[B, C], [C, A], [A, B]];
  const apex = sides.map(([U, V]) => { const d = sub(V, U), len = Math.hypot(...d), out: P = mul([d[1], -d[0]], orient / len); return add(mid(U, V), mul(out, (Math.sqrt(3) / 2) * len)); }) as [P, P, P];
  const napoleon = sides.map(([U, V]) => { const d = sub(V, U), len = Math.hypot(...d), out: P = mul([d[1], -d[0]], orient / len); return add(mid(U, V), mul(out, len / (2 * Math.sqrt(3)))); }) as [P, P, P];
  const napoleonSide = dist(napoleon[0], napoleon[1]);
  const napoleonSideFormula = Math.sqrt((a * a + b * b + c * c) / 6 + (2 * area) / Math.sqrt(3));
  // Fermat point
  const big = ang.findIndex((x) => x >= (2 * Math.PI) / 3 - 1e-9);
  let fermat: Tri['fermat'] = null;
  const V3 = [A, B, C];
  if (big >= 0) { const p = V3[big]; fermat = { p, atVertex: big, sum: dist(p, A) + dist(p, B) + dist(p, C), angles: [0, 0, 0] }; }
  else {
    const p = lineInter(A, apex[0], B, apex[1]);
    if (p) { const ag = (U: P, V: P) => { const u = sub(U, p), v = sub(V, p); return Math.acos(cl((u[0] * v[0] + u[1] * v[1]) / (Math.hypot(...u) * Math.hypot(...v)))); }; fermat = { p, atVertex: -1, sum: dist(p, A) + dist(p, B) + dist(p, C), angles: [ag(B, C), ag(C, A), ag(A, B)] }; }
  }
  put(mk('F', 'X(13)', 'Fermat point', fermat ? toBary(A, B, C, fermat.p) : null, fermat && fermat.atVertex >= 0 ? 'An angle is 120 degrees or more, so the point that makes the total distance smallest is the corner itself.' : 'The point with the smallest total distance to the three corners; each pair of corners is seen at 120 degrees.', fermat ? fermat.p : null));
  // Morley triangle
  const morley = [[B, C, ang[1], ang[2]], [C, A, ang[2], ang[0]], [A, B, ang[0], ang[1]]].map((t) => {
    const [U, V, aU, aV] = t as [P, P, number, number];
    const len = dist(U, V), d = mul(sub(V, U), 1 / len), pa = Math.PI - (aU + aV) / 3;
    const up = (len * Math.sin(aV / 3)) / Math.sin(pa);
    return add(U, mul(rot(d, (orient * aU) / 3), up));
  }) as [P, P, P];
  const morleySide = dist(morley[0], morley[1]);
  const morleySideFormula = 8 * R * Math.sin(ang[0] / 3) * Math.sin(ang[1] / 3) * Math.sin(ang[2] / 3);
  const Mc = mul(add(add(morley[0], morley[1]), morley[2]), 1 / 3);
  put(mk('Mo', 'X(356)', 'Morley centre', toBary(A, B, C, Mc), 'Centre of the equilateral triangle made by the angle trisectors.', Mc));
  const oi2 = (O[0] - I[0]) ** 2 + (O[1] - I[1]) ** 2;
  const eulerOK = dist(O, H) > 1e-9 * scale;
  const kind = Math.abs(ang[0] - Math.PI / 2) < 1e-6 || Math.abs(ang[1] - Math.PI / 2) < 1e-6 || Math.abs(ang[2] - Math.PI / 2) < 1e-6 ? 'right' : Math.max(...ang) > Math.PI / 2 ? 'obtuse' : 'acute';
  const notes: string[] = [];
  const iso = Math.abs(a - b) < 1e-6 * scale || Math.abs(b - c) < 1e-6 * scale || Math.abs(a - c) < 1e-6 * scale;
  if (Math.abs(a - b) < 1e-6 * scale && Math.abs(b - c) < 1e-6 * scale) notes.push('Equilateral: the incentre, centroid, circumcentre, orthocentre and nine-point centre all land on one point, so there is no Euler line to draw (it needs two different points).');
  else if (iso) notes.push('Isosceles: every centre sits on the axis of symmetry, so the Euler line is that axis.');
  if (kind === 'right') notes.push('Right angle: the orthocentre is the corner with the right angle and the circumcentre is the midpoint of the longest side.');
  if (kind === 'obtuse') notes.push('Obtuse: the orthocentre and the circumcentre both lie outside the triangle. The incentre, centroid, Nagel and Spieker points always stay inside.');
  if (fermat && fermat.atVertex >= 0) notes.push('An angle is at least 120 degrees, so the Fermat point has moved onto that corner and the 120-degree rule no longer holds.');
  return { ...base, degenerate: false, ang, R, r, ra, rb, rc, centres, excentres: [Ja, Jb, Jc], contact, nagelTouch, medial: [mid(B, C), mid(C, A), mid(A, B)], nine, circ, inc: { c: I, r }, eulerOK, oi2, oi2formula: R * (R - 2 * r), fermat, morley, morleySide, morleySideFormula, napoleon, napoleonSide, napoleonSideFormula, feuerbach, feuerbachEx, kind, notes };
}
/** Total distance from p to the three corners (for checking the Fermat point). */
export const sumDist = (p: P, A: P, B: P, C: P) => dist(p, A) + dist(p, B) + dist(p, C);
/** Trilinear (signed perpendicular) distances of p to sides a, b, c. */
export function trilinear(t: Tri, p: P): Bary {
  const bw = toBary(t.A, t.B, t.C, p);
  return [(2 * t.area * bw[0]) / t.a, (2 * t.area * bw[1]) / t.b, (2 * t.area * bw[2]) / t.c];
}
