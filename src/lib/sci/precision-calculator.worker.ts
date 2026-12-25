// Runs one calculation off the page's main thread. The page ends it with terminate() when you press Stop.
import { compute, PrecError } from './precision-calculator.ts';
self.onmessage = (e: MessageEvent<{ expr: string; digits: number }>) => {
  try { const a = compute(e.data.expr, e.data.digits, { timeMs: 60000 }); (self as unknown as Worker).postMessage({ ok: true, a }); }
  catch (err) { (self as unknown as Worker).postMessage({ ok: false, message: err instanceof PrecError ? err.message : 'That did not work. Check the expression.' }); }
};
