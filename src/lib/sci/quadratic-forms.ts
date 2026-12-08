// #T1637 Binary quadratic forms a x^2 + b x y + c y^2: discriminant, Gauss reduction, class number, representation. Pure maths, no DOM.

export type Form = [number, number, number];

export const disc = (f: Form) => f[1] * f[1] - 4 * f[0] * f[2];
export const gcd = (a: number, b: number): number => { a = Math.abs(a); b = Math.abs(b); while (b) { [a, b] = [b, a % b]; } return a; };
export const gcd3 = (f: Form) => gcd(gcd(f[0], f[1]), f[2]);
export const isSquare = (n: number) => n >= 0 && Number.isInteger(Math.sqrt(n));
export const evalForm = (f: Form, x: number, y: number) => f[0] * x * x + f[1] * x * y + f[2] * y * y;

/** Is a positive definite form (a, b, c) reduced? |b| <= a <= c, and b >= 0 when |b| = a or a = c. */
export function isReducedPD(f: Form): boolean {
  const [a, b, c] = f;
  if (!(a > 0 && c > 0)) return false;
  if (Math.abs(b) > a || a > c) return false;
  if ((Math.abs(b) === a || a === c) && b < 0) return false;
  return true;
}

export type Step = { form: Form; how: string };

/** Gauss reduction of a positive definite form: the list of forms visited, with what was done. Equivalent forms, never changing D. */
export function reducePD(f0: Form): Step[] {
  let [a, b, c] = f0;
  const steps: Step[] = [{ form: [a, b, c], how: 'start' }];
  for (let guard = 0; guard < 500; guard++) {
    if (Math.abs(b) > a) {
      // translate x -> x + k y so that -a < b <= a
      const k = Math.round(-b / (2 * a)); // nearest integer
      let kk = k; let nb = b + 2 * a * kk; if (nb > a) { kk--; nb -= 2 * a; } if (nb <= -a) { kk++; nb += 2 * a; }
      const nc = a * kk * kk + b * kk + c;
      b = nb; c = nc;
      steps.push({ form: [a, b, c], how: `shift x by ${kk >= 0 ? '+' : '−'}${Math.abs(kk)} y` });
      continue;
    }
    if (a > c) { [a, b, c] = [c, -b, a]; steps.push({ form: [a, b, c], how: 'swap x and y (a was bigger than c)' }); continue; }
    if (b < 0 && (a === c || -b === a)) { b = -b; steps.push({ form: [a, b, c], how: 'flip the sign of b (a tie)' }); continue; }
    break;
  }
  return steps;
}

/** The point of the upper half-plane for a definite form: tau = (-b + i sqrt|D|) / 2a. */
export function tau(f: Form): [number, number] { return [-f[1] / (2 * f[0]), Math.sqrt(-disc(f)) / (2 * f[0])]; }

/** All reduced primitive forms of a negative discriminant. h(D) is the length of this list. */
export function reducedForms(D: number, primitiveOnly = true): Form[] {
  const out: Form[] = [];
  if (!(D < 0) || !validDisc(D)) return out;
  const amax = Math.floor(Math.sqrt(-D / 3)) + 1;
  for (let a = 1; a <= amax; a++) {
    for (let b = -a + 1; b <= a; b++) {
      if (((b * b - D) % (4 * a)) !== 0) continue;
      const c = (b * b - D) / (4 * a);
      const f: Form = [a, b, c];
      if (!isReducedPD(f)) continue;
      if (primitiveOnly && gcd3(f) !== 1) continue;
      out.push(f);
    }
  }
  return out;
}

export const validDisc = (D: number) => Number.isInteger(D) && (((D % 4) + 4) % 4 === 0 || ((D % 4) + 4) % 4 === 1);
export const classNumber = (D: number) => reducedForms(D, true).length;

/** Is the discriminant fundamental (the discriminant of a quadratic field)? */
export function isFundamental(D: number): boolean {
  if (!validDisc(D) || D === 1 || D === 0) return false;
  const sqfree = (n: number) => { n = Math.abs(n); for (let p = 2; p * p <= n; p++) if (n % (p * p) === 0) return false; return true; };
  const m4 = ((D % 4) + 4) % 4;
  if (m4 === 1) return sqfree(D);
  const d = D / 4; const m = ((d % 4) + 4) % 4;
  return (m === 2 || m === 3) && sqfree(d);
}

/** Class number with the weights and rough size: also the number of automorphs of the principal form (w = 6, 4 or 2). */
export const units = (D: number) => (D === -3 ? 6 : D === -4 ? 4 : 2);

// ---------- indefinite forms (D > 0, not a square): cycles of reduced forms ----------

const isqrt = (n: number) => Math.floor(Math.sqrt(n));

/** Gauss-reduced: 0 < b < sqrt D and sqrt D - b < 2|a| < sqrt D + b. */
export function isReducedID(f: Form, D: number): boolean {
  const [a, b] = f, s = Math.sqrt(D);
  return b > 0 && b < s && s - b < 2 * Math.abs(a) && 2 * Math.abs(a) < s + b;
}

/** One step of the cycle: rho(a, b, c) = (c, b', (b'^2 - D) / 4c) with b' = -b mod 2c in the right window. */
export function rho(f: Form, D: number): Form {
  const [, b, c] = f, s = Math.sqrt(D), ac = Math.abs(c);
  const m = 2 * ac;
  let b2: number;
  if (ac < s) {
    // largest b' < sqrt D with b' = -b (mod 2|c|)
    const target = (((-b) % m) + m) % m;
    let t = isqrt(D); if (t * t === D) t--; // largest integer strictly below sqrt D
    b2 = t - ((((t - target) % m) + m) % m);
  } else {
    const target = (((-b) % m) + m) % m;
    // in (-|c|, |c|]
    b2 = target; if (b2 > ac) b2 -= m;
  }
  return [c, b2, (b2 * b2 - D) / (4 * c)];
}

/** Reduce an indefinite form: walk with rho until a reduced form appears. */
export function reduceID(f0: Form, D: number): Step[] {
  let f = f0; const steps: Step[] = [{ form: f, how: 'start' }];
  for (let g = 0; g < 400 && !isReducedID(f, D); g++) { f = rho(f, D); steps.push({ form: f, how: 'apply rho (swap and shift)' }); }
  return steps;
}

/** The cycle of a reduced indefinite form under rho. */
export function cycleOf(f0: Form, D: number): Form[] {
  const out: Form[] = [f0]; let f = rho(f0, D);
  for (let g = 0; g < 5000 && !(f[0] === f0[0] && f[1] === f0[1] && f[2] === f0[2]); g++) { out.push(f); f = rho(f, D); }
  return out;
}

/** All reduced primitive forms of a positive non-square discriminant, as a list of cycles. The number of cycles is the narrow class number. */
export function indefiniteCycles(D: number): Form[][] {
  if (!(D > 0) || isSquare(D) || !validDisc(D)) return [];
  const s = Math.sqrt(D), all: Form[] = [];
  for (let b = 1; b < s; b++) {
    if (((D - b * b) % 4) !== 0) continue; // b and D have the same parity
    const N = (D - b * b) / 4; // a c = -N
    for (let d = 1; d * d <= N; d++) {
      if (N % d) continue;
      for (const da of d * d === N ? [d] : [d, N / d]) {
        for (const sg of [1, -1]) {
          const a = sg * da, c = -N / a, f: Form = [a, b, c];
          if (isReducedID(f, D) && gcd3(f) === 1) all.push(f);
        }
      }
    }
  }
  const key = (f: Form) => f.join(',');
  const seen = new Set<string>(), cycles: Form[][] = [];
  for (const f of all) {
    if (seen.has(key(f))) continue;
    const cy = cycleOf(f, D); cy.forEach((g) => seen.add(key(g))); cycles.push(cy);
  }
  return cycles;
}

// ---------- representation ----------

/** Number of ways (x, y) in integers with f(x, y) = n, for a definite form. For indefinite forms only the search box [-R, R]^2 is searched. */
export function represent(f: Form, n: number, R = 0): [number, number][] {
  const D = disc(f), out: [number, number][] = [];
  let X: number, Y: number;
  if (D < 0) {
    if (f[0] < 0) return out;
    // a x^2 + b x y + c y^2 = n  =>  y^2 <= 4 a n / |D|, x^2 <= 4 c n / |D|
    // 4 a f = (2 a x + b y)^2 + |D| y^2, so y^2 <= 4 a n / |D|; likewise x^2 <= 4 c n / |D|
    X = Math.floor(Math.sqrt((4 * f[2] * n) / -D)) + 1; Y = Math.floor(Math.sqrt((4 * f[0] * n) / -D)) + 1;
  } else { X = Y = R || 60; }
  if (X > 2000) X = 2000; if (Y > 2000) Y = 2000;
  for (let x = -X; x <= X; x++) for (let y = -Y; y <= Y; y++) if (evalForm(f, x, y) === n) out.push([x, y]);
  return out;
}

export function primesUpTo(N: number): number[] {
  const s = new Uint8Array(N + 1), out: number[] = [];
  for (let i = 2; i <= N; i++) { if (!s[i]) { out.push(i); for (let j = i * i; j <= N; j += i) s[j] = 1; } }
  return out;
}

/** Which primes up to N does the form represent (definite forms exactly; indefinite within the search box)? */
export function primesRepresented(f: Form, N: number, R = 60): { p: number; yes: boolean }[] {
  return primesUpTo(N).map((p) => ({ p, yes: represent(f, p, R).length > 0 }));
}

/** Count of representations of every n up to N by a definite form in one sweep. */
export function representationCounts(f: Form, N: number): Int32Array {
  const D = disc(f), cnt = new Int32Array(N + 1);
  if (!(D < 0) || f[0] < 0) return cnt;
  const X = Math.floor(Math.sqrt((4 * f[2] * N) / -D)) + 1, Y = Math.floor(Math.sqrt((4 * f[0] * N) / -D)) + 1;
  for (let x = -X; x <= X; x++) for (let y = -Y; y <= Y; y++) { const v = evalForm(f, x, y); if (v >= 0 && v <= N) cnt[v]++; }
  return cnt;
}

/** Equivalence classes with the same genus, a quick description: is D fundamental, how many forms, units. */
export function describe(D: number) {
  return { fundamental: isFundamental(D), square: isSquare(D) };
}

/** Fundamental discriminants of imaginary quadratic fields with class number 1 (Heegner numbers: -D). */
export const HEEGNER = [3, 4, 7, 8, 11, 19, 43, 67, 163];

/** Dirichlet composition of two forms with the same D and coprime outer coefficients (a1, a2 coprime or generally united forms). Returns null if it cannot be done this simple way. */
export function compose(f: Form, g: Form): Form | null {
  const D = disc(f); if (disc(g) !== D) return null;
  const [a1, b1] = f, [a2, b2] = g;
  if (gcd(a1, a2) !== 1) {
    // try an equivalent form of g whose first coefficient is coprime to a1 (search small values)
    for (let x = -12; x <= 12; x++) for (let y = -12; y <= 12; y++) {
      if (gcd(x, y) !== 1) continue; const v = evalForm(g, x, y);
      if (v > 0 && gcd(v, a1) === 1) {
        // find (u, w) with x w - y u = 1 and transform
        let u = 0, w = 0; let found = false;
        for (let uu = -30; uu <= 30 && !found; uu++) for (let ww = -30; ww <= 30; ww++) if (x * ww - y * uu === 1) { u = uu; w = ww; found = true; break; }
        if (!found) continue;
        const A = evalForm(g, x, y), C = evalForm(g, u, w), B = 2 * g[0] * x * u + g[1] * (x * w + y * u) + 2 * g[2] * y * w;
        return compose(f, [A, B, C]);
      }
    }
    return null;
  }
  // a1, a2 coprime: B = b1 (mod 2 a1), B = b2 (mod 2 a2), B^2 = D (mod 4 a1 a2)
  const m1 = 2 * a1, m2 = 2 * a2, a3 = a1 * a2;
  for (let B = ((b1 % m1) + m1) % m1; B < 4 * a3; B += m1) {
    if ((((B - b2) % m2) + m2) % m2 !== 0) continue;
    if ((B * B - D) % (4 * a3) === 0) return [a3, B, (B * B - D) / (4 * a3)];
  }
  return null;
}
