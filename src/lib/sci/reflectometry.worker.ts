// Runs the layer fit of the reflectometry tool off the page, so the page never freezes.
import { fitStack, type FitSpec } from './reflectometry.ts';

self.onmessage = (e: MessageEvent<{ id: number; spec: FitSpec }>) => {
  const { id, spec } = e.data, post = (m: unknown) => (self as unknown as Worker).postMessage(m);
  try { post({ id, out: fitStack(spec, undefined, (it, chi2) => post({ id, progress: { it, chi2 } })) }); }
  catch (err) { post({ id, out: { error: err instanceof Error ? err.message : String(err) } }); }
};
