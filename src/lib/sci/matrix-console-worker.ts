// Runs the matrix console off the page's main thread, so an endless loop can never freeze the page.
import { Interp, type Limits } from './matrix-console.ts';

const it = new Interp();
self.onmessage = (e: MessageEvent<{ id: number; cmd: 'run' | 'reset'; code?: string; limits?: Partial<Limits> }>) => {
  const { id, cmd, code, limits } = e.data;
  if (cmd === 'reset') { it.reset(); (self as unknown as Worker).postMessage({ id, ok: true, result: it.run('') }); return; }
  try { (self as unknown as Worker).postMessage({ id, ok: true, result: it.run(code ?? '', limits) }); }
  catch (err) { (self as unknown as Worker).postMessage({ id, ok: false, error: err instanceof Error ? err.message : String(err) }); }
};
