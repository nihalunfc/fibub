// Social image sizes: the table of common sizes (with where each comes from) and the crop / fit maths. Plain TypeScript, no DOM.

export type Size = { id: string; platform: string; name: string; w: number; h: number; note: string };
export const CHECKED = '2026-12-07';
/** Where each platform publishes its own guidance. Sizes change often: check the platform. */
export const SOURCES: Record<string, { page: string; host: string }> = {
  Instagram: { page: 'Instagram Help Center, photo and story sizes', host: 'help.instagram.com' },
  Facebook: { page: 'Facebook Help Center and Meta Business Help Center, image and cover photo sizes', host: 'facebook.com/help' },
  X: { page: 'X Help Center, image and header photo guidance', host: 'help.x.com' },
  LinkedIn: { page: 'LinkedIn Help, image and banner sizes', host: 'linkedin.com/help' },
  YouTube: { page: 'YouTube Help, thumbnail and channel art sizes', host: 'support.google.com/youtube' },
  Pinterest: { page: 'Pinterest Help, Pin image specs', host: 'help.pinterest.com' },
  WhatsApp: { page: 'WhatsApp has no published status size; 9:16 phone shape is what status shows', host: 'faq.whatsapp.com' },
};
export const SIZES: Size[] = [
  { id: 'ig-square', platform: 'Instagram', name: 'Post, square', w: 1080, h: 1080, note: '1:1' },
  { id: 'ig-portrait', platform: 'Instagram', name: 'Post, portrait', w: 1080, h: 1350, note: '4:5, the tallest feed shape' },
  { id: 'ig-story', platform: 'Instagram', name: 'Story or Reel', w: 1080, h: 1920, note: '9:16, keep text away from the top and bottom' },
  { id: 'fb-post', platform: 'Facebook', name: 'Post, shared image', w: 1200, h: 630, note: 'about 1.91:1' },
  { id: 'fb-cover', platform: 'Facebook', name: 'Page cover', w: 851, h: 315, note: 'crops differently on phones' },
  { id: 'x-post', platform: 'X', name: 'Post image', w: 1600, h: 900, note: '16:9' },
  { id: 'x-header', platform: 'X', name: 'Profile header', w: 1500, h: 500, note: '3:1' },
  { id: 'li-post', platform: 'LinkedIn', name: 'Post image', w: 1200, h: 627, note: 'about 1.91:1' },
  { id: 'li-banner', platform: 'LinkedIn', name: 'Profile banner', w: 1584, h: 396, note: '4:1' },
  { id: 'yt-thumb', platform: 'YouTube', name: 'Video thumbnail', w: 1280, h: 720, note: '16:9, under 2 MB' },
  { id: 'yt-banner', platform: 'YouTube', name: 'Channel banner', w: 2560, h: 1440, note: 'keep the key part in the middle 1546 x 423' },
  { id: 'pin', platform: 'Pinterest', name: 'Pin', w: 1000, h: 1500, note: '2:3' },
  { id: 'wa-status', platform: 'WhatsApp', name: 'Status', w: 1080, h: 1920, note: '9:16' },
];
export const sizeById = (id: string) => SIZES.find((s) => s.id === id);

/** Fit: the whole picture inside W x H, centred (the rest is background). */
export function fitRect(sw: number, sh: number, W: number, H: number) {
  const k = Math.min(W / sw, H / sh), dw = sw * k, dh = sh * k;
  return { dx: (W - dw) / 2, dy: (H - dh) / 2, dw, dh };
}
/** Fill: the part of the source (sx, sy, cw, ch) that covers W x H, centred on the focus point (fx, fy in 0..1) without leaving the picture. */
export function cropRect(sw: number, sh: number, W: number, H: number, fx: number, fy: number) {
  const k = Math.max(W / sw, H / sh), cw = W / k, ch = H / k;
  const clamp = (v: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, v));
  return { sx: clamp(fx * sw - cw / 2, 0, sw - cw), sy: clamp(fy * sh - ch / 2, 0, sh - ch), cw, ch };
}
export const ratio = (w: number, h: number) => { const g = (a: number, b: number): number => (b ? g(b, a % b) : a), d = g(w, h); const a = w / d, b = h / d; return a <= 32 && b <= 32 ? `${a}:${b}` : (w / h).toFixed(2) + ':1'; };
/** Does the picture have enough pixels for this size without being stretched? */
export const isSharp = (sw: number, sh: number, W: number, H: number, mode: 'fit' | 'fill') => (mode === 'fit' ? Math.min(W / sw, H / sh) : Math.max(W / sw, H / sh)) <= 1;
export const fileName = (base: string, s: Size, ext: string) => `${base.replace(/[^\w.-]+/g, '_') || 'image'}-${s.id}-${s.w}x${s.h}.${ext}`;
