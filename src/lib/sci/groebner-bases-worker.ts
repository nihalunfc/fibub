// Runs the Gröbner basis engine off the page's main thread so a hard system never freezes the page.
import { runGb, GbError, type GbInput } from './groebner-bases.ts';
self.onmessage = (e: MessageEvent<{ id: number; input: GbInput }>) => {
  const { id, input } = e.data, post = (x: object) => (self as unknown as Worker).postMessage({ id, ...x });
  try { post({ ok: true, out: runGb(input) }); }
  catch (err) { post({ ok: false, error: err instanceof GbError ? err.message : 'That was too much for the calculator. Try a simpler system, a graded order, or work modulo a prime.' }); }
};
