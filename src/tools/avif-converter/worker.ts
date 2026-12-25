// Encodes AVIF off the page, so the page never freezes. Messages in: { id, width, height, data, quality, speed, lossless }.
import wasmUrl from '@jsquash/avif/codec/enc/avif_enc.wasm?url';
import { encodeAvif } from '../../lib/creator/avif-converter';

self.onmessage = async (e: MessageEvent) => {
  const { id, width, height, data, quality, speed, lossless } = e.data;
  try {
    const img = new ImageData(new Uint8ClampedArray(data), width, height);
    const bytes = await encodeAvif(img, quality, speed, lossless, wasmUrl);
    (self as unknown as Worker).postMessage({ id, bytes }, [bytes.buffer]);
  } catch (err) {
    (self as unknown as Worker).postMessage({ id, error: (err as Error).message || 'The AVIF encoder failed.' });
  }
};
