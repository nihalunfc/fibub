// MediaPipe vision models (Apache-2.0, credited in NOTICE) running on this device: cut a person out, find faces and
// face points, select an object with a tap, find body points. The runtime and every model are served by fibub itself
// (public/models/), never Google's CDN, and the picture never leaves the device.
//
//   const seg = await personSegmenter('fast', onProgress);
//   const mask = seg.mask(canvas);            // Float32Array, 1 = person, at the picture's size
import { MODELS, MP_WASM, loadModel, loadModels, type ModelId } from './models';

type MP = typeof import('@mediapipe/tasks-vision');
let mpMod: Promise<MP> | null = null;
const mp = () => (mpMod ??= import('@mediapipe/tasks-vision'));

const FILESET = { wasmLoaderPath: MP_WASM + '/vision_wasm_internal.js', wasmBinaryPath: MP_WASM + '/vision_wasm_internal.wasm', crossOriginStorage: false as const };

/** Try the graphics card first (fast), then the processor. */
async function make<T>(create: (delegate: 'GPU' | 'CPU') => Promise<T>): Promise<T> {
  try { return await create('GPU'); } catch { return create('CPU'); }
}

type Src = HTMLCanvasElement | OffscreenCanvas | HTMLImageElement | HTMLVideoElement | ImageBitmap | ImageData;

export type Mask = { data: Float32Array; width: number; height: number };

/** Runtime + models with one progress figure; the runtime is downloaded only the first time. */
async function prepare(ids: ModelId[], onProgress?: (p: number) => void) {
  const bufs = await loadModels(['mp-wasm', ...ids], onProgress);
  return bufs.slice(1);
}

export const visionBytes = (ids: ModelId[]) => ['mp-wasm' as ModelId, ...ids].reduce((s, id) => s + MODELS[id].bytes, 0);

function maskOf(m: { getAsFloat32Array(): Float32Array; width: number; height: number }): Mask {
  return { data: m.getAsFloat32Array().slice(), width: m.width, height: m.height };
}

export type PersonSegmenter = {
  /** Chance (0 to 1) that each pixel is part of a person, at the model's size (resize with sampleMask). */
  mask(src: Src, timeMs?: number): Mask;
  /** With 'detail': separate hair, face skin, body skin and clothes masks too. */
  parts?(src: Src): { hair: Mask; faceSkin: Mask; bodySkin: Mask; clothes: Mask; person: Mask };
  close(): void;
};

/** 'fast' is tiny (0.25 MB) and made for video; 'detail' (16 MB) is sharper and also finds hair, skin and clothes. */
export async function personSegmenter(kind: 'fast' | 'detail', onProgress?: (p: number) => void, video = false): Promise<PersonSegmenter> {
  const id: ModelId = kind === 'fast' ? 'selfie' : 'selfie-multi';
  const [buf] = await prepare([id], onProgress);
  const { ImageSegmenter } = await mp();
  const seg = await make((delegate) => ImageSegmenter.createFromOptions(FILESET, {
    baseOptions: { modelAssetBuffer: buf, delegate }, runningMode: video ? 'VIDEO' : 'IMAGE', outputConfidenceMasks: true, outputCategoryMask: false,
  }));
  const run = (src: Src, t?: number) => (video ? seg.segmentForVideo(src as never, t ?? performance.now()) : seg.segment(src as never));
  return {
    mask(src, t) {
      const r = run(src, t), ms = r.confidenceMasks!;
      let out: Mask;
      if (kind === 'fast') out = maskOf(ms[0]);
      else {
        // Multiclass: 0 background, 1 hair, 2 body skin, 3 face skin, 4 clothes, 5 others (accessories). Person = 1 - background.
        const bg = maskOf(ms[0]); for (let i = 0; i < bg.data.length; i++) bg.data[i] = 1 - bg.data[i];
        out = bg;
      }
      r.close();
      return out;
    },
    parts: kind === 'detail' ? (src) => {
      const r = run(src), ms = r.confidenceMasks!;
      const person = maskOf(ms[0]); for (let i = 0; i < person.data.length; i++) person.data[i] = 1 - person.data[i];
      const o = { person, hair: maskOf(ms[1]), bodySkin: maskOf(ms[2]), faceSkin: maskOf(ms[3]), clothes: maskOf(ms[4]) };
      r.close();
      return o;
    } : undefined,
    close: () => seg.close(),
  };
}

export type Face = { x: number; y: number; width: number; height: number; score: number; keypoints: { x: number; y: number }[] };

/** Finds faces (boxes in pixels of the source). Short range: faces within about 2 m of the camera, the usual for phone videos. */
export async function faceFinder(onProgress?: (p: number) => void, video = false, minScore = 0.5) {
  const [buf] = await prepare(['face-detect'], onProgress);
  const { FaceDetector } = await mp();
  const det = await make((delegate) => FaceDetector.createFromOptions(FILESET, { baseOptions: { modelAssetBuffer: buf, delegate }, runningMode: video ? 'VIDEO' : 'IMAGE', minDetectionConfidence: minScore }));
  return {
    find(src: Src, w: number, h: number, t?: number): Face[] {
      const r = video ? det.detectForVideo(src as never, t ?? performance.now()) : det.detect(src as never);
      return r.detections.map((d) => ({
        x: d.boundingBox!.originX, y: d.boundingBox!.originY, width: d.boundingBox!.width, height: d.boundingBox!.height,
        score: d.categories[0]?.score ?? 0, keypoints: (d.keypoints ?? []).map((k) => ({ x: k.x * w, y: k.y * h })),
      }));
    },
    close: () => det.close(),
  };
}

export type FacePoints = { points: { x: number; y: number; z: number }[]; blend: Record<string, number> };

/** 478 face points per face (normalised 0 to 1) plus expression scores such as eyeBlinkLeft and mouthSmileLeft. */
export async function facePoints(onProgress?: (p: number) => void, video = false, faces = 4) {
  const [buf] = await prepare(['face-mesh'], onProgress);
  const { FaceLandmarker } = await mp();
  const lm = await make((delegate) => FaceLandmarker.createFromOptions(FILESET, {
    baseOptions: { modelAssetBuffer: buf, delegate }, runningMode: video ? 'VIDEO' : 'IMAGE', numFaces: faces, outputFaceBlendshapes: true,
  }));
  return {
    find(src: Src, t?: number): FacePoints[] {
      const r = video ? lm.detectForVideo(src as never, t ?? performance.now()) : lm.detect(src as never);
      return r.faceLandmarks.map((pts, i) => ({
        points: pts.map((p) => ({ x: p.x, y: p.y, z: p.z })),
        blend: Object.fromEntries((r.faceBlendshapes?.[i]?.categories ?? []).map((c) => [c.categoryName, c.score])),
      }));
    },
    close: () => lm.close(),
  };
}

/**
 * Tap (or several taps) on an object to cut it out. Points are 0 to 1 across and down the picture. The model looks at
 * the picture once (setImage, the slow part), then each set of taps is quick. `add: false` marks a part to leave out.
 */
export async function tapSelector(onProgress?: (p: number) => void) {
  const [buf] = await prepare(['magic-touch'], onProgress);
  const { InteractiveSegmenter } = await mp();
  const POSITIVE = 1, NEGATIVE = 2; // BrushMode in vision.d.ts (not exported as a value by the bundle)
  const seg = await make((delegate) => InteractiveSegmenter.createFromOptions(FILESET, { baseOptions: { modelAssetBuffer: buf, delegate } }));
  let seen: Src | null = null;
  const look = (src: Src) => { if (src !== seen) { seg.setImage(src as never); seen = src; } };
  const run = (points: { x: number; y: number; add?: boolean }[]): Mask => {
    const strokes = points.map((p) => ({ brushMode: p.add === false ? NEGATIVE : POSITIVE, point: [{ x: p.x, y: p.y }], isCompleted: true }));
    const m = seg.segment(strokes as never) as unknown as { width: number; height: number; hasFloat32Array?(): boolean; getAsFloat32Array(): Float32Array; getAsUint8Array(): Uint8Array; close(): void };
    let data: Float32Array;
    try { data = m.getAsFloat32Array().slice(); }
    catch { const u = m.getAsUint8Array(); data = new Float32Array(u.length); for (let i = 0; i < u.length; i++) data[i] = u[i] > 1 ? u[i] / 255 : u[i]; }
    const out = { data, width: m.width, height: m.height };
    m.close?.();
    return out;
  };
  return {
    /** Cut-out for one tap on `src`. */
    select(src: Src, point: { x: number; y: number }): Mask { look(src); return run([point]); },
    /** Cut-out for several taps at once (keep and leave-out points). */
    selectMany(src: Src, points: { x: number; y: number; add?: boolean }[]): Mask { look(src); return run(points); },
    /** Forget the picture (call when a new one is opened into the same canvas). */
    reset() { seen = null; },
    close: () => seg.close(),
  };
}

/** 33 body points per person (normalised 0 to 1) with visibility. */
export async function bodyPoints(onProgress?: (p: number) => void, video = false) {
  const [buf] = await prepare(['pose'], onProgress);
  const { PoseLandmarker } = await mp();
  const lm = await make((delegate) => PoseLandmarker.createFromOptions(FILESET, { baseOptions: { modelAssetBuffer: buf, delegate }, runningMode: video ? 'VIDEO' : 'IMAGE', numPoses: 2 }));
  return {
    find(src: Src, t?: number) {
      const r = video ? lm.detectForVideo(src as never, t ?? performance.now()) : lm.detect(src as never);
      const out = r.landmarks.map((pts) => pts.map((p) => ({ x: p.x, y: p.y, v: p.visibility ?? 1 })));
      r.close?.();
      return out;
    },
    close: () => lm.close(),
  };
}

export { loadModel };
