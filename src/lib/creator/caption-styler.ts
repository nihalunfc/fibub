// Caption styler maths: read SRT/WebVTT, cut each cue into short lines of at most N words, and give every word an
// even share of its cue's time (for the karaoke highlight). Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.
import { parseSubs } from '../gaps/subtitle-fixer.ts';
import type { Anim, TextStyle } from '../video/textfx.ts';
import { PRESETS } from '../video/textfx.ts';

export type Piece = { start: number; end: number; text: string; words: number[] };

/** Text of a cue without markup ({\an8}, <i>, <font ...>, &amp;). Line breaks become spaces. */
export const plainText = (s: string) => s.replace(/\{\\[^}]*\}/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim();

/**
 * Cues (from a subtitle file) as on-screen pieces of at most `maxWords` words. A cue's time is shared evenly between
 * its words; a piece shows from its first word's start to the next piece's first word start (the cue's end for the last).
 * `words` holds each word's start in seconds from the piece's start.
 */
export function makePieces(text: string, maxWords = 4): Piece[] {
  const max = Math.max(1, Math.floor(maxWords) || 1), out: Piece[] = [];
  for (const c of parseSubs(text).cues) {
    const words = plainText(c.text).split(' ').filter(Boolean), n = words.length;
    if (!n || c.end <= c.start) continue;
    const s = c.start / 1000, d = (c.end - c.start) / 1000;
    const startOf = (i: number) => s + (d * i) / n;
    // Even-sized pieces (5 words with max 4 gives 3 + 2, not 4 + 1).
    const parts = Math.ceil(n / max), base = Math.floor(n / parts), extra = n % parts;
    let i = 0;
    for (let p = 0; p < parts; p++) {
      const len = base + (p < extra ? 1 : 0), a = i, b = i + len;
      out.push({ start: startOf(a), end: b >= n ? s + d : startOf(b), text: words.slice(a, b).join(' '), words: words.slice(a, b).map((_, k) => startOf(a + k) - startOf(a)) });
      i = b;
    }
  }
  return out;
}

export const piecesAt = (list: Piece[], t: number) => list.filter((p) => t >= p.start && t < p.end);

export type CaptionLook = { label: string; preset: string; anim: Anim; hint: string };
/** The caption styles on offer: a ready-made look plus how the words move. */
export const LOOKS: Record<string, CaptionLook> = {
  pop: { label: 'Bold pop', preset: 'bold', anim: 'pop', hint: 'Big white capitals with a black outline that pop in.' },
  karaoke: { label: 'Karaoke word highlight', preset: 'bold', anim: 'karaoke', hint: 'The word being said lights up in the highlight colour.' },
  boxed: { label: 'Boxed', preset: 'box', anim: 'fade', hint: 'White text on a dark box.' },
  outline: { label: 'Outline', preset: 'serif', anim: 'none', hint: 'Plain text with a thick outline, no motion.' },
  typewriter: { label: 'Typewriter', preset: 'clean', anim: 'typewriter', hint: 'Letters appear one after another.' },
  word: { label: 'One word at a time', preset: 'yellow', anim: 'words', hint: 'Only the word being said is on screen.' },
};

/** Where captions sit, as a share of the height and which edge the text hangs from. Phones cover the bottom ~20% with buttons, so the default is higher. */
export const PLACES = { top: [0.12, 'top'], middle: [0.5, 'middle'], lower: [0.68, 'middle'], bottom: [0.82, 'bottom'] } as const;

/** Build the text style from a look and the person's own choices. */
export function styleOf(look: string, o: { size: number; colour?: string; highlight?: string; outlineColour?: string; box?: string; font?: string; upper?: boolean }): TextStyle {
  const L = LOOKS[look] ?? LOOKS.pop, base = PRESETS[L.preset].style;
  return {
    ...base, size: o.size,
    colour: o.colour || base.colour, highlight: o.highlight || base.highlight, outlineColour: o.outlineColour || base.outlineColour,
    box: base.box ? o.box || base.box : base.box, font: o.font || base.font, upper: o.upper ?? base.upper,
    ...(look === 'outline' ? { outline: 0.12, outlineColour: o.outlineColour || '#000000', shadow: false } : {}),
  };
}
