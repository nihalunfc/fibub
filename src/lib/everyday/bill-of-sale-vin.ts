// VIN check digit for the bill of sale maker. Plain TypeScript, no DOM, no imports.
/** VIN check digit (North American rule: position 9). Letters I, O and Q never appear in a VIN. */
const VAL: Record<string, number> = { A: 1, B: 2, C: 3, D: 4, E: 5, F: 6, G: 7, H: 8, J: 1, K: 2, L: 3, M: 4, N: 5, P: 7, R: 9, S: 2, T: 3, U: 4, V: 5, W: 6, X: 7, Y: 8, Z: 9 };
export const VIN_WEIGHTS = [8, 7, 6, 5, 4, 3, 2, 10, 0, 9, 8, 7, 6, 5, 4, 3, 2];
export function vinCheck(raw: string): { state: 'empty' | 'short' | 'badchars' | 'ok' | 'mismatch'; message: string; expected?: string } {
  const v = raw.toUpperCase().replace(/[\s-]/g, '');
  if (!v) return { state: 'empty', message: '' };
  if (!/^[A-HJ-NPR-Z0-9]*$/.test(v)) return { state: 'badchars', message: 'A VIN uses only digits and letters, never I, O or Q. Check for a typing slip.' };
  if (v.length !== 17) return { state: 'short', message: `A VIN has 17 characters; you typed ${v.length}. (Cars made before 1981 may have shorter numbers.)` };
  let sum = 0;
  for (let i = 0; i < 17; i++) sum += (/\d/.test(v[i]) ? +v[i] : VAL[v[i]]) * VIN_WEIGHTS[i];
  const exp = sum % 11 === 10 ? 'X' : String(sum % 11);
  return v[8] === exp
    ? { state: 'ok', message: 'The VIN check digit matches (North American rule).', expected: exp }
    : { state: 'mismatch', message: `The check digit (9th character) should be ${exp} under the North American rule. A mismatch can be a typo, or the car may be from a market that does not use the check digit. Compare with the car's title and the plate on the dashboard.`, expected: exp };
}

