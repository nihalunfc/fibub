// Pixel conversion for the grayscale PDF tool. Plain TypeScript, no DOM.
// Luma weights are ITU-R BT.601 (0.299 R + 0.587 G + 0.114 B), the usual choice for "make it gray".

/** Turn RGBA pixels into gray in place. With threshold above 0, each pixel becomes pure black (0) or white (255):
 * gray values at or above the threshold go white. Alpha is set to fully opaque. Returns the same array. */
export function grayInPlace(data: Uint8ClampedArray | Uint8Array, threshold = 0) {
  for (let i = 0; i < data.length; i += 4) {
    let y = Math.round(0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2]);
    if (threshold > 0) y = y >= threshold ? 255 : 0;
    data[i] = data[i + 1] = data[i + 2] = y; data[i + 3] = 255;
  }
  return data;
}
/** Scale to render a page at a DPI, held back so one page stays under maxPixels (phones have limits). */
export function renderScale(wPt: number, hPt: number, dpi: number, maxPixels = 16_000_000) {
  let s = dpi / 72;
  const px = wPt * hPt * s * s;
  if (px > maxPixels) s *= Math.sqrt(maxPixels / px);
  return s;
}
export const sizeText = (bytes: number) => (bytes >= 1048576 ? `${(bytes / 1048576).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`);
