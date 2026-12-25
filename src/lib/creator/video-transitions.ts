// Video transitions maths: where each clip sits on the timeline when joins overlap, how far each transition has got,
// and the sound's crossfade weights. Drawing is in the tool page. Plain TypeScript, no DOM; checked in tests/creator-b8.mjs.

export const KINDS: Record<string, string> = {
  fade: 'Crossfade', dipblack: 'Dip to black', dipwhite: 'Dip to white', slide: 'Slide over', push: 'Push', zoom: 'Zoom through',
  whip: 'Whip (motion blur)', glitch: 'Glitch', wipe: 'Wipe', cut: 'Straight cut',
};

export type Join = { kind: string; dur: number };
export type Layout = { start: number[]; len: number[]; trans: number[]; total: number };

/**
 * Lay clips out. Clip i lasts `len[i]` seconds; join i (between clip i and i+1) overlaps them by trans[i] seconds. A
 * transition is never longer than half of either clip it touches (so a clip with a join on both sides keeps some of
 * itself), and 'cut' joins have length 0.
 */
export function layout(lens: number[], joins: Join[]): Layout {
  const n = lens.length, trans: number[] = [], start: number[] = [0];
  for (let i = 0; i + 1 < n; i++) {
    const j = joins[i] ?? { kind: 'fade', dur: 0.5 };
    trans.push(j.kind === 'cut' ? 0 : Math.max(0, Math.min(j.dur, lens[i] / 2, lens[i + 1] / 2)));
  }
  for (let i = 1; i < n; i++) start.push(start[i - 1] + lens[i - 1] - trans[i - 1]);
  const total = n ? start[n - 1] + lens[n - 1] : 0;
  return { start, len: lens.slice(), trans, total };
}

/** What is on screen at time t: one clip, or two clips in a transition (join index and progress 0..1). */
export function stateAt(L: Layout, t: number): { clip: number } | { join: number; p: number } {
  for (let i = 0; i < L.trans.length; i++) {
    const s = L.start[i + 1], d = L.trans[i];
    if (d > 0 && t >= s && t < s + d) return { join: i, p: (t - s) / d };
  }
  // The clip whose own (non-overlapped) part holds t: the last one that has started.
  let c = 0;
  for (let i = 0; i < L.start.length; i++) if (t >= L.start[i] - 1e-9) c = i;
  return { clip: c };
}

/** Source time of clip i at output time t, or null when the clip is not on the timeline then. */
export const clipTime = (L: Layout, i: number, t: number) => { const u = t - L.start[i]; return u >= 0 && u < L.len[i] ? u : null; };

/** Volume of clip i at output time t: fades in over the join before it and out over the join after it (equal power). */
export function gainAt(L: Layout, i: number, t: number): number {
  const u = t - L.start[i];
  if (u < 0 || u >= L.len[i]) return 0;
  let g = 1;
  const din = i > 0 ? L.trans[i - 1] : 0, dout = i < L.trans.length ? L.trans[i] : 0;
  if (din > 0 && u < din) g *= Math.sin((u / din) * Math.PI / 2);
  if (dout > 0 && u > L.len[i] - dout) g *= Math.cos(((u - (L.len[i] - dout)) / dout) * Math.PI / 2);
  return g;
}

/** Mix the clips' sound (48 kHz stereo each) onto one timeline with the equal-power crossfades. */
export function mixClips(clips: Float32Array[][], L: Layout, rate: number): Float32Array[] {
  const n = Math.ceil(L.total * rate), out = [new Float32Array(n), new Float32Array(n)];
  clips.forEach((pcm, i) => {
    const a = Math.round(L.start[i] * rate), len = Math.min(pcm[0].length, Math.round(L.len[i] * rate));
    for (let c = 0; c < 2; c++) {
      const src = pcm[Math.min(c, pcm.length - 1)];
      for (let k = 0; k < len; k++) { const j = a + k; if (j >= n) break; out[c][j] += src[k] * gainAt(L, i, j / rate); }
    }
  });
  return out;
}

export const easeInOut = (x: number) => (x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2);
