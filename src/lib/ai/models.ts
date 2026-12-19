// On-device AI models for fibub tools. Every model is an open, published file that fibub serves itself under
// /models/ (never a third-party host). The page downloads it once, after the visitor presses a button that shows its
// size, and keeps it in this browser (Cache Storage "fibub-models-v1") so later visits and offline use need no
// download. The visitor's photos, videos and sound are never sent anywhere: the model runs on their own device.
//
//   const bytes = await loadModel('selfie', (done, total) => bar.value = done / total);
//
// Big models are split into parts under 25 MB (Cloudflare's file limit) and joined here.

export type ModelId =
  | 'mp-wasm' | 'selfie' | 'selfie-multi' | 'face-detect' | 'face-mesh' | 'magic-touch' | 'pose' | 'deeplab';

export interface ModelInfo {
  id: ModelId;
  /** Shown to the visitor. */
  name: string;
  /** Files that make up the model (joined in order when there are several parts). */
  files: string[];
  bytes: number;
  /** The files are separate (a runtime), not parts of one model: kept, but not joined. */
  separate?: boolean;
  licence: string;
  credit: string;
}

const MP = '/models/mp/v1/';
export const MP_WASM = '/models/mediapipe/v1.5.0';

export const MODELS: Record<ModelId, ModelInfo> = {
  'mp-wasm': { id: 'mp-wasm', name: 'MediaPipe runtime', files: [MP_WASM + '/vision_wasm_internal.js', MP_WASM + '/vision_wasm_internal.wasm'], bytes: 14139159, separate: true, licence: 'Apache-2.0', credit: 'MediaPipe Tasks Vision 1.5.0 by Google' },
  selfie: { id: 'selfie', name: 'Person cut-out (fast)', files: [MP + 'selfie_segmenter.tflite'], bytes: 249537, licence: 'Apache-2.0', credit: 'MediaPipe Selfie Segmenter by Google' },
  'selfie-multi': { id: 'selfie-multi', name: 'Person, hair, skin and clothes', files: [MP + 'selfie_multiclass_256x256.tflite'], bytes: 16371837, licence: 'Apache-2.0', credit: 'MediaPipe Selfie Multiclass Segmenter by Google' },
  'face-detect': { id: 'face-detect', name: 'Face finder', files: [MP + 'blaze_face_short_range.tflite'], bytes: 229746, licence: 'Apache-2.0', credit: 'MediaPipe BlazeFace (short range) by Google' },
  'face-mesh': { id: 'face-mesh', name: 'Face points', files: [MP + 'face_landmarker.task'], bytes: 3758596, licence: 'Apache-2.0', credit: 'MediaPipe Face Landmarker by Google' },
  'magic-touch': { id: 'magic-touch', name: 'Tap to select an object', files: [MP + 'interactive_segmentation.task.part0', MP + 'interactive_segmentation.task.part1'], bytes: 30525312, licence: 'Apache-2.0', credit: 'MediaPipe Interactive Segmenter v2 (MagicTouch, int8) by Google' },
  pose: { id: 'pose', name: 'Body points', files: [MP + 'pose_landmarker_lite.task'], bytes: 5777746, licence: 'Apache-2.0', credit: 'MediaPipe Pose Landmarker (lite) by Google' },
  deeplab: { id: 'deeplab', name: 'Everyday objects', files: [MP + 'deeplab_v3.tflite'], bytes: 2780176, licence: 'Apache-2.0', credit: 'DeepLab v3 (MediaPipe build) by Google' },
};

const CACHE = 'fibub-models-v1';
const hasCaches = () => typeof caches !== 'undefined';

/** Bytes still to download for these models (0 when all are kept in this browser). */
export async function toDownload(ids: ModelId[]): Promise<number> {
  let n = 0;
  for (const id of ids) if (!(await isKept(id))) n += MODELS[id].bytes;
  return n;
}

export async function isKept(id: ModelId): Promise<boolean> {
  if (!hasCaches()) return false;
  try {
    const c = await caches.open(CACHE);
    for (const f of MODELS[id].files) if (!(await c.match(f))) return false;
    return true;
  } catch { return false; }
}

/** Remove every kept model from this browser. */
export async function forgetModels(): Promise<void> {
  if (hasCaches()) await caches.delete(CACHE);
}

/** Total size of models kept in this browser. */
export async function keptBytes(): Promise<number> {
  if (!hasCaches()) return 0;
  let n = 0;
  for (const m of Object.values(MODELS)) if (await isKept(m.id)) n += m.bytes;
  return n;
}

async function fetchFile(url: string, onBytes: (n: number) => void): Promise<Uint8Array> {
  const cache = hasCaches() ? await caches.open(CACHE).catch(() => null) : null;
  const hit = cache ? await cache.match(url) : undefined;
  if (hit) { const b = new Uint8Array(await hit.arrayBuffer()); onBytes(b.length); return b; }
  const res = await fetch(url);
  if (!res.ok || !res.body) throw new Error(`The model file could not be downloaded (${res.status}). Check the connection and try again.`);
  const reader = res.body.getReader(), parts: Uint8Array[] = [];
  let got = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    parts.push(value); got += value.length; onBytes(value.length);
  }
  const out = new Uint8Array(got);
  let at = 0; for (const p of parts) { out.set(p, at); at += p.length; }
  if (cache) await cache.put(url, new Response(out.slice(), { headers: { 'Content-Type': 'application/octet-stream' } })).catch(() => {});
  return out;
}

const loaded = new Map<ModelId, Promise<Uint8Array>>();

/** The model's bytes, from this browser's copy or downloaded once from fibub. */
export function loadModel(id: ModelId, onProgress?: (done: number, total: number) => void): Promise<Uint8Array> {
  const have = loaded.get(id);
  if (have) return have;
  const m = MODELS[id];
  let done = 0;
  const p = (async () => {
    const bufs: Uint8Array[] = [];
    for (const f of m.files) bufs.push(await fetchFile(f, (n) => { done += n; onProgress?.(Math.min(done, m.bytes), m.bytes); }));
    if (bufs.length === 1 || m.separate) return bufs[bufs.length - 1];
    const total = bufs.reduce((s, b) => s + b.length, 0), out = new Uint8Array(total);
    let at = 0; for (const b of bufs) { out.set(b, at); at += b.length; }
    return out;
  })();
  loaded.set(id, p);
  p.catch(() => loaded.delete(id));
  return p;
}

/** Load several models with one progress figure (0 to 1). */
export async function loadModels(ids: ModelId[], onProgress?: (p: number) => void): Promise<Uint8Array[]> {
  const total = ids.reduce((s, id) => s + MODELS[id].bytes, 0) || 1;
  const done = new Map<ModelId, number>();
  return Promise.all(ids.map((id) => loadModel(id, (d) => { done.set(id, d); onProgress?.([...done.values()].reduce((a, b) => a + b, 0) / total); })));
}

export const mb = (bytes: number) => (bytes / 1048576 < 10 ? (bytes / 1048576).toFixed(1) : Math.round(bytes / 1048576).toString()) + ' MB';
