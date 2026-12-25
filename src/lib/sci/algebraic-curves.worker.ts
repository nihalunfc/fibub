// Runs the slow parts of the algebraic curves tool off the page: singular points with invariants, and Bezout.
import { report, bezout, type Terms } from './algebraic-curves';

self.onmessage = (e: MessageEvent<{ id: number; f: Terms; g?: Terms }>) => {
  const { id, f, g } = e.data;
  try {
    const rep = report(f);
    const bez = g ? bezout(f, g) : null;
    (self as unknown as Worker).postMessage({ id, rep, bez });
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, error: err instanceof Error ? err.message : String(err) });
  }
};
