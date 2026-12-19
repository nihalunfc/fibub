// Small pieces for Webcam recorder (#T2330) and Prompter recorder (#T2331).
export const RESOLUTIONS = [
  { id: '720', label: '720p (HD, small files)', w: 1280, h: 720 },
  { id: '1080', label: '1080p (Full HD)', w: 1920, h: 1080 },
  { id: '2160', label: '4K (if the camera can)', w: 3840, h: 2160 },
];
/** Orientation-aware size: a phone held upright gives a tall picture, so ask for the sides the other way round. */
export function constraintSize(r: { w: number; h: number }, portrait: boolean) { return portrait ? { width: { ideal: r.h }, height: { ideal: r.w } } : { width: { ideal: r.w }, height: { ideal: r.h } }; }
/** The best recording type this browser can make: MP4 first, then WebM. `supports` is MediaRecorder.isTypeSupported. */
export function pickMime(supports: (t: string) => boolean): { mime: string; ext: 'mp4' | 'webm' } | null {
  for (const m of ['video/mp4;codecs=avc1,mp4a.40.2', 'video/mp4;codecs=avc1.42E01E,mp4a.40.2', 'video/mp4']) if (supports(m)) return { mime: m, ext: 'mp4' };
  for (const m of ['video/webm;codecs=vp9,opus', 'video/webm;codecs=vp8,opus', 'video/webm']) if (supports(m)) return { mime: m, ext: 'webm' };
  return null;
}
/** Meter level 0..1 from the RMS of samples: -60 dB is empty, 0 dB is full. */
export function level(samples: ArrayLike<number>): { db: number; frac: number } {
  let s = 0; for (let i = 0; i < samples.length; i++) s += samples[i] * samples[i];
  const rms = Math.sqrt(s / Math.max(1, samples.length)), db = rms > 1e-6 ? 20 * Math.log10(rms) : -120;
  return { db, frac: Math.min(1, Math.max(0, (db + 60) / 60)) };
}
export const clock = (ms: number) => { const s = Math.floor(ms / 1000); return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`; };
/** Prompter scroll speed in pixels a second for a words-a-minute pace: words per line is about width / (0.55 * fontPx * 5.5 chars). */
export function scrollSpeed(wpm: number, fontPx: number, widthPx: number, lineHeight = 1.4): number {
  const charsPerLine = Math.max(8, widthPx / (0.5 * fontPx)), wordsPerLine = charsPerLine / 6;
  return (wpm / 60 / wordsPerLine) * fontPx * lineHeight;
}
