// Settings and safety checks for the SVG optimiser (#T2384). The optimising itself is SVGO (MIT), loaded only when used. No DOM.
export type Opt = { precision: number; keepIds: boolean; keepText: boolean; dropSize: boolean };
export function svgoConfig(o: Opt) {
  const overrides: Record<string, unknown> = {};
  if (o.keepIds) overrides.cleanupIds = false;
  if (o.keepText) overrides.removeDesc = false;
  return { multipass: true, floatPrecision: Math.min(8, Math.max(0, Math.round(o.precision))), plugins: [{ name: 'preset-default', params: { overrides } }, ...(o.keepText ? [] : ['removeTitle']), ...(o.dropSize ? ['removeDimensions'] : [])] };
}
export const bytes = (s: string) => new TextEncoder().encode(s).length;
export const kb = (n: number) => (n < 1024 ? `${n} bytes` : `${(n / 1024).toFixed(n < 10240 ? 2 : 1)} KB`);
export const saved = (a: number, b: number) => (a > 0 ? ((a - b) / a) * 100 : 0);
/** Why a file cannot be used, or null when it looks like an SVG. */
export function svgFault(s: string): string | null {
  if (!s.trim()) return 'Paste SVG code or open a file.';
  if (!/<svg[\s>]/i.test(s)) return 'This is not an SVG: there is no <svg> tag in it.';
  if (bytes(s) > 8 * 1024 * 1024) return 'This SVG is over 8 MB, too big to work on here.';
  return null;
}
/** Largest difference between two drawings (RGBA pixels of the same size): share of pixels that differ by more than 16 of 255 in any channel. */
export function pixelDiff(a: ArrayLike<number>, b: ArrayLike<number>): number {
  let n = 0;
  for (let i = 0; i < a.length; i += 4) if (Math.abs(a[i] - b[i]) > 16 || Math.abs(a[i + 1] - b[i + 1]) > 16 || Math.abs(a[i + 2] - b[i + 2]) > 16 || Math.abs(a[i + 3] - b[i + 3]) > 16) n++;
  return a.length ? (n / (a.length / 4)) * 100 : 0;
}
