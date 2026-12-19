// Sound effects for Sound effects pad (#T2365), made by fibub's own code (oscillators, filtered noise and envelopes),
// no recordings and no samples from anyone else, so they are free to use anywhere. Plain TypeScript, no DOM: the same
// code renders in the page and in the Node checks. Every effect takes three sliders:
//   len (length, 0.5 to 2 times), pitch (a ratio, 0.5 to 2) and tone (0 dark to 1 bright).
export type Params = { len: number; pitch: number; tone: number };
export type Effect = { id: string; name: string; about: string; make: (rate: number, p: Params) => Float32Array };
export const DEFAULTS: Params = { len: 1, pitch: 1, tone: 1 };

const TAU = Math.PI * 2;
const seeded = (seed: number) => { let s = seed >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; };
const buf = (secs: number, r: number) => new Float32Array(Math.max(1, Math.round(secs * r)));
type Wave = 'sine' | 'tri' | 'saw' | 'square';
const wv = (w: Wave, ph: number) => { const x = ph - Math.floor(ph); return w === 'sine' ? Math.sin(TAU * x) : w === 'tri' ? 4 * Math.abs(x - 0.5) - 1 : w === 'saw' ? 2 * x - 1 : x < 0.5 ? 1 : -1; };

/** Add an oscillator into `out` from `at` seconds for `secs`: freq(u) and amp(u) take u from 0 to 1. */
function osc(out: Float32Array, r: number, at: number, secs: number, w: Wave, freq: (u: number) => number, amp: (u: number) => number) {
  const n = Math.round(secs * r), s0 = Math.round(at * r); let ph = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) { const u = i / n; ph += freq(u) / r; out[s0 + i] += wv(w, ph) * amp(u); }
}
/** Add band-passed noise (state-variable filter) with moving centre. */
function band(out: Float32Array, r: number, at: number, secs: number, fc: (u: number) => number, amp: (u: number) => number, seed: number, q = 1.6) {
  const rnd = seeded(seed), n = Math.round(secs * r), s0 = Math.round(at * r); let lo = 0, bp = 0;
  for (let i = 0; i < n && s0 + i < out.length; i++) {
    const u = i / n, f = Math.min(1.3, 2 * Math.sin((Math.PI * Math.min(fc(u), r * 0.2)) / r)), x = rnd() * 2 - 1;
    const hi = x - lo - bp / q; bp += f * hi; lo += f * bp;
    out[s0 + i] += bp * amp(u) * 1.4;
  }
}
const dec = (k: number) => (u: number) => Math.exp(-k * u);       // exponential decay over the sound
const bell = (a = 0.5) => (u: number) => Math.pow(Math.sin(Math.PI * Math.min(1, Math.max(0, u))), a);
const atk = (k: number, d: number) => (u: number) => (1 - Math.exp(-k * u)) * Math.exp(-d * u);

type Maker = (r: number, L: (x: number) => number, P: (x: number) => number) => Float32Array;
const fx = (id: string, name: string, about: string, m: Maker): Effect => ({
  id, name, about,
  make: (rate, p) => {
    const len = Math.min(2, Math.max(0.5, p.len)), pitch = Math.min(2, Math.max(0.5, p.pitch)), tone = Math.min(1, Math.max(0, p.tone));
    const raw = m(rate, (x) => x * len, (x) => x * pitch);
    // tone: one-pole low-pass, left alone when fully bright
    if (tone < 0.995) { const fc = 300 * Math.pow(50, tone), a = 1 - Math.exp((-TAU * fc) / rate); let y = 0; for (let i = 0; i < raw.length; i++) { y += a * (raw[i] - y); raw[i] = y; } }
    const f0 = Math.min(Math.round(rate * 0.0006), raw.length >> 1), f1 = Math.min(Math.round(rate * 0.006), raw.length >> 1);
    for (let i = 0; i < raw.length; i++) { let e = 1; if (i < f0) e = i / f0; else if (raw.length - i < f1) e = (raw.length - i) / f1; raw[i] *= e; }
    let peak = 0; for (let i = 0; i < raw.length; i++) if (Math.abs(raw[i]) > peak) peak = Math.abs(raw[i]);
    const g = peak > 0 ? 0.89 / peak : 1;
    for (let i = 0; i < raw.length; i++) raw[i] *= g;
    return raw;
  },
});

export const EFFECTS: Effect[] = [
  fx('whoosh', 'Whoosh', 'A big sweep of air, for a quick move or a cut.', (r, L, P) => { const o = buf(L(1.0), r); band(o, r, 0, L(1.0), (u) => P(250 + 2600 * Math.sin(Math.PI * u)), bell(1.3), 11); return o; }),
  fx('swish', 'Swish', 'A short, bright swipe, for text or a quick slide.', (r, L, P) => { const o = buf(L(0.4), r); band(o, r, 0, L(0.4), (u) => P(1200 + 3200 * u), bell(1.1), 12, 1.2); return o; }),
  fx('swoosh-down', 'Swoosh down', 'A sweep that falls, for something dropping away.', (r, L, P) => { const o = buf(L(0.7), r); band(o, r, 0, L(0.7), (u) => P(3500 - 3000 * u), bell(0.9), 13); return o; }),
  fx('pop', 'Pop', 'A soft bubble pop, for text appearing.', (r, L, P) => { const o = buf(L(0.25), r); osc(o, r, 0, L(0.12), 'sine', (u) => P(520 - 360 * u), dec(6)); band(o, r, 0, L(0.02), () => P(2500), dec(4), 14); return o; }),
  fx('ding', 'Ding', 'A clear bell note, for a correct answer or a reveal.', (r, L, P) => { const o = buf(L(1.4), r); [[1, 1], [2.76, 0.35], [5.4, 0.15]].forEach(([m, a]) => osc(o, r, 0, L(1.4), 'sine', () => P(1320) * m, (u) => a * Math.exp(-5.5 * u / (m > 1 ? 1.6 : 1)))); return o; }),
  fx('ding-dong', 'Ding dong', 'A two-note doorbell.', (r, L, P) => { const o = buf(L(1.7), r); [[0, 880], [0.55, 660]].forEach(([t, f]) => { [[1, 1], [2.76, 0.3]].forEach(([m, a]) => osc(o, r, L(t), L(1.1), 'sine', () => P(f) * m, (u) => a * Math.exp(-5 * u))); }); return o; }),
  fx('riser', 'Riser', 'Tension that builds, for the moment before a drop.', (r, L, P) => { const o = buf(L(2.6), r); band(o, r, 0, L(2.6), (u) => P(200 + 5200 * u * u), (u) => 0.15 + 0.85 * u, 15, 2.5); osc(o, r, 0, L(2.6), 'saw', (u) => P(110 * Math.pow(16, u)), (u) => 0.12 * u); return o; }),
  fx('drop', 'Drop', 'A falling tone that ends in a deep thud.', (r, L, P) => { const o = buf(L(1.3), r); osc(o, r, 0, L(1.3), 'sine', (u) => P(700 * Math.pow(0.05, Math.min(1, u * 1.4)) + 35), (u) => (u < 0.7 ? 0.7 : 1) * Math.exp(-2.2 * u)); return o; }),
  fx('click', 'Click', 'A tiny tap, for buttons and typing.', (r, L, P) => { const o = buf(L(0.08), r); band(o, r, 0, L(0.02), () => P(3500), dec(5), 16, 1.0); osc(o, r, 0, L(0.05), 'sine', () => P(1800), dec(8)); return o; }),
  fx('shutter', 'Camera shutter', 'The click-clack of a camera taking a photo.', (r, L, P) => { const o = buf(L(0.3), r); band(o, r, 0, L(0.04), () => P(3000), dec(5), 17, 1.2); band(o, r, L(0.07), L(0.05), () => P(1800), dec(4.5), 18, 1.2); osc(o, r, 0, L(0.04), 'sine', () => P(180), dec(6)); return o; }),
  fx('bass-boom', 'Bass boom', 'A deep boom for impacts and titles.', (r, L, P) => { const o = buf(L(1.8), r); osc(o, r, 0, L(1.8), 'sine', (u) => P(75 * Math.pow(0.5, Math.min(1, u * 3))), dec(2.6)); band(o, r, 0, L(0.15), () => P(120), dec(5), 19, 0.8); return o; }),
  fx('glitch', 'Glitch', 'Broken digital stutter, for a glitchy cut.', (r, L, P) => { const secs = L(0.6), o = buf(secs, r), rnd = seeded(20); let t = 0; while (t < secs) { const d = 0.015 + rnd() * 0.05, kind = rnd(); if (kind < 0.35) band(o, r, t, d, () => P(800 + rnd() * 5000), () => 0.9, Math.floor(rnd() * 1e6)); else osc(o, r, t, d, rnd() < 0.5 ? 'square' : 'saw', () => P(100 + rnd() * 1500), () => 0.45); t += d + (rnd() < 0.3 ? 0.03 : 0); } return o; }),
  fx('typewriter', 'Typewriter', 'Keys being typed, ending with a carriage bell.', (r, L, P) => { const o = buf(L(1.6), r), rnd = seeded(21); let t = 0; for (let i = 0; i < 9; i++) { band(o, r, L(t), L(0.03), () => P(1800 + rnd() * 1200), dec(5), 22 + i, 1.1); osc(o, r, L(t), L(0.05), 'sine', () => P(130), dec(9)); t += 0.09 + rnd() * 0.08; } osc(o, r, L(1.15), L(0.4), 'sine', () => P(2400), (u) => 0.35 * Math.exp(-6 * u)); return o; }),
  fx('notification', 'Notification', 'Two rising notes, like a message arriving.', (r, L, P) => { const o = buf(L(0.7), r); osc(o, r, 0, L(0.25), 'tri', () => P(1047), (u) => Math.exp(-4 * u)); osc(o, r, L(0.14), L(0.5), 'tri', () => P(1568), (u) => Math.exp(-5 * u)); return o; }),
  fx('record-scratch', 'Record scratch', 'A DJ scratch, for a freeze-frame moment.', (r, L, P) => { const o = buf(L(0.7), r); osc(o, r, 0, L(0.7), 'saw', (u) => P(180 + 900 * Math.sin(Math.PI * 1.5 * u) ** 2 + 250 * Math.sin(u * 40)), (u) => 0.5 * (1 - u * u)); band(o, r, 0, L(0.7), (u) => P(1500 + 2000 * Math.sin(u * 22) ** 2), (u) => 0.6 * (1 - u), 23, 2.2); return o; }),
  fx('buzzer', 'Buzzer', 'A harsh wrong-answer buzz.', (r, L, P) => { const o = buf(L(0.8), r); osc(o, r, 0, L(0.8), 'square', () => P(110), (u) => (u < 0.9 ? 0.5 : 0.5 * (1 - u) * 10)); osc(o, r, 0, L(0.8), 'square', () => P(116), (u) => (u < 0.9 ? 0.4 : 0)); return o; }),
  fx('applause', 'Applause', 'A crowd clapping, made from noise bursts.', (r, L, P) => { const secs = L(2.6), o = buf(secs, r), rnd = seeded(24); const n = Math.round(secs * 90); for (let i = 0; i < n; i++) { const u = rnd(), env = Math.min(1, u * 8) * Math.min(1, (1 - u) * 3); if (rnd() < env) band(o, r, u * secs, 0.012 + rnd() * 0.01, () => P(1600 + rnd() * 2000), () => 0.6 + rnd() * 0.4, Math.floor(rnd() * 1e6), 0.9); } return o; }),
  fx('heartbeat', 'Heartbeat', 'Lub-dub, lub-dub, for tension.', (r, L, P) => { const o = buf(L(1.9), r); [0, 0.9].forEach((b) => { osc(o, r, L(b), L(0.18), 'sine', (u) => P(70 - 30 * u), (u) => 0.9 * Math.exp(-7 * u)); osc(o, r, L(b + 0.22), L(0.16), 'sine', (u) => P(60 - 25 * u), (u) => 0.65 * Math.exp(-8 * u)); }); return o; }),
  fx('tick-tock', 'Tick tock', 'A clock ticking, for countdowns.', (r, L, P) => { const o = buf(L(2.0), r); for (let i = 0; i < 4; i++) { const f = i % 2 ? 900 : 1300; band(o, r, L(i * 0.5), L(0.03), () => P(f * 2), dec(5), 25 + i, 1.2); osc(o, r, L(i * 0.5), L(0.06), 'sine', () => P(f), dec(9)); } return o; }),
  fx('laser', 'Laser', 'A zap, for games and sci-fi.', (r, L, P) => { const o = buf(L(0.35), r); osc(o, r, 0, L(0.35), 'saw', (u) => P(2800 * Math.pow(0.06, u)), (u) => Math.exp(-3 * u)); return o; }),
  fx('coin', 'Coin', 'The classic two-note game coin.', (r, L, P) => { const o = buf(L(0.55), r); osc(o, r, 0, L(0.09), 'square', () => P(988), () => 0.5); osc(o, r, L(0.09), L(0.45), 'square', () => P(1319), (u) => 0.5 * Math.exp(-5 * u)); return o; }),
  fx('power-up', 'Power up', 'A rising run of notes, for a win.', (r, L, P) => { const o = buf(L(0.9), r); [262, 330, 392, 523, 659, 784, 1047].forEach((f, i) => osc(o, r, L(i * 0.075), L(0.2), 'square', () => P(f), (u) => 0.4 * Math.exp(-3 * u))); return o; }),
  fx('error', 'Error', 'Two low beeps, for something wrong.', (r, L, P) => { const o = buf(L(0.6), r); [0, 0.27].forEach((t) => osc(o, r, L(t), L(0.2), 'saw', () => P(196), (u) => 0.5 * (u < 0.85 ? 1 : (1 - u) / 0.15))); return o; }),
  fx('chime', 'Success chime', 'A bright rising arpeggio, for done and saved.', (r, L, P) => { const o = buf(L(1.4), r); [523, 659, 784, 1047].forEach((f, i) => osc(o, r, L(i * 0.09), L(1.0), 'sine', () => P(f), (u) => 0.6 * Math.exp(-4.5 * u))); return o; }),
  fx('impact', 'Impact hit', 'A punchy hit, for a cut or a title slam.', (r, L, P) => { const o = buf(L(1.0), r); band(o, r, 0, L(0.5), (u) => P(900 * Math.pow(0.15, u)), dec(5), 31, 0.8); osc(o, r, 0, L(1.0), 'sine', (u) => P(95 * Math.pow(0.45, Math.min(1, u * 4))), dec(3.5)); return o; }),
  fx('bubble', 'Bubbles', 'Three watery blips.', (r, L, P) => { const o = buf(L(0.6), r); [[0, 420], [0.17, 560], [0.33, 380]].forEach(([t, f]) => osc(o, r, L(t), L(0.12), 'sine', (u) => P(f * (1 + 1.4 * u)), (u) => Math.exp(-5 * u))); return o; }),
  fx('whistle', 'Slide whistle', 'A rising wobbly whistle, for a cartoon.', (r, L, P) => { const o = buf(L(0.9), r); osc(o, r, 0, L(0.9), 'sine', (u) => P(700 + 1500 * u + 25 * Math.sin(u * 70)), (u) => bell(0.4)(u) * 0.8); return o; }),
  fx('sparkle', 'Sparkle', 'Tiny high twinkles, for magic and shine.', (r, L, P) => { const secs = L(1.3), o = buf(secs, r), rnd = seeded(32); for (let i = 0; i < 16; i++) osc(o, r, rnd() * secs * 0.8, 0.25, 'sine', () => P(3000 + rnd() * 3500), (u) => 0.4 * Math.exp(-9 * u)); return o; }),
  fx('tape-stop', 'Tape stop', 'Everything slows down and stops, like a switched-off tape.', (r, L, P) => { const o = buf(L(1.1), r); osc(o, r, 0, L(1.1), 'saw', (u) => P(520 * Math.pow(1 - u, 2) + 20), (u) => 0.5 * (1 - u * u)); osc(o, r, 0, L(1.1), 'square', (u) => P(260 * Math.pow(1 - u, 2) + 10), (u) => 0.3 * (1 - u * u)); return o; }),
  fx('stinger', 'Stinger', 'A short dramatic chord hit, for a reveal.', (r, L, P) => { const o = buf(L(1.2), r); [110, 165, 220, 277].forEach((f) => osc(o, r, 0, L(1.2), 'saw', () => P(f), atk(80, 3.2))); band(o, r, 0, L(0.2), () => P(500), dec(6), 33, 0.8); return o; }),
];

export const byId = (id: string) => EFFECTS.find((e) => e.id === id);
