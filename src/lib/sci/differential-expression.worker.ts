// Runs the differential expression analysis off the page's main thread, so 20,000 genes never freeze the browser.
import { runDE, type Parsed, type Options } from './differential-expression.ts';
self.onmessage = (e: MessageEvent<{ parsed: Parsed; group: number[]; opt: Options; id: number }>) => {
  const { parsed, group, opt, id } = e.data;
  try {
    const result = runDE(parsed, group, opt, (frac, what) => (self as unknown as Worker).postMessage({ id, progress: frac, what }));
    (self as unknown as Worker).postMessage({ id, result });
  } catch (err) { (self as unknown as Worker).postMessage({ id, error: (err as Error).message }); }
};
