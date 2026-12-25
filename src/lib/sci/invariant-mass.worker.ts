// Makes the built-in example events off the page's main thread.
import { exampleEvents } from './invariant-mass';
self.onmessage = (e: MessageEvent) => {
  const t = exampleEvents(e.data?.seed ?? 20261207, e.data?.scale ?? 1);
  (self as unknown as Worker).postMessage({ headers: t.headers, cols: t.cols, n: t.n }, t.cols.map((c) => c.buffer));
};
