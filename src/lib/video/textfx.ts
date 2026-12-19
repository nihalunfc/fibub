// Styled, animated text for videos and pictures: titles, lower thirds and captions (outline, shadow, box behind,
// word wrap; pop, fade, slide, typewriter and karaoke word highlight). Pure layout maths is separate from drawing so it
// can be checked in Node. System fonts only.

export type TextStyle = {
  size: number; // px at output size
  weight?: number; font?: string; colour?: string;
  outline?: number; outlineColour?: string;
  shadow?: boolean;
  box?: string | null; boxPad?: number; boxRadius?: number;
  align?: 'left' | 'center' | 'right';
  upper?: boolean;
  /** Colour for the word being spoken (karaoke) or highlighted. */
  highlight?: string;
  lineHeight?: number;
};

export type Anim = 'none' | 'pop' | 'fade' | 'slide' | 'typewriter' | 'karaoke' | 'words';
export const ANIMS: Record<Anim, string> = {
  none: 'No animation', pop: 'Pop in', fade: 'Fade in and out', slide: 'Slide up', typewriter: 'Typewriter', karaoke: 'Karaoke (word by word colour)', words: 'One word at a time',
};

export const FONTS: Record<string, string> = {
  sans: 'system-ui, -apple-system, "Segoe UI", Roboto, Arial, sans-serif',
  impact: 'Impact, "Arial Black", "Helvetica Neue", Arial, sans-serif',
  serif: 'Georgia, "Times New Roman", serif',
  mono: 'ui-monospace, "SF Mono", Menlo, Consolas, monospace',
  round: '"Arial Rounded MT Bold", "Trebuchet MS", system-ui, sans-serif',
};

/** Ready-made caption and title looks. */
export const PRESETS: Record<string, { label: string; style: Omit<TextStyle, 'size'> }> = {
  bold: { label: 'Bold white, black outline', style: { weight: 900, colour: '#ffffff', outline: 0.14, outlineColour: '#000000', shadow: true, upper: true, highlight: '#ffd400' } },
  yellow: { label: 'Yellow pop', style: { weight: 900, colour: '#ffd400', outline: 0.14, outlineColour: '#000000', shadow: true, upper: true, highlight: '#ffffff' } },
  box: { label: 'White on black box', style: { weight: 700, colour: '#ffffff', box: 'rgba(0,0,0,0.75)', boxPad: 0.35, boxRadius: 0.25, highlight: '#ffd400' } },
  light: { label: 'Black on white box', style: { weight: 700, colour: '#111111', box: '#ffffff', boxPad: 0.35, boxRadius: 0.25, highlight: '#d00000' } },
  clean: { label: 'Clean, soft shadow', style: { weight: 600, colour: '#ffffff', shadow: true, highlight: '#7fd4ff' } },
  serif: { label: 'Classic serif', style: { weight: 700, font: FONTS.serif, colour: '#ffffff', shadow: true, outline: 0.06, outlineColour: '#000000', highlight: '#ffd400' } },
};

/** Split text into lines no wider than maxWidth. `measure` gives a string's width. Words longer than a line are cut. */
export function wrapLines(text: string, maxWidth: number, measure: (s: string) => number): string[] {
  const out: string[] = [];
  for (const para of text.split(/\n/)) {
    const words = para.split(/\s+/).filter(Boolean);
    if (!words.length) { out.push(''); continue; }
    let line = '';
    for (let w of words) {
      while (measure(w) > maxWidth && w.length > 1) {
        let k = w.length - 1; while (k > 1 && measure(w.slice(0, k)) > maxWidth) k--;
        if (line) { out.push(line); line = ''; }
        out.push(w.slice(0, k)); w = w.slice(k);
      }
      const next = line ? line + ' ' + w : w;
      if (line && measure(next) > maxWidth) { out.push(line); line = w; } else line = next;
    }
    out.push(line);
  }
  return out;
}

/** How an animation looks at time `t` (seconds) in a piece shown from 0 to `len`: scale, opacity, y offset (in text
 *  heights) and how much of the text is shown (0..1). `inDur` is the entrance time. */
export function animState(anim: Anim, t: number, len: number, inDur = 0.3) {
  const p = Math.max(0, Math.min(1, t / Math.max(0.01, inDur)));
  const outP = Math.max(0, Math.min(1, (len - t) / Math.max(0.01, inDur)));
  const ease = (x: number) => 1 - Math.pow(1 - x, 3);
  switch (anim) {
    case 'pop': { const s = p < 1 ? 0.6 + 0.5 * ease(p) - 0.1 * Math.max(0, (p - 0.7) / 0.3) : 1; return { scale: Math.min(1.1, s), alpha: Math.min(1, p * 3), dy: 0, shown: 1 }; }
    case 'fade': return { scale: 1, alpha: Math.min(ease(p), ease(outP)), dy: 0, shown: 1 };
    case 'slide': return { scale: 1, alpha: ease(p), dy: (1 - ease(p)) * 0.8, shown: 1 };
    case 'typewriter': return { scale: 1, alpha: 1, dy: 0, shown: Math.max(0, Math.min(1, t / Math.max(0.01, len * 0.6))) };
    default: return { scale: 1, alpha: 1, dy: 0, shown: 1 };
  }
}

/** Which word is being spoken at time t, given each word's start time (or evenly spread over len when none given). */
export function activeWord(n: number, t: number, len: number, starts?: number[]): number {
  if (n <= 0) return -1;
  if (starts && starts.length === n) { let k = -1; for (let i = 0; i < n; i++) if (starts[i] <= t + 1e-6) k = i; return k; }
  return Math.max(0, Math.min(n - 1, Math.floor((t / Math.max(0.01, len)) * n)));
}

type Ctx = CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D;
const fontOf = (s: TextStyle) => `${s.weight ?? 700} ${s.size}px ${s.font ?? FONTS.sans}`;

export type TextBox = { x: number; y: number; w: number; anchor?: 'top' | 'middle' | 'bottom' };

/**
 * Draw text in a box at time t of a piece `len` seconds long. Returns the height used.
 * `wordStarts` (seconds from the piece's start) drive karaoke and one-word-at-a-time.
 */
export function drawText(ctx: Ctx, text: string, style: TextStyle, box: TextBox, anim: Anim = 'none', t = 0, len = 1, wordStarts?: number[]): number {
  const s = style, raw = s.upper ? text.toUpperCase() : text;
  ctx.save();
  ctx.font = fontOf(s); ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  const st = animState(anim, t, len);
  const allWords = raw.split(/\s+/).filter(Boolean);
  let shownText = raw;
  if (anim === 'typewriter') shownText = raw.slice(0, Math.round(raw.length * st.shown));
  const aw = activeWord(allWords.length, t, len, wordStarts);
  if (anim === 'words') shownText = allWords[aw] ?? '';
  const lines = wrapLines(anim === 'typewriter' ? raw : shownText, box.w, (x) => ctx.measureText(x).width);
  const lh = s.size * (s.lineHeight ?? 1.18), H = lines.length * lh;
  const top = box.anchor === 'bottom' ? box.y - H : box.anchor === 'middle' ? box.y - H / 2 : box.y;
  const cx = s.align === 'left' ? box.x : s.align === 'right' ? box.x + box.w : box.x + box.w / 2;
  ctx.globalAlpha *= st.alpha;
  ctx.translate(cx, top + H / 2 + st.dy * lh); ctx.scale(st.scale, st.scale); ctx.translate(-cx, -(top + H / 2));
  ctx.textAlign = s.align ?? 'center';
  let typed = anim === 'typewriter' ? shownText.length : Infinity, wordIx = 0;
  lines.forEach((line, i) => {
    const y = top + lh * (i + 0.5);
    let visible = line;
    if (typed !== Infinity) { visible = line.slice(0, Math.max(0, typed)); typed -= line.length + 1; }
    if (!visible) return;
    const lw = ctx.measureText(line).width, x0 = s.align === 'left' ? cx : s.align === 'right' ? cx - lw : cx - lw / 2;
    if (s.box) {
      const pad = (s.boxPad ?? 0.3) * s.size, r = (s.boxRadius ?? 0.2) * s.size;
      ctx.fillStyle = s.box; roundRect(ctx, x0 - pad, y - lh / 2 - pad * 0.25, lw + pad * 2, lh + pad * 0.5, r); ctx.fill();
    }
    const words = visible.split(' ');
    if (anim === 'karaoke' && s.highlight) {
      // Draw word by word so the spoken word gets its own colour.
      ctx.textAlign = 'left';
      let x = x0;
      for (const w of words) {
        const ww = ctx.measureText(w).width;
        stroke(ctx, w, x, y, s, wordIx === aw ? s.highlight : s.colour ?? '#fff');
        x += ww + ctx.measureText(' ').width; wordIx++;
      }
      ctx.textAlign = s.align ?? 'center';
    } else {
      const tx = s.align === 'left' ? cx : s.align === 'right' ? cx : cx;
      if (typed !== Infinity && visible !== line) { ctx.textAlign = 'left'; stroke(ctx, visible, x0, y, s, s.colour ?? '#fff'); ctx.textAlign = s.align ?? 'center'; }
      else stroke(ctx, visible, tx, y, s, anim === 'words' && s.highlight ? s.colour ?? '#fff' : s.colour ?? '#fff');
    }
  });
  ctx.restore();
  return H;
}

function stroke(ctx: Ctx, text: string, x: number, y: number, s: TextStyle, fill: string) {
  if (s.shadow) { ctx.shadowColor = 'rgba(0,0,0,0.55)'; ctx.shadowBlur = s.size * 0.12; ctx.shadowOffsetY = s.size * 0.05; }
  if (s.outline) { ctx.lineWidth = s.outline * s.size * 2; ctx.strokeStyle = s.outlineColour ?? '#000'; ctx.strokeText(text, x, y); ctx.shadowColor = 'transparent'; }
  ctx.fillStyle = fill; ctx.fillText(text, x, y);
  ctx.shadowColor = 'transparent';
}

export function roundRect(ctx: Ctx, x: number, y: number, w: number, h: number, r: number) {
  const rr = Math.max(0, Math.min(r, w / 2, h / 2));
  ctx.beginPath();
  ctx.moveTo(x + rr, y); ctx.arcTo(x + w, y, x + w, y + h, rr); ctx.arcTo(x + w, y + h, x, y + h, rr); ctx.arcTo(x, y + h, x, y, rr); ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

/** A timed piece of text (title, caption cue). */
export type Cue = { start: number; end: number; text: string; words?: number[] };

/** The cues showing at time t. */
export const cuesAt = (cues: Cue[], t: number) => cues.filter((c) => t >= c.start && t < c.end);
