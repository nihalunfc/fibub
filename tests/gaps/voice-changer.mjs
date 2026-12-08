import { near, eq, ok } from './_h.mjs';
import * as L from '../../src/lib/gaps/voice-changer.ts';

eq(Array.from(L.reverseChan(new Float32Array([1, 2, 3, 4]))), [4, 3, 2, 1], 'reverse flips the samples');
// Ring mod at 1 Hz on a 4 Hz rate: sin(2*pi*i/4) = 0, 1, 0, -1
eq(Array.from(L.ringMod(new Float32Array([1, 1, 1, 1]), 4, 1, 1)).map((v) => Math.round(v)), [0, 1, 0, -1], 'ring modulation multiplies by a sine');
eq(Array.from(L.ringMod(new Float32Array([0.5, 0.5]), 4, 1, 0)), [0.5, 0.5], 'ring mod with mix 0 leaves the sound alone');
// Echo: impulse at 0, rate 1000, delay 10 ms = 10 samples, feedback 0.5, mix 1
const e = L.echo(new Float32Array([1, 0, 0]), 1000, 10, 0.5, 1);
near(e[0], 1, 1e-9, 'echo keeps the dry sound'); near(e[10], 0.5, 1e-9, 'first repeat is half as loud'); near(e[20], 0.25, 1e-9, 'second repeat is a quarter');
ok(e.length > 3 + 10 * 5, 'echo is longer so the repeats are not cut');
const e0 = L.echo(new Float32Array([1, 0, 0]), 1000, 10, 0.5, 0);
near(e0[10], 0, 1e-9, 'echo with mix 0 has no repeats');
// Band-pass: a 1 kHz tone passes, 50 Hz and 10 kHz are cut (rate 44100)
const tone = (hz) => Float32Array.from({ length: 22050 }, (_, i) => Math.sin((2 * Math.PI * hz * i) / 44100));
const rms = (x) => { let s = 0; for (let i = 11025; i < x.length; i++) s += x[i] * x[i]; return Math.sqrt(s / (x.length - 11025)); };
ok(rms(L.bandpass(tone(1000), 44100, 300, 3400)) > 0.6, 'telephone keeps 1 kHz');
ok(rms(L.bandpass(tone(50), 44100, 300, 3400)) < 0.05, 'telephone cuts 50 Hz');
ok(rms(L.bandpass(tone(10000), 44100, 300, 3400)) < 0.05, 'telephone cuts 10 kHz');
// Convolution with a unit impulse delayed by 3 samples
eq(Array.from(L.convolve(new Float32Array([1, 2, 3]), new Float32Array([0, 0, 0, 1]))).map((v) => Math.round(v * 1e6) / 1e6), [0, 0, 0, 1, 2, 3], 'convolve with a delayed impulse delays the sound');
const big = Float32Array.from({ length: 70000 }, (_, i) => Math.sin(i / 50)), ir = Float32Array.from([0.5, 0.25]);
const c = L.convolve(big, ir);
near(c[40000], 0.5 * big[40000] + 0.25 * big[39999], 1e-4, 'convolve across blocks matches the direct sum');
const ri = L.reverbImpulse(8000, 1, 3);
eq(ri.length, 8000, 'reverb impulse is as long as the room');
let en = 0; for (const v of ri) en += v * v; near(en, 1, 1e-3, 'reverb impulse has unit energy');
ok(Math.abs(ri[7999]) < 0.01 * Math.max(...ri.map(Math.abs)) + 0.05, 'reverb impulse fades out');
const snd = { rate: 8000, chans: [Float32Array.from({ length: 8000 }, (_, i) => 0.5 * Math.sin(i / 10))] };
eq(L.applyEffect(snd, 'reverb', 0.5).chans[0].length, 8000 + 4000 - 1, 'reverb tail lengthens the sound');
eq(L.applyEffect(snd, 'speed', 2, true).chans[0].length, 4000, 'tape speed 2x halves the length');
ok(Math.max(...L.limitPeak([Float32Array.from([2, -1])])[0].map(Math.abs)) <= 0.98 + 1e-6, 'peaks are limited under 0.98');
