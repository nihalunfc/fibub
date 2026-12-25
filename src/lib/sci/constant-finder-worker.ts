// Runs the constant finder off the page's main thread (searches at 100+ digits take a second or two).
import { identify, searchUserBasis, constantDigits, presetDigits, CfError } from './constant-finder.ts';

type Msg = { id: number; kind: 'identify'; text: string; maxDegree: number } | { id: number; kind: 'basis'; text: string; basis: string; one: boolean; method: 'pslq' | 'lll' | 'both' } | { id: number; kind: 'constant'; name: string; digits: number } | { id: number; kind: 'preset'; name: string; digits: number };
self.onmessage = (e: MessageEvent<Msg>) => {
  const m = e.data, post = (x: object) => (self as unknown as Worker).postMessage({ id: m.id, ...x });
  try {
    if (m.kind === 'identify') post({ ok: true, kind: 'identify', out: identify(m.text, { maxDegree: m.maxDegree, budgetMs: 40000, onProgress: (s) => post({ progress: s }) }) });
    else if (m.kind === 'basis') post({ ok: true, kind: 'basis', out: searchUserBasis(m.text, m.basis, m.one, m.method) });
    else if (m.kind === 'constant') post({ ok: true, kind: 'text', out: constantDigits(m.name, m.digits) });
    else post({ ok: true, kind: 'text', out: presetDigits(m.name, m.digits) });
  } catch (err) {
    post({ ok: false, error: err instanceof CfError ? err.message : 'That was too much for the finder. Try fewer digits.' });
  }
};
