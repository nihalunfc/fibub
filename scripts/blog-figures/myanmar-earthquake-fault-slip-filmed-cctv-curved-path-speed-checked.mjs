// Figures for src/blog/discoveries/myanmar-earthquake-fault-slip-filmed-cctv-curved-path-speed-checked.md,
// made with the maths of the Video motion tracker (src/lib/sci/phmotion.ts). The slip pulse is our own model, built from
// the numbers Kearse and Kaneko (2025) print; it is not their data. Run: node scripts/blog-figures/myanmar-earthquake-fault-slip-filmed-cctv-curved-path-speed-checked.mjs
import fs from 'node:fs';
import { analyse, gradient, toWorld } from '../../src/lib/sci/phmotion.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/myanmar-earthquake-fault-slip-filmed-cctv-curved-path-speed-checked.md', import.meta.url);
// Paper: slip 2.5 m in 1.3 s, peak speed 3.2 m/s about 0.5 s after the start, 1.2 m slipped by then, dip slip 0.3 m then 0.2 m,
// steepest rake 35°; the target moved +33, −13 px and the camera window −1, −7 px.
const V = 3.2, T0 = 0.5, T = 1.3, FPS = 24;
const px = Math.hypot(33 + 1, -13 + 7), SCALE = 0.072; // metres per pixel (2.5 m over `px` pixels, rounded)
// Our pulse: speed rises as the cube root of time (so that 1.2 m has slipped at the peak), then falls in a straight line.
export const speed = (t) => (t <= 0 || t >= T ? 0 : t < T0 ? V * Math.cbrt(t / T0) : (V * (T - t)) / (T - T0));
export const slip = (t) => (t <= 0 ? 0 : t < T0 ? 0.75 * V * T0 * (t / T0) ** (4 / 3) : t < T ? V * (0.375 + 0.4 - (T - t) ** 2 / (2 * (T - T0))) : V * 0.775);
// Dip slip against strike slip: starts at a rake of 35°, tops out at 0.3 m after 1.2 m, then settles at 0.2 m.
const END = slip(T), n = (Math.tan((35 * Math.PI) / 180) * 1.2) / 0.3;
export const dip = (s) => (s < 1.2 ? 0.3 * (1 - (1 - s / 1.2) ** n) : 0.3 - (0.1 * (s - 1.2)) / (END - 1.2));
const tri = (t, v) => (t <= 0 || t >= T ? 0 : t < T0 ? (v * t) / T0 : (v * (T - t)) / (T - T0));

// 0.2 s moving average, as in the paper.
const smooth = (t, v) => v.map((_, i) => { const k = v.filter((_, j) => Math.abs(t[j] - t[i]) <= 0.1 + 1e-9); return k.reduce((a, b) => a + b, 0) / k.length; });
let seed = 3; const R = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const G = () => Math.sqrt(-2 * Math.log(R())) * Math.cos(2 * Math.PI * R());
// One filmed version of the pulse: whole pixels, with extra random pixel error `sd`.
function film(sd, phase = 0) {
  const p = [];
  for (let i = -12; i < 48; i++) { const t = i / FPS + phase; p.push({ t, x: Math.round(100 + slip(t) / SCALE + sd * G()), y: 100 }); }
  const w = toWorld(p, 100, 100, SCALE), t = w.map((q) => q.t), x = w.map((q) => q.x), v = gradient(t, x);
  return { t, v, sm: smooth(t, v), slip: x.at(-1) - x[0] };
}
const stat = (a) => { const m = a.reduce((x, y) => x + y) / a.length; return `${m.toFixed(2)} ± ${Math.sqrt(a.reduce((x, y) => x + (y - m) ** 2, 0) / a.length).toFixed(2)}`; };
console.log('pixels', px.toFixed(1), 'mm per px', ((2500 / px)).toFixed(1), '0.3 m =', (0.3 / SCALE).toFixed(1), 'px; 0.25 m =', (0.25 / SCALE).toFixed(1), 'px');
console.log('slip at peak', slip(T0).toFixed(2), 'total', END.toFixed(2), 'fall only', (slip(T) - slip(T0)).toFixed(2), 'triangle', ((V * T) / 2).toFixed(2), 'triangle slip at peak', ((V * T0) / 2).toFixed(2), 'triangle peak for 2.5 m', (5 / T).toFixed(2));
console.log('acceleration', V / T0, 'deceleration', V / (T - T0), 'mean speed', (2.5 / T).toFixed(2));
console.log('mean rake to 1 m', ((Math.atan(dip(1)) * 180) / Math.PI).toFixed(1), 'whole slip', ((Math.atan(0.2 / 2.5) * 180) / Math.PI).toFixed(1), 'n', n.toFixed(2));
for (const sd of [0, 0.3, 1, 2]) { const f = Array.from({ length: 2000 }, () => film(sd, R() / FPS)); console.log('pixel error', sd, 'peak raw', stat(f.map((q) => Math.max(...q.v))), 'smoothed', stat(f.map((q) => Math.max(...q.sm))), 'slip', stat(f.map((q) => q.slip))); }
console.log('average rupture speed', (400 / 90).toFixed(1), 'km/s; pulse length', ((1.3 * 400) / 90).toFixed(1), 'km; share of time', (130 / 90).toFixed(1), '%');

// Points for "Check it yourself": every third frame (0.125 s), slip starting at 0.25 s; y in pixels grows downwards.
const pts = Array.from({ length: 15 }, (_, i) => { const t = i * 0.125, s = slip(t - 0.25); return { t, x: +(100 + s / SCALE).toFixed(0), y: +(100 + (s > 0 ? dip(s) : 0) / SCALE).toFixed(0) }; });
const a = analyse(toWorld(pts, 100, 100, SCALE));
console.log(pts.map((p) => `${p.t}, ${p.x}, ${p.y}`).join('\n'));
console.log('across', a.x.at(-1).toFixed(3), 'up', a.y.at(-1).toFixed(3), 'top speed', Math.max(...a.speed).toFixed(3), 'lowest y', Math.min(...a.y).toFixed(3));

const g = Array.from({ length: 76 }, (_, i) => +(-0.2 + i * 0.024).toFixed(3)), f = film(0.3);
const k = f.t.map((t, i) => [t, f.sm[i]]).filter(([t]) => t >= -0.2 && t <= 1.6);
const c1 = chart({ title: 'How fast the fault slipped', xLabel: 'Time since slip began (s)', yLabel: 'Speed (m/s)', xDomain: [-0.2, 1.6], yDomain: [-0.3, 4], yTicks: [0, 1, 2, 3, 4], series: [
  { name: 'our pulse', x: g, y: g.map((t) => +speed(t).toFixed(3)) },
  { name: 'straight up and down', x: g, y: g.map((t) => +tri(t, V).toFixed(3)), dash: '5 4', colour: 'var(--muted)' },
  { name: 'as filmed, smoothed', x: k.map((q) => q[0]), y: k.map((q) => +q[1].toFixed(3)), kind: 'dots', size: 3, colour: 'var(--c-tools)' },
], desc: 'Slip speed against time: a pulse that jumps to 3.2 m/s in half a second and falls to zero by 1.3 s, with the smoothed values a 24 frames per second camera would give.' });
const ss = Array.from({ length: 51 }, (_, i) => (i / 50) * END);
const c2 = chart({ title: 'The curved path of the far side', xLabel: 'Slip along the fault (m)', yLabel: 'Downward slip (m)', xDomain: [0, 2.6], yDomain: [0.6, -0.1], yTicks: [0, 0.1, 0.2, 0.3, 0.4, 0.5], series: [
  { name: 'our path', x: ss.map((v) => +v.toFixed(3)), y: ss.map((v) => +dip(v).toFixed(3)) },
  { name: 'paper: most and final', x: [1.2, END], y: [0.3, 0.2], errors: [0.25, 0.25], kind: 'dots', size: 4, colour: 'var(--c-tools)' },
], desc: 'Downward slip against slip along the fault: it grows to 0.3 m over the first 1.2 m, then eases to 0.2 m. Error bars of 0.25 m almost reach zero or pass it.' });
let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'speed', figure(c1, 'Figure 1. Our model pulse, built from the paper’s printed numbers, against a simple triangle with the same peak. Dots: what the Video motion tracker’s maths recovers from a simulated 24 frames per second film after a 0.2 s moving average.'));
md = inject(md, 'path', figure(c2, 'Figure 2. A path that fits the printed values: 35° at its steepest, 0.3 m down at most, 0.2 m at the end. Down is down on the chart, and the vertical scale is stretched. Bars show the paper’s ± 0.25 m.'));
fs.writeFileSync(ART, md);
