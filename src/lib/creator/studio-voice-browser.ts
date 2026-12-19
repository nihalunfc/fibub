// Page side of Studio voice (#T2364) and Clean sound (#T2327): get a file's sound onto this device's memory and run the chain.
import { decodeFile } from '../audio/browser.ts';
import type { Sound } from '../audio/pcm.ts';
import type { VoiceOptions, VoiceReport } from './studio-voice.ts';

const VIDEO = /\.(mp4|mov|m4v|webm|mkv)$/i;

/** The sound of an audio or video file as sample arrays. Videos are read with mediabunny, with the browser's own decoder as the fall-back. */
export async function openSound(f: File): Promise<Sound> {
  if (f.type.startsWith('video/') || VIDEO.test(f.name)) {
    try {
      const M = await import('mediabunny');
      const input = new M.Input({ source: new M.BlobSource(f), formats: M.ALL_FORMATS });
      const a = await input.getPrimaryAudioTrack();
      if (!a) throw new Error('no-audio');
      const sink = new M.AudioBufferSink(a), parts: AudioBuffer[] = [];
      for await (const { buffer } of sink.buffers()) parts.push(buffer);
      if (!parts.length) throw new Error('no-audio');
      const rate = parts[0].sampleRate, nch = Math.min(2, parts[0].numberOfChannels), total = parts.reduce((s, b) => s + b.length, 0);
      const chans = Array.from({ length: nch }, () => new Float32Array(total));
      let at = 0; for (const b of parts) { for (let c = 0; c < nch; c++) chans[c].set(b.getChannelData(c), at); at += b.length; }
      return { rate, chans };
    } catch (e) { if ((e as Error).message === 'no-audio') throw e; }
  }
  return decodeFile(f);
}

/** Run the chain in a worker. `onStep` receives plain labels. Returns the cleaned sound and a report. */
export function runChain(s: Sound, opts: VoiceOptions, onStep: (t: string) => void): { promise: Promise<{ sound: Sound; report: VoiceReport }>; cancel: () => void } {
  const w = new Worker(new URL('./studio-voice-worker.ts', import.meta.url), { type: 'module' });
  const promise = new Promise<{ sound: Sound; report: VoiceReport }>((res, rej) => {
    w.onmessage = (e) => {
      const m = e.data;
      if (m.step) onStep(m.step);
      else if (m.error) { w.terminate(); rej(new Error(m.error)); }
      else if (m.done) { w.terminate(); res({ sound: { rate: s.rate, chans: m.chans }, report: m.report }); }
    };
    w.onerror = (e) => { w.terminate(); rej(new Error(e.message || 'worker')); };
    w.postMessage({ chans: s.chans.map((c) => c.slice()), rate: s.rate, opts });
  });
  return { promise, cancel: () => { w.terminate(); } };
}
