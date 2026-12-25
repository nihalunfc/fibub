// Web Worker for Studio voice (#T2364) and Clean sound (#T2327): runs the voice chain off the page.
// In: { chans, rate, opts }. Out: { step } while working, then { done, chans, report } or { error }.
import { cleanVoice, type VoiceOptions } from './studio-voice.ts';

self.onmessage = (e: MessageEvent<{ chans: Float32Array[]; rate: number; opts: VoiceOptions }>) => {
  const post = (m: object, t: Transferable[] = []) => (self as unknown as Worker).postMessage(m, t);
  try {
    const r = cleanVoice(e.data.chans, e.data.rate, e.data.opts, (step) => post({ step }));
    post({ done: true, chans: r.chans, report: r.report }, r.chans.map((c) => c.buffer));
  } catch (err) { post({ error: String(err) }); }
};
