// AVIF converter: encoding AVIF needs a WebAssembly encoder (browsers cannot write AVIF from a canvas).
// The encoder (@jsquash/avif, Apache-2.0) is loaded with import() only when a file is converted.
export const AVIF_DEFAULTS = { quality: 60, qualityAlpha: -1, denoiseLevel: 0, tileRowsLog2: 0, tileColsLog2: 0, speed: 6, subsample: 1, chromaDeltaQ: false, sharpness: 0, tune: 0, enableSharpYUV: false, bitDepth: 8, lossless: false };


/** Fast to slow: speed 0 is slowest and smallest, 10 fastest. Slider 1..3. */
export const EFFORT = [{ id: 'fast', label: 'Fast', speed: 9 }, { id: 'balanced', label: 'Balanced', speed: 6 }, { id: 'small', label: 'Smallest file', speed: 3 }] as const;

let enc: Promise<{ encode: (px: Uint8Array, w: number, h: number, o: unknown) => { buffer: ArrayBuffer } | null }> | null = null;
/** Start the single-thread encoder (no SharedArrayBuffer needed, so it works on any page). */
export async function loadEncoder(wasmUrl?: string) {
  if (!enc) {
    enc = (async () => {
      const [{ initEmscriptenModule }, mod] = await Promise.all([import('@jsquash/avif/utils.js'), import('@jsquash/avif/codec/enc/avif_enc.js')]);
      return (await initEmscriptenModule(mod.default as never, undefined, wasmUrl ? { locateFile: () => wasmUrl } : {})) as never;
    })();
    enc.catch(() => { enc = null; });
  }
  return enc;
}

/** Encode RGBA pixels to AVIF. Returns bytes, or throws a plain-English error. */
export async function encodeAvif(img: ImageData, quality: number, speed: number, lossless = false, wasmUrl?: string): Promise<Uint8Array> {
  const m = await loadEncoder(wasmUrl);
  const opts = { ...AVIF_DEFAULTS, quality: lossless ? 100 : Math.max(1, Math.min(100, Math.round(quality))), speed, lossless, subsample: lossless ? 3 : 1 };
  const out = m.encode(new Uint8Array(img.data.buffer, img.data.byteOffset, img.data.byteLength), img.width, img.height, opts);
  if (!out) throw new Error('The AVIF encoder could not make this picture. Try a smaller one.');
  return new Uint8Array(out.buffer);
}

/** Does the file start like an AVIF (an "ftyp" box with brand avif or avis)? */
export function isAvifBytes(head: Uint8Array): boolean {
  if (head.length < 12) return false;
  const s = String.fromCharCode(...head.slice(4, 12));
  return s.startsWith('ftyp') && /avi[fs]/.test(String.fromCharCode(...head.slice(8, Math.min(head.length, 32))));
}
export const savedText = (before: number, after: number) => {
  if (!before || !after) return '';
  const p = Math.round((1 - after / before) * 100);
  return p >= 0 ? `${p}% smaller` : `${-p}% bigger`;
};
