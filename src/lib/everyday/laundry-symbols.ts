// Laundry symbols: our own simple drawings and plain-words meanings for the care-label system of ISO 3758
// (also used by GINETEX and, in a close form, in North America). Plain data, no DOM.
// The drawings are fibub's own simple line art; the official symbols are protected marks.
export type Group = { id: string; name: string; order: number };
export const GROUPS: Group[] = [
  { id: 'wash', name: 'Washing', order: 1 },
  { id: 'bleach', name: 'Bleaching', order: 2 },
  { id: 'tumble', name: 'Tumble drying', order: 3 },
  { id: 'natural', name: 'Drying without a machine', order: 4 },
  { id: 'iron', name: 'Ironing', order: 5 },
  { id: 'pro', name: 'Professional care', order: 6 },
];
export type Sym = { id: string; group: string; name: string; meaning: string; sentence: string; art: string; ok: boolean };
type Art = { shape: 'tub' | 'tri' | 'sq' | 'iron' | 'circ'; inner?: string; dots?: number; bars?: number; cross?: boolean; extra?: string };

const tub = (inner: string, o: Partial<Art> = {}): string => art({ shape: 'tub', inner, ...o });
const T = (t: number, bars = 0, name?: string): Sym => ({
  id: `wash-${t}${bars ? 'b' + bars : ''}`, group: 'wash', ok: true, art: tub(String(t), { bars }),
  name: name ?? `Wash at ${t}°C${bars ? (bars === 1 ? ', gentle' : ', very gentle') : ''}`,
  meaning: `Machine wash with water no hotter than ${t}°C.${bars === 1 ? ' One bar under the tub means a gentler cycle: less spinning and tumbling.' : bars === 2 ? ' Two bars under the tub mean a very gentle cycle: minimal tumbling and a slow spin.' : ''}`,
  sentence: `wash up to ${t}°C${bars === 1 ? ', gentle cycle' : bars === 2 ? ', very gentle cycle' : ''}`,
});

export const SYMBOLS: Sym[] = [
  T(30), T(40), T(50), T(60), T(70), T(95), T(30, 1), T(40, 1), T(30, 2),
  { id: 'wash-hand', group: 'wash', ok: true, name: 'Hand wash', art: tub('hand'), meaning: 'Wash by hand only, in water no hotter than about 40°C, without wringing or twisting hard.', sentence: 'hand wash only, up to 40°C' },
  { id: 'wash-no', group: 'wash', ok: false, name: 'Do not wash', art: tub('', { cross: true }), meaning: 'Do not wash in water at home. The garment is meant for dry cleaning, or should not get wet at all.', sentence: 'do not wash in water' },
  { id: 'bleach-any', group: 'bleach', ok: true, name: 'Any bleach', art: art({ shape: 'tri' }), meaning: 'Any bleach may be used, including chlorine bleach, as the label directs.', sentence: 'any bleach allowed' },
  { id: 'bleach-o2', group: 'bleach', ok: true, name: 'Oxygen bleach only', art: art({ shape: 'tri', extra: 'o2' }), meaning: 'Only non-chlorine (oxygen) bleach is allowed. Chlorine bleach can damage or discolour the fabric.', sentence: 'oxygen bleach only, no chlorine bleach' },
  { id: 'bleach-no', group: 'bleach', ok: false, name: 'Do not bleach', art: art({ shape: 'tri', cross: true }), meaning: 'Do not use any bleach on this item.', sentence: 'do not bleach' },
  { id: 'tumble-hi', group: 'tumble', ok: true, name: 'Tumble dry, normal heat', art: art({ shape: 'sq', inner: 'circle', dots: 2 }), meaning: 'Tumble drying is allowed at normal heat (two dots).', sentence: 'tumble dry, normal heat' },
  { id: 'tumble-lo', group: 'tumble', ok: true, name: 'Tumble dry, low heat', art: art({ shape: 'sq', inner: 'circle', dots: 1 }), meaning: 'Tumble drying is allowed at low heat only (one dot).', sentence: 'tumble dry, low heat' },
  { id: 'tumble-any', group: 'tumble', ok: true, name: 'Tumble dry', art: art({ shape: 'sq', inner: 'circle' }), meaning: 'Tumble drying is allowed. With no dots, the label does not name a heat level.', sentence: 'tumble dry allowed' },
  { id: 'tumble-no', group: 'tumble', ok: false, name: 'Do not tumble dry', art: art({ shape: 'sq', inner: 'circle', cross: true }), meaning: 'Do not put the item in a tumble dryer. Dry it another way.', sentence: 'do not tumble dry' },
  { id: 'nat-line', group: 'natural', ok: true, name: 'Line dry', art: art({ shape: 'sq', inner: 'line1' }), meaning: 'Hang it on a line or rail to dry.', sentence: 'line dry' },
  { id: 'nat-drip', group: 'natural', ok: true, name: 'Drip dry', art: art({ shape: 'sq', inner: 'line3' }), meaning: 'Hang it dripping wet, without wringing or spinning, and let the water run off.', sentence: 'drip dry, do not wring' },
  { id: 'nat-flat', group: 'natural', ok: true, name: 'Dry flat', art: art({ shape: 'sq', inner: 'flat' }), meaning: 'Lay it flat to dry so it keeps its shape. Typical for knits that stretch when hung.', sentence: 'dry flat' },
  { id: 'nat-shade', group: 'natural', ok: true, name: 'Dry in the shade', art: art({ shape: 'sq', inner: 'line1', extra: 'shade' }), meaning: 'Line dry out of direct sun. A corner line in the square marks "shade".', sentence: 'line dry in the shade' },
  { id: 'iron-lo', group: 'iron', ok: true, name: 'Iron, low heat', art: art({ shape: 'iron', dots: 1 }), meaning: 'Iron at low heat: the sole plate no hotter than about 110°C (one dot). Use for synthetics such as acrylic and acetate.', sentence: 'iron low (up to 110°C)' },
  { id: 'iron-mid', group: 'iron', ok: true, name: 'Iron, medium heat', art: art({ shape: 'iron', dots: 2 }), meaning: 'Iron at medium heat: up to about 150°C (two dots). Typical for wool, polyester and silk.', sentence: 'iron medium (up to 150°C)' },
  { id: 'iron-hi', group: 'iron', ok: true, name: 'Iron, high heat', art: art({ shape: 'iron', dots: 3 }), meaning: 'Iron at high heat: up to about 200°C (three dots). Typical for cotton and linen.', sentence: 'iron hot (up to 200°C)' },
  { id: 'iron-nosteam', group: 'iron', ok: true, name: 'Iron, no steam', art: art({ shape: 'iron', dots: 2, extra: 'nosteam' }), meaning: 'Iron without steam. Steam can mark or shrink this fabric. The crossed lines under the iron stand for steam.', sentence: 'iron without steam' },
  { id: 'iron-no', group: 'iron', ok: false, name: 'Do not iron', art: art({ shape: 'iron', cross: true }), meaning: 'Do not iron the item. Heat can melt or damage it.', sentence: 'do not iron' },
  { id: 'pro-p', group: 'pro', ok: true, name: 'Dry clean (P)', art: art({ shape: 'circ', inner: 'P' }), meaning: 'Professional dry cleaning with the usual solvent (perchloroethylene) or the other solvents listed for F.', sentence: 'dry clean (P)' },
  { id: 'pro-p-gentle', group: 'pro', ok: true, name: 'Dry clean (P), gentle', art: art({ shape: 'circ', inner: 'P', bars: 1 }), meaning: 'Dry clean with the P solvents, but with reduced action, less moisture or a lower temperature. Tell the cleaner.', sentence: 'dry clean (P), gentle process' },
  { id: 'pro-f', group: 'pro', ok: true, name: 'Dry clean (F)', art: art({ shape: 'circ', inner: 'F' }), meaning: 'Professional dry cleaning with hydrocarbon solvents only, which are kinder to some dyes and trims.', sentence: 'dry clean (F, hydrocarbon solvent)' },
  { id: 'pro-w', group: 'pro', ok: true, name: 'Professional wet clean', art: art({ shape: 'circ', inner: 'W' }), meaning: 'Professional wet cleaning: a controlled water-based process, not a home wash.', sentence: 'professional wet clean (W)' },
  { id: 'pro-no', group: 'pro', ok: false, name: 'Do not dry clean', art: art({ shape: 'circ', cross: true }), meaning: 'Do not dry clean. The solvents can damage the item.', sentence: 'do not dry clean' },
];

/** The one-line summary of a chosen set: "Wash up to 30°C, do not bleach, ...". */
export function labelSentence(ids: string[]): string {
  const picked = ids.map((id) => SYMBOLS.find((s) => s.id === id)).filter((s): s is Sym => !!s)
    .sort((a, b) => GROUPS.findIndex((g) => g.id === a.group) - GROUPS.findIndex((g) => g.id === b.group));
  if (!picked.length) return '';
  const s = picked.map((p) => p.sentence).join(', ');
  return s[0].toUpperCase() + s.slice(1) + '.';
}

/** Chooses a symbol for its group; a label has at most one symbol per group, so it replaces the old one. */
export function choose(ids: string[], id: string): string[] {
  const s = SYMBOLS.find((x) => x.id === id);
  if (!s) return ids;
  const same = (x: string) => SYMBOLS.find((y) => y.id === x)?.group === s.group;
  return ids.includes(id) ? ids.filter((x) => x !== id) : [...ids.filter((x) => !same(x)), id];
}

/** Draws a symbol as an inline SVG string in a 48 by 48 box (fibub's own line art). */
function art(a: Art): string {
  const P: string[] = [];
  const line = (d: string, w = 2.4) => P.push(`<path d="${d}" fill="none" stroke="currentColor" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
  const dot = (x: number, y: number) => P.push(`<circle cx="${x}" cy="${y}" r="1.6" fill="currentColor"/>`);
  const txt = (s: string, x: number, y: number, size = 15) => P.push(`<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="700" font-family="system-ui,sans-serif" fill="currentColor">${s}</text>`);
  const dots = (n: number, cx: number, y: number) => { const xs = n === 1 ? [0] : n === 2 ? [-4, 4] : [-8, 0, 8]; xs.forEach((d) => dot(cx + d, y)); };
  if (a.shape === 'tub') {
    line('M7 15 L11 36 Q11.4 38 13.4 38 H34.6 Q36.6 38 37 36 L41 15 M7 15 Q13.5 11 20 15 T33 15 T41 15');
    if (a.inner === 'hand') line('M20 33 V23 M24 33 V21 M28 33 V23 M32 33 V25 M20 33 Q22 36 27 36 Q31 36 32 32', 1.8);
    else if (a.inner) txt(a.inner, 24, 32, 14);
    if (a.bars) { line('M9 42 H39', 2); if (a.bars > 1) line('M9 46 H39', 2); }
  } else if (a.shape === 'tri') {
    line('M24 6 L43 41 H5 Z');
    if (a.extra === 'o2') line('M17 34 L24 22 M31 34 L24 22 M20 38 L27 26', 1.8);
  } else if (a.shape === 'sq') {
    line('M7 7 H41 V41 H7 Z');
    if (a.inner === 'circle') { P.push('<circle cx="24" cy="24" r="12" fill="none" stroke="currentColor" stroke-width="2.4"/>'); if (a.dots) dots(a.dots, 24, 24); }
    if (a.inner === 'line1') line('M24 13 V35');
    if (a.inner === 'line3') line('M16 13 V35 M24 13 V35 M32 13 V35');
    if (a.inner === 'flat') line('M14 24 H34');
    if (a.extra === 'shade') line('M7 20 L20 7', 2);
  } else if (a.shape === 'iron') {
    line('M6 34 H42 Q42 23 32 21 H6 Z');
    if (a.dots) dots(a.dots, 24, 28);
    if (a.extra === 'nosteam') { line('M14 41 H34 M18 38 V44 M24 38 V44 M30 38 V44', 1.6); }
  } else {
    P.push('<circle cx="24" cy="24" r="16" fill="none" stroke="currentColor" stroke-width="2.4"/>');
    if (a.inner) txt(a.inner, 24, 30, 17);
    if (a.bars) line('M10 44 H38', 2);
  }
  if (a.cross) line('M6 6 L42 42 M42 6 L6 42', 3);
  return `<svg viewBox="0 0 48 48" width="48" height="48" aria-hidden="true" focusable="false">${P.join('')}</svg>`;
}
