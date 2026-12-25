// Rules for Upload checker (#T2326): compare a video's details with a platform's limits and say which tool fixes each miss.
export const CHECKED = '2026-12-19';
export type Limits = { maxSec: number; maxMB: number; minRatio: number; maxRatio: number; minShort: number; ideal: number | null; maxFps: number; codecs: string[]; containers: string[] };
export type Platform = { id: string; name: string; limits: Limits; source: string };
export type Details = { duration: number; size: number; width: number; height: number; fps: number; codec: string; container: string };
export type Row = { key: string; label: string; have: string; want: string; status: 'pass' | 'warn' | 'fail'; fix?: { tool: string; text: string } };

export const PLATFORMS: Platform[] = [
  { id: 'tiktok', name: 'TikTok', limits: { maxSec: 600, maxMB: 500, minRatio: 0.5, maxRatio: 1.8, minShort: 720, ideal: 9 / 16, maxFps: 60, codecs: ['H.264', 'H.265'], containers: ['MP4', 'MOV', 'WebM'] },
    source: 'TikTok Help Center, upload video: MP4 or MOV, up to 10 minutes from the app; 9:16 at 720 x 1280 or more recommended. File-size cap varies by device and account, 500 MB is used here as a safe value.' },
  { id: 'reels', name: 'Instagram Reels', limits: { maxSec: 180, maxMB: 4000, minRatio: 0.01, maxRatio: 10, minShort: 720, ideal: 9 / 16, maxFps: 60, codecs: ['H.264', 'H.265'], containers: ['MP4', 'MOV'] },
    source: 'Instagram Help Center, Reels and Meta Business Help Center, Reels specs: up to 3 minutes, 9:16 recommended, 720 px minimum short side, 30 fps recommended, MP4 or MOV with H.264, up to 4 GB.' },
  { id: 'shorts', name: 'YouTube Shorts', limits: { maxSec: 180, maxMB: 262144, minRatio: 0.2, maxRatio: 1, minShort: 0, ideal: 9 / 16, maxFps: 60, codecs: ['H.264', 'H.265', 'VP9', 'AV1'], containers: ['MP4', 'MOV', 'WebM'] },
    source: 'YouTube Help, create YouTube Shorts: up to 3 minutes, square or vertical (taller than wide). General YouTube upload limit of 256 GB used for the file size.' },
  { id: 'stories', name: 'Instagram Stories', limits: { maxSec: 60, maxMB: 4000, minRatio: 0.01, maxRatio: 10, minShort: 720, ideal: 9 / 16, maxFps: 60, codecs: ['H.264', 'H.265'], containers: ['MP4', 'MOV'] },
    source: 'Instagram Help Center, add to your story: video clips are cut into 60-second pieces; 9:16 at 1080 x 1920 recommended; MP4 or MOV.' },
  { id: 'youtube', name: 'YouTube (normal video)', limits: { maxSec: 43200, maxMB: 262144, minRatio: 0.2, maxRatio: 5, minShort: 0, ideal: null, maxFps: 60, codecs: ['H.264', 'H.265', 'VP9', 'AV1'], containers: ['MP4', 'MOV', 'WebM', 'MKV'] },
    source: 'YouTube Help, upload videos: up to 256 GB or 12 hours, whichever is less, in most common formats.' },
];

/** A friendly codec name from a codec string such as avc1.64001f. */
export function codecName(c: string): string {
  const s = c.toLowerCase();
  if (s.startsWith('avc') || s.includes('h264')) return 'H.264';
  if (s.startsWith('hvc') || s.startsWith('hev') || s.includes('h265')) return 'H.265';
  if (s.startsWith('vp09') || s === 'vp9') return 'VP9';
  if (s.startsWith('vp08') || s === 'vp8') return 'VP8';
  if (s.startsWith('av01') || s === 'av1') return 'AV1';
  return c || 'unknown';
}

export function containerName(format: string, mime = ''): string {
  const s = (format + ' ' + mime).toLowerCase();
  if (s.includes('quicktime') || /\bmov\b/.test(s)) return 'MOV';
  if (s.includes('webm')) return 'WebM';
  if (s.includes('matroska') || s.includes('mkv')) return 'MKV';
  if (s.includes('mp4') || s.includes('iso')) return 'MP4';
  return format || 'unknown';
}

export const ratioText = (w: number, h: number) => {
  const g = (a: number, b: number): number => (b ? g(b, a % b) : a), d = g(w, h);
  const a = w / d, b = h / d;
  return a <= 50 && b <= 50 ? `${a}:${b}` : (w / h).toFixed(2) + ':1';
};
export const mmss = (s: number) => { const t = Math.round(s), h = Math.floor(t / 3600), m = Math.floor((t % 3600) / 60); return h ? `${h}:${String(m).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}` : `${m}:${String(t % 60).padStart(2, '0')}`; };
const mb = (b: number) => (b >= 1e9 ? (b / 1e9).toFixed(1) + ' GB' : b >= 1e6 ? (b / 1e6).toFixed(b < 1e7 ? 1 : 0) + ' MB' : Math.max(1, Math.round(b / 1e3)) + ' KB');

export function check(d: Details, L: Limits): Row[] {
  const rows: Row[] = [];
  const ratio = d.width / d.height, short = Math.min(d.width, d.height);
  rows.push({ key: 'length', label: 'Length', have: mmss(d.duration), want: `up to ${mmss(L.maxSec)}`, status: d.duration <= L.maxSec + 0.05 ? 'pass' : 'fail',
    fix: d.duration > L.maxSec + 0.05 ? { tool: 'video-trimmer', text: `Cut it down by ${mmss(d.duration - L.maxSec)}` } : undefined });
  rows.push({ key: 'size', label: 'File size', have: mb(d.size), want: `up to ${mb(L.maxMB * 1e6)}`, status: d.size <= L.maxMB * 1e6 ? 'pass' : 'fail',
    fix: d.size > L.maxMB * 1e6 ? { tool: 'video-compressor', text: 'Make the file smaller' } : undefined });
  const okRatio = ratio >= L.minRatio - 0.005 && ratio <= L.maxRatio + 0.005, offIdeal = L.ideal !== null && Math.abs(ratio - L.ideal) > 0.02;
  rows.push({ key: 'aspect', label: 'Shape', have: `${ratioText(d.width, d.height)} (${d.width} × ${d.height})`,
    want: L.ideal !== null ? (L.maxRatio <= 1 ? 'vertical or square (9:16 is best)' : '9:16 is best') : 'any common shape (16:9 is usual)',
    status: !okRatio ? 'fail' : offIdeal ? 'warn' : 'pass',
    fix: !okRatio || offIdeal ? { tool: 'crop-video', text: L.ideal !== null ? 'Crop it to 9:16' : 'Crop it to a common shape' } : undefined });
  if (L.minShort) rows.push({ key: 'res', label: 'Resolution', have: `${short} px short side`, want: `at least ${L.minShort} px`, status: short >= L.minShort ? 'pass' : 'warn' });
  rows.push({ key: 'fps', label: 'Frame rate', have: `${Math.round(d.fps * 10) / 10} fps`, want: `up to ${L.maxFps} fps`, status: d.fps <= L.maxFps + 0.5 ? 'pass' : 'fail',
    fix: d.fps > L.maxFps + 0.5 ? { tool: 'video-converter', text: 'Convert it to a lower frame rate' } : undefined });
  const cn = codecName(d.codec), okCodec = L.codecs.includes(cn);
  rows.push({ key: 'codec', label: 'Video codec', have: cn, want: L.codecs.join(', '), status: okCodec ? 'pass' : 'fail', fix: okCodec ? undefined : { tool: 'video-converter', text: 'Convert it to MP4 with H.264' } });
  const okBox = L.containers.includes(d.container);
  rows.push({ key: 'container', label: 'File type', have: d.container, want: L.containers.join(', '), status: okBox ? 'pass' : 'fail', fix: okBox ? undefined : { tool: 'video-converter', text: 'Convert it to MP4' } });
  return rows;
}
