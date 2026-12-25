// Runs the tensor calculator off the page's main thread, so the page never freezes on a big metric.
import { computeTensors, TensorError, type TensorInput } from './tensor-calculator.ts';

self.onmessage = (e: MessageEvent<{ id: number; input: TensorInput }>) => {
  const { id, input } = e.data;
  try { (self as unknown as Worker).postMessage({ id, ok: true, out: computeTensors(input) }); }
  catch (err) {
    const known = err instanceof TensorError;
    (self as unknown as Worker).postMessage({ id, ok: false, error: known ? (err as Error).message : 'This metric was too much for the calculator to work out. Try a simpler form (fewer functions, or one coordinate at a time).' });
  }
};
