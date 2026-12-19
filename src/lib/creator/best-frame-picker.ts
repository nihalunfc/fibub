// Scoring for "Best frame" (#T2340): how sharp, how well lit, and (from the face models) how good the face looks in each
// sampled video frame, then the best ten spread across the video. Plain TypeScript with no DOM.

/** Variance of the Laplacian of brightness (the usual sharpness measure): higher is sharper. `gray` is 0 to 255. */
export function laplacianVariance(gray: Float32Array, w: number, h: number): number {
  if (w < 3 || h < 3) return 0;
  let s = 0, s2 = 0, n = 0;
  for (let y = 1; y < h - 1; y++) for (let x = 1; x < w - 1; x++) {
    const i = y * w + x, v = gray[i - 1] + gray[i + 1] + gray[i - w] + gray[i + w] - 4 * gray[i];
    s += v; s2 += v * v; n++;
  }
  const m = s / n;
  return s2 / n - m * m;
}

/** Brightness (0 to 255) of RGBA pixels. */
export function grayOf(rgba: Uint8ClampedArray | Uint8Array): Float32Array {
  const n = rgba.length / 4, g = new Float32Array(n);
  for (let i = 0; i < n; i++) g[i] = 0.299 * rgba[i * 4] + 0.587 * rgba[i * 4 + 1] + 0.114 * rgba[i * 4 + 2];
  return g;
}

/** Mean brightness and contrast (standard deviation) of 0 to 255 values, and the share of nearly black or nearly white pixels. */
export function exposureOf(gray: Float32Array) {
  let s = 0, s2 = 0, clip = 0;
  for (const v of gray) { s += v; s2 += v * v; if (v < 8 || v > 247) clip++; }
  const n = gray.length || 1, mean = s / n;
  return { mean, contrast: Math.sqrt(Math.max(0, s2 / n - mean * mean)), clipped: clip / n };
}

export type Metrics = {
  t: number;
  sharp: number;
  mean: number; contrast: number; clipped: number;
  /** The biggest face's share of the picture area (0 when none). */
  face: number;
  /** 0 to 1 each, only when a face was found. */
  eyesOpen?: number; smile?: number;
};
export type Scored = Metrics & { score: number; parts: Record<string, number>; why: string[] };

const clamp01 = (v: number) => (v < 0 ? 0 : v > 1 ? 1 : v);

/** Eyes open (1 - the larger blink score) and smile (mean of the two mouth-smile scores) from face expression scores. */
export function expressionOf(blend: Record<string, number>) {
  const blink = Math.max(blend.eyeBlinkLeft ?? 0, blend.eyeBlinkRight ?? 0);
  return { eyesOpen: clamp01(1 - blink), smile: clamp01(((blend.mouthSmileLeft ?? 0) + (blend.mouthSmileRight ?? 0)) / 2) };
}

/**
 * Score every frame (0 to 100). With faces in the video, weights are sharpness 35, face size 20, eyes 15, smile 10, light 20;
 * without any face: sharpness 60, light 40. `mode` 'faces' or 'any' forces one of them; 'auto' picks by whether a face was seen.
 */
export function scoreFrames(ms: Metrics[], mode: 'auto' | 'faces' | 'any' = 'auto'): Scored[] {
  if (!ms.length) return [];
  const sorted = ms.map((m) => m.sharp).sort((a, b) => a - b), ref = Math.max(1e-6, sorted[Math.floor(sorted.length * 0.95)]);
  const anyFace = ms.some((m) => m.face > 0.01), useFaces = mode === 'faces' || (mode === 'auto' && anyFace);
  return ms.map((m) => {
    const sharp = clamp01(m.sharp / ref);
    // Good light: mean near 110 to 150, real contrast, few blown or black pixels.
    const light = clamp01(1 - Math.abs(m.mean - 130) / 110) * 0.45 + clamp01(m.contrast / 55) * 0.35 + clamp01(1 - m.clipped * 4) * 0.2;
    // Face size: best when it fills 6 to 30% of the picture.
    const face = m.face <= 0.005 ? 0 : clamp01(m.face / 0.06) * clamp01(1 - Math.max(0, m.face - 0.3) / 0.4);
    const eyes = m.eyesOpen ?? 0, smile = m.smile ?? 0;
    const parts = { sharp, light, face, eyes, smile };
    const total = useFaces ? sharp * 35 + face * 20 + (m.face > 0.005 ? eyes : 0) * 15 + (m.face > 0.005 ? smile : 0) * 10 + light * 20 : sharp * 60 + light * 40;
    const why: string[] = [];
    if (sharp > 0.8) why.push('very sharp'); else if (sharp < 0.35) why.push('soft or blurry');
    if (useFaces) {
      if (m.face > 0.005) { why.push(`face fills ${Math.round(m.face * 100)}%`); if (eyes > 0.7) why.push('eyes open'); else if (m.eyesOpen !== undefined && eyes < 0.5) why.push('eyes may be closed'); if (smile > 0.45) why.push('smiling'); }
      else why.push('no face');
    }
    if (light > 0.75) why.push('well lit'); else if (m.mean < 70) why.push('dark'); else if (m.mean > 200) why.push('very bright');
    return { ...m, score: Math.round(total), parts, why };
  });
}

/** The best `count` frames, at least `gap` seconds apart (so you get ten different moments, not ten neighbours). */
export function topFrames(scored: Scored[], count = 10, gap = 1): Scored[] {
  const order = scored.slice().sort((a, b) => b.score - a.score || a.t - b.t), out: Scored[] = [];
  for (const s of order) { if (out.length >= count) break; if (out.every((o) => Math.abs(o.t - s.t) >= gap)) out.push(s); }
  return out;
}
