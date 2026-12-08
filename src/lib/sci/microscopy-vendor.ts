// Entry point for the vendor microscopy files (Nikon ND2, Leica LIF); `loadFile` loads this only when such a file is opened.
import { blobSource, type MicroImage, type ReadOpts } from './microscopy-common.ts';
import { readNd2 } from './microscopy-nd2.ts';
import { readLif, listLifImages } from './microscopy-lif.ts';

export const isVendorFile = (name: string) => /\.(nd2|lif)$/i.test(name);

export async function readVendor(f: Blob & { name?: string }, base: string, maxSamples: number, opts: ReadOpts = {}): Promise<MicroImage> {
  const src = blobSource(f);
  return /\.nd2$/i.test(f.name ?? '') ? readNd2(src, maxSamples, base, opts) : readLif(src, maxSamples, base, opts);
}

/** The images (LIF) or stage positions (ND2) a file holds, in the order `opts.series` counts them. One entry for a plain file. */
export async function listVendorImages(f: Blob & { name?: string }): Promise<string[]> {
  const src = blobSource(f);
  if (/\.lif$/i.test(f.name ?? '')) return listLifImages(src);
  return (await readNd2(src, 1, 'x', { headerOnly: true })).images ?? [];
}
