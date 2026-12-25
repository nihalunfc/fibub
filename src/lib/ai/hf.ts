// On-device AI with Transformers.js (Hugging Face, Apache-2.0) on ONNX Runtime Web (Microsoft, MIT), for models that
// MediaPipe does not cover: Whisper speech to text, Depth Anything, Swin2SR upscaling, AnimeGAN.
//
// Everything the library loads comes from fibub itself: models from /models/hf/<name>/, the runtime from
// /models/ort/. Remote model hosts are switched off, and the fetch it is given refuses any other address, so a
// visitor's sound, photos or text can never be sent anywhere. Files come from the same browser copy that the
// ModelGate box downloads (Cache Storage "fibub-models-v1", src/lib/ai/models.ts), and split files are joined here.
//
//   const t = await hf();
//   const asr = await t.pipeline('automatic-speech-recognition', 'whisper-tiny_timestamped', whisperOptions());
import { ORT, getFile } from './models';

type HF = typeof import('@huggingface/transformers');

const TYPES: Record<string, string> = { json: 'application/json', onnx: 'application/octet-stream', mjs: 'text/javascript' };

/** The only fetch the library gets: fibub's own /models/ files, nothing else. */
async function fibubFetch(input: string | URL | Request, init?: RequestInit): Promise<Response> {
  const raw = typeof input === 'string' ? input : input instanceof URL ? input.href : input.url;
  const url = new URL(raw, location.href);
  if (url.origin !== location.origin || !url.pathname.startsWith('/models/')) {
    throw new Error('fibub AI tools only load files from fibub itself.');
  }
  const bytes = await getFile(url.pathname);
  if (!bytes) return new Response(null, { status: 404 });
  const type = TYPES[url.pathname.split('.').pop() || ''] || 'application/octet-stream';
  const range = new Headers(init?.headers).get('Range');
  const m = range && /bytes=(\d+)-(\d*)/.exec(range);
  if (m) {
    const a = +m[1], b = m[2] ? Math.min(+m[2], bytes.length - 1) : bytes.length - 1;
    return new Response(bytes.slice(a, b + 1), { status: 206, headers: { 'Content-Type': type, 'Content-Length': String(b - a + 1), 'Content-Range': `bytes ${a}-${b}/${bytes.length}` } });
  }
  return new Response(bytes, { status: 200, headers: { 'Content-Type': type, 'Content-Length': String(bytes.length) } });
}

let lib: Promise<HF> | null = null;

/** Transformers.js, set up to use only fibub's files. Load the models first with the ModelGate box. */
export function hf(): Promise<HF> {
  return (lib ??= (async () => {
    const t = await import('@huggingface/transformers');
    const { env } = t;
    env.allowRemoteModels = false;
    env.allowLocalModels = true;
    env.localModelPath = '/models/hf/';
    env.useBrowserCache = false;
    env.useCustomCache = false;
    env.useWasmCache = false;
    env.fetch = fibubFetch as typeof env.fetch;
    const wasm = env.backends.onnx.wasm!;
    wasm.wasmPaths = location.origin + ORT;
    const bin = await getFile(ORT + 'ort-wasm-simd-threaded.asyncify.wasm');
    if (!bin) throw new Error('The AI runtime could not be loaded. Check the connection and try again.');
    wasm.wasmBinary = bin.buffer as ArrayBuffer;
    wasm.proxy = false;
    if (!globalThis.crossOriginIsolated) wasm.numThreads = 1;
    return t;
  })().catch((e) => { lib = null; throw e; }));
}

/** WebGPU when this browser has it (much faster), otherwise the CPU. */
export async function device(): Promise<'webgpu' | 'wasm'> {
  try {
    const gpu = (navigator as Navigator & { gpu?: { requestAdapter(): Promise<unknown> } }).gpu;
    if (gpu && (await gpu.requestAdapter())) return 'webgpu';
  } catch { /* no GPU */ }
  return 'wasm';
}

/** Options for the quantized Whisper builds fibub serves. */
export const whisperDtype = { encoder_model: 'q8', decoder_model_merged: 'q8' } as const;

/** Turn any audio or video file into 16 kHz mono samples, the input Whisper expects. */
export async function audio16k(file: Blob): Promise<Float32Array> {
  const buf = await file.arrayBuffer();
  const ctx = new OfflineAudioContext(1, 1, 16000);
  const decoded = await ctx.decodeAudioData(buf);
  const len = Math.ceil(decoded.duration * 16000);
  const off = new OfflineAudioContext(1, Math.max(1, len), 16000);
  const src = off.createBufferSource();
  src.buffer = decoded; src.connect(off.destination); src.start();
  const out = await off.startRendering();
  return out.getChannelData(0);
}

export interface Word { text: string; start: number; end: number }

/** Speech to text with a time for every word, run on this device. */
export async function transcribe(
  samples: Float32Array,
  opts: { model: 'whisper-tiny' | 'whisper-base'; language?: string; onStatus?: (s: string) => void },
): Promise<{ text: string; words: Word[] }> {
  const t = await hf();
  opts.onStatus?.('Starting the speech model…');
  const dev = await device();
  const asr = await t.pipeline('automatic-speech-recognition', opts.model === 'whisper-base' ? 'whisper-base_timestamped' : 'whisper-tiny_timestamped', {
    dtype: whisperDtype, device: dev,
  }).catch(() => t.pipeline('automatic-speech-recognition', opts.model === 'whisper-base' ? 'whisper-base_timestamped' : 'whisper-tiny_timestamped', { dtype: whisperDtype, device: 'wasm' }));
  opts.onStatus?.(`Listening on this device (${dev === 'webgpu' ? 'graphics chip' : 'processor'})… long files take a while.`);
  const lang = opts.language && opts.language !== 'auto' ? opts.language : undefined;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const r: any = await (asr as any)(samples, { return_timestamps: 'word', chunk_length_s: 30, stride_length_s: 5, ...(lang ? { language: lang, task: 'transcribe' } : {}) });
  const words: Word[] = (r.chunks || []).map((c: { text: string; timestamp: [number, number | null] }) => ({
    text: c.text.trim(), start: c.timestamp[0], end: c.timestamp[1] ?? c.timestamp[0] + 0.3,
  })).filter((w: Word) => w.text);
  await (asr as unknown as { dispose?: () => Promise<void> }).dispose?.();
  return { text: String(r.text || '').trim(), words };
}
