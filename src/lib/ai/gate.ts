// Runs the ModelGate box (src/components/ai/ModelGate.astro): the model is downloaded only after the visitor presses
// the button (or straight away when this browser already keeps it). `ready()` resolves once every model is here.
import { MODELS, forgetModels, isKept, loadModels, mb, type ModelId } from './models';

export type Gate = { ready(): Promise<void>; isReady(): boolean; onReady(fn: () => void): void };

export function setupGate(root: HTMLElement): Gate {
  const box = root.matches('.ai-gate') ? root : root.querySelector<HTMLElement>('.ai-gate')!;
  const ids = (box.dataset.models || '').split(',').filter(Boolean) as ModelId[];
  const go = box.querySelector<HTMLButtonElement>('.ai-gate-go')!, bar = box.querySelector<HTMLProgressElement>('.ai-gate-bar')!;
  const state = box.querySelector<HTMLElement>('.ai-gate-state')!, err = box.querySelector<HTMLElement>('.ai-gate-err')!;
  const total = ids.reduce((s, id) => s + MODELS[id].bytes, 0);
  let done = false, running: Promise<void> | null = null, resolve!: () => void;
  const waiting = new Promise<void>((r) => (resolve = r));
  const fns: (() => void)[] = [];
  const finish = () => { done = true; box.classList.add('is-ready'); bar.hidden = true; state.textContent = 'AI model ready. It runs on this device; nothing is uploaded.'; resolve(); fns.splice(0).forEach((f) => f()); };
  const start = () => (running ??= (async () => {
    err.hidden = true; go.disabled = true; bar.hidden = false; bar.value = 0;
    state.textContent = `Downloading ${mb(total)} from fibub…`;
    try { await loadModels(ids, (p) => { bar.value = p; state.textContent = `Downloading… ${Math.round(p * 100)}% of ${mb(total)}`; }); finish(); }
    catch (e) { running = null; go.disabled = false; bar.hidden = true; err.hidden = false; err.textContent = (e as Error).message || 'The model could not be downloaded.'; state.textContent = ''; }
  })());
  go.addEventListener('click', start);
  box.querySelector('.ai-gate-forget')!.addEventListener('click', async () => { await forgetModels(); state.textContent = 'Kept AI models removed from this browser. They download again next time you use an AI tool.'; });
  (async () => { const kept = await Promise.all(ids.map(isKept)); if (kept.every(Boolean)) start(); })();
  return { ready: () => (done ? Promise.resolve() : waiting), isReady: () => done, onReady: (fn) => (done ? fn() : fns.push(fn)) };
}
