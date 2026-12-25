// Batch editor: one recipe (look, adjustments, size, format) for many photos.
import { DEFAULTS, RANGES, withPreset, applyAll } from '../gaps/photo-editor.ts';
import type { Params } from '../gaps/photo-editor.ts';
import { applyLut, lookLut } from './photo-lut.ts';
export type Recipe = {
  preset: string;           // id from the photo editor presets, or 'original'
  look: string;             // id from photo-lut LOOKS, or 'original'
  lookAmount: number;       // 0..100
  adjust: { exposure: number; contrast: number; saturation: number; warmth: number; sharpen: number };
  longEdge: number;         // 0 = keep size
  format: 'image/jpeg' | 'image/png' | 'image/webp';
  quality: number;          // 40..100
  rename: string;           // pattern with {name} {n} {date}
};
export const defaultRecipe = (): Recipe => ({ preset: 'original', look: 'none', lookAmount: 100, adjust: { exposure: 0, contrast: 0, saturation: 0, warmth: 0, sharpen: 0 }, longEdge: 0, format: 'image/jpeg', quality: 90, rename: '{name}-edited' });
/** Size after limiting the long edge. Never enlarges. */
export function sizeFor(w: number, h: number, longEdge: number): { w: number; h: number } {
  if (!longEdge || Math.max(w, h) <= longEdge) return { w, h };
  const k = longEdge / Math.max(w, h);
  return { w: Math.max(1, Math.round(w * k)), h: Math.max(1, Math.round(h * k)) };
}
export const recipeIsEmpty = (r: Recipe) => r.preset === 'original' && r.look === 'none' && Object.values(r.adjust).every((v) => v === 0) && !r.longEdge;
export const extOf = (mime: string) => (mime === 'image/png' ? 'png' : mime === 'image/webp' ? 'webp' : 'jpg');

/** The photo editor's settings for a recipe: the chosen filter plus the sliders added on top, kept inside each slider's range. */
export function toParams(r: Recipe): Params {
  const p: Params = { ...DEFAULTS, ...withPreset(r.preset) };
  for (const k of Object.keys(r.adjust) as (keyof Recipe['adjust'])[]) { const [lo, hi] = RANGES[k]; p[k] = Math.max(lo, Math.min(hi, p[k] + r.adjust[k])); }
  return p;
}
const lutCache = new Map<string, ReturnType<typeof lookLut>>();
/** Run the whole recipe on RGBA pixels in place (adjustments first, then the look). */
export function processPixels(d: Uint8ClampedArray, w: number, h: number, r: Recipe): void {
  applyAll(d, w, h, toParams(r));
  if (r.look !== 'none' && r.lookAmount > 0) { if (!lutCache.has(r.look)) lutCache.set(r.look, lookLut(r.look, 33)); applyLut(d, lutCache.get(r.look)!, r.lookAmount / 100); }
}
