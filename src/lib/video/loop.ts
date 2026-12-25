// Seamless loops for #T2312 Loop maker. A clip of length L with a blend of c seconds becomes a loop of L - c seconds:
// it plays from c to L, and over its last c seconds the clip's own start (0 to c) fades in on top, so its last frame
// leads straight into its first. Pure maths, checked in tests/creator-video.mjs.

export type LoopPlan = { len: number; fade: number; times: number; total: number; main: (t: number) => number; head: (t: number) => number | null; mix: (t: number) => number };

export function loopPlan(L: number, fade: number, times = 1): LoopPlan {
  const c = Math.max(0, Math.min(fade, L / 3)), len = L - c, total = len * times;
  const at = (t: number) => ((t % len) + len) % len;
  return {
    len, fade: c, times, total,
    main: (t) => c + at(t),
    head: (t) => { const u = at(t) - (len - c); return c > 0 && u >= 0 ? u : null; },
    mix: (t) => { const u = at(t) - (len - c); return c > 0 && u >= 0 ? Math.min(1, u / c) : 0; },
  };
}

/** The sound for the loop: the same crossfade on the samples (equal-power), repeated `times` times. */
export function loopPcm(pcm: Float32Array[], rate: number, p: LoopPlan): Float32Array[] {
  const n = Math.round(p.len * rate), c = Math.round(p.fade * rate), total = Math.round(p.total * rate);
  return pcm.map((ch) => {
    const one = new Float32Array(n);
    for (let i = 0; i < n; i++) {
      const main = ch[c + i] ?? 0, u = i - (n - c);
      if (c > 0 && u >= 0) { const m = u / c; one[i] = main * Math.cos((m * Math.PI) / 2) + (ch[u] ?? 0) * Math.sin((m * Math.PI) / 2); }
      else one[i] = main;
    }
    const out = new Float32Array(total);
    for (let i = 0; i < total; i++) out[i] = one[i % n];
    return out;
  });
}
