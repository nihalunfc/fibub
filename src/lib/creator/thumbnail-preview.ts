// Thumbnail preview: how a 16:9 thumbnail shows up in different YouTube places. Sizes are editable approximations.
export type Place = { id: string; label: string; width: number; note: string; layout: 'card' | 'row' | 'tiny' };
// Rendered widths in CSS pixels at a typical size. YouTube changes these; the page lets people edit the width.
export const PLACES: Place[] = [
  { id: 'home-desktop', label: 'Home on a computer', width: 360, layout: 'card', note: 'Grid card; real width depends on window size' },
  { id: 'home-phone', label: 'Home on a phone', width: 343, layout: 'card', note: 'Full width of a 375 px phone minus margins' },
  { id: 'search', label: 'Search results', width: 360, layout: 'row', note: 'Big thumbnail with text beside it' },
  { id: 'up-next', label: 'Up next sidebar', width: 168, layout: 'row', note: 'The small sidebar thumbnail' },
  { id: 'phone-list', label: 'Phone list', width: 140, layout: 'row', note: 'Playlist and list rows on a phone' },
];
export const THUMB_RATIO = 16 / 9;
export const heightFor = (w: number) => Math.round(w / THUMB_RATIO);
/** Where YouTube draws the time badge: bottom right, inset a few pixels. Scales with the thumbnail width. */
export function badgeRect(w: number, h: number): { x: number; y: number; w: number; h: number } {
  const bw = Math.round(Math.max(30, w * 0.14)), bh = Math.round(Math.max(14, h * 0.12)), m = Math.max(3, Math.round(w * 0.012));
  return { x: w - bw - m, y: h - bh - m, w: bw, h: bh };
}
/** Share of the thumbnail the time badge covers: keep important things (faces, words) out of that corner. */
export const badgeShare = (w: number, h: number) => { const b = badgeRect(w, h); return (b.w * b.h) / (w * h); };
/** Minimum text height (in pixels of the 1280x720 original) that stays 9 px tall when shown at `shown` px wide. */
export const minTextHeight = (shown: number, readable = 9, originalW = 1280) => Math.ceil((readable * originalW) / shown);
export const fitsLimits = (bytes: number, w: number, h: number) => ({ size: bytes <= 2 * 1024 * 1024, width: w >= 640, ratio: Math.abs(w / h - THUMB_RATIO) < 0.02 });
