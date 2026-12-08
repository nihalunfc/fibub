// Runs the least-squares fit of small-angle scattering data off the page, so the page never freezes.
import { fitData, type FitInput } from './small-angle-scattering.ts';

self.onmessage = (e: MessageEvent<{ id: number; input: FitInput }>) => {
  const { id, input } = e.data, post = (m: unknown) => (self as unknown as Worker).postMessage(m);
  try { post({ id, out: fitData(input, undefined, (it, chi2) => post({ id, progress: { it, chi2 } })) }); }
  catch (err) { post({ id, out: { error: err instanceof Error ? err.message : String(err) } }); }
};
