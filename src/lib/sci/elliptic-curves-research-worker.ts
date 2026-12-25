// Runs the elliptic-curve calculations off the page's main thread (point counting, torsion, point searches).
import { runEc, runEcdh, EcError } from './elliptic-curves-research.ts';
self.onmessage = (e: MessageEvent<{ id: number; kind: 'curve' | 'ecdh'; input: any }>) => {
  const { id, kind, input } = e.data, post = (x: object) => (self as unknown as Worker).postMessage({ id, kind, ...x });
  try { post({ ok: true, out: kind === 'curve' ? runEc(input) : runEcdh(input) }); }
  catch (err) { post({ ok: false, error: err instanceof EcError ? err.message : 'That was too much for the calculator. Try smaller numbers.' }); }
};
