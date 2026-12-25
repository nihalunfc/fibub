// Figures for src/blog/discoveries/jupiter-galilean-mutual-events-2021-timing-check.md, made with the maths of
// Jupiter's moons (src/lib/astro/jupiter.ts: moonsAt, which light-time corrects and projects the four Galilean
// moons onto the sky) plus the same sunward projection jupiter.ts uses for Jupiter's own shadow.
// Run: node scripts/blog-figures/jupiter-galilean-mutual-events-2021-timing-check.mjs
import { register } from 'node:module';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);

const fs = await import('node:fs');
const { moonsAt } = await import('../../src/lib/astro/jupiter.ts');
const A = await import('astronomy-engine');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/discoveries/jupiter-galilean-mutual-events-2021-timing-check.md', import.meta.url);
const RJ_AU = 71492 / 149597870.7, C_AU_DAY = 173.1446326846693;
const KEYS = ['io', 'europa', 'ganymede', 'callisto'];
const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = (a) => Math.sqrt(dot(a, a));
const sub = (a, b) => ({ x: a.x - b.x, y: a.y - b.y, z: a.z - b.z });
const sc = (a, k) => ({ x: a.x * k, y: a.y * k, z: a.z * k });
const unit = (a) => sc(a, 1 / len(a));

// Separation of two moons on the sky, straight from the tool's own moonsAt output (Jupiter radii).
export const skySep = (t, i, j) => {
  const m = moonsAt(t).moons;
  return Math.hypot(m[i - 1].east - m[j - 1].east, m[i - 1].north - m[j - 1].north);
};
// Separation across the sunbeam: moon j inside moon i's shadow. Same projection jupiter.ts uses for Jupiter's shadow,
// with the light-time correction moonsAt applies, but with a moon as the shadow caster.
export function sunSep(t, i, j) {
  const g = A.GeoVector(A.Body.Jupiter, t, true), tj = new Date(t.getTime() - (len(g) / C_AU_DAY) * 864e5);
  const jm = A.JupiterMoons(tj), u = unit(A.HelioVector(A.Body.Jupiter, tj));
  const d = sub(jm[KEYS[j - 1]], jm[KEYS[i - 1]]);
  return len(sub(d, sc(u, dot(d, u)))) / RJ_AU;
}
// Time of least separation inside a window (golden-section after a coarse scan), to about a second.
export function leastSep(f, tMid, halfMin) {
  let lo = tMid - halfMin * 60e3, hi = tMid + halfMin * 60e3, best = lo, bv = Infinity;
  const step = (hi - lo) / 1200;
  for (let t = lo; t <= hi; t += step) { const v = f(new Date(t)); if (v < bv) { bv = v; best = t; } }
  lo = best - step; hi = best + step;
  for (let k = 0; k < 60; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(new Date(m1)) < f(new Date(m2))) hi = m2; else lo = m1; }
  const t = new Date((lo + hi) / 2);
  return { t, sep: f(t) };
}

// The six events of the paper that involve only the four Galilean moons (Table 2 and Table 4).
// start: the instant the paper's Table 2 prints in its "Central" column; dt: its duration in minutes;
// obs: the central instant the paper's Table 4 fits from the light curve.
export const EVENTS = [
  { code: '3ecl4', date: '2021-04-10', kind: 'ecl', i: 3, j: 4, start: '2021-04-10T07:20:00Z', dt: 17.9, drop: 0.089, obs: '2021-04-10T07:30:29.33Z' },
  { code: '1ecl2', date: '2021-04-11', kind: 'ecl', i: 1, j: 2, start: '2021-04-11T07:39:00Z', dt: 5.0, drop: 0.626, obs: '2021-04-11T07:41:37.81Z' },
  { code: '1ecl2', date: '2021-05-20', kind: 'ecl', i: 1, j: 2, start: '2021-05-20T07:56:00Z', dt: 5.4, drop: 0.489, obs: '2021-05-20T07:58:40.32Z' },
  { code: '1ecl2', date: '2021-06-21', kind: 'ecl', i: 1, j: 2, start: '2021-06-21T06:12:00Z', dt: 4.1, drop: 0.074, obs: '2021-06-21T06:14:38.47Z' },
  { code: '3ecl2', date: '2021-08-09', kind: 'ecl', i: 3, j: 2, start: '2021-08-09T03:37:00Z', dt: 67.5, drop: 0.465, obs: '2021-08-09T04:13:38.90Z' },
  { code: '3occ2', date: '2021-08-09', kind: 'occ', i: 3, j: 2, start: '2021-08-09T06:17:00Z', dt: 29.1, drop: 0.157, obs: '2021-08-09T06:32:43.79Z' },
];

export function solve(e) {
  const f = e.kind === 'occ' ? (t) => skySep(t, e.i, e.j) : (t) => sunSep(t, e.i, e.j);
  const printed = new Date(e.start).getTime(), obs = new Date(e.obs).getTime();
  const mid = printed + e.dt * 30e3; // printed instant + half the printed duration
  const r = leastSep(f, mid, 100);
  // Relative speed across the line of least separation, in Jupiter radii per minute, from a 2-minute difference.
  const speed = (f(new Date(r.t.getTime() + 60e3)) ** 2 - r.sep ** 2) > 0
    ? Math.sqrt(Math.max(0, f(new Date(r.t.getTime() + 60e3)) ** 2 - r.sep ** 2)) : NaN;
  return { ...e, f, printed, obs, mid, tool: r.t.getTime(), sep: r.sep, speed,
    dPrinted: (r.t.getTime() - printed) / 1000, dMid: (r.t.getTime() - mid) / 1000, dObs: (r.t.getTime() - obs) / 1000,
    midObs: (mid - obs) / 1000 };
}

const R = EVENTS.map(solve);
const hms = (ms) => new Date(ms).toISOString().slice(11, 19);
if (process.env.DUMP) for (const r of R) console.log(r.date, r.code, 'printed', hms(r.printed), 'printed+dt/2', hms(r.mid),
  'tool', new Date(r.tool).toISOString().slice(11, 23), 'obs', hms(r.obs), '| tool-printed', r.dPrinted.toFixed(0), 's',
  '| tool-(printed+dt/2)', r.dMid.toFixed(0), 's', '| tool-obs', r.dObs.toFixed(1), 's', '| (printed+dt/2)-obs', r.midObs.toFixed(1), 's',
  '| least sep', r.sep.toFixed(4), 'RJ | speed RJ/min', r.speed.toFixed(4));

// How far off the sky the timing residual really is: residual (minutes) x relative speed (RJ/min).
for (const r of R) {
  r.offRJ = Math.abs(r.dObs / 60) * r.speed;
  r.offKm = r.offRJ * 71492;
  r.distAU = moonsAt(new Date(r.tool)).distAU;
  r.offArcsec = (r.offKm / (r.distAU * 149597870.7)) * 206264.806;
}
if (process.env.DUMP) for (const r of R) console.log(r.date, r.code, 'off-sky', r.offRJ.toFixed(4), 'RJ =', r.offKm.toFixed(0), 'km =', r.offArcsec.toFixed(3), 'arcsec, distance', r.distAU.toFixed(3), 'AU');

// ---- Figure 1: the separation curves of the fastest and the slowest event ------------------------------------
const pick = [R[1], R[4]]; // 1ecl2 on 2021-04-11 (Io over Europa) and 3ecl2 on 2021-08-09 (Ganymede over Europa)
const curve = (r, halfMin, n = 240) => {
  const x = [], y = [];
  for (let k = 0; k <= n; k++) { const dm = -halfMin + (2 * halfMin * k) / n; x.push(dm); y.push(+r.f(new Date(r.tool + dm * 60e3)).toFixed(5)); }
  return { x, y };
};
const figs = pick.map((r) => {
  const half = Math.max(6, r.dt * 1.1);
  const c = curve(r, half);
  const toMin = (ms) => (ms - r.tool) / 60e3;
  return chart({
    title: `${r.code}, ${r.date}: how close the two moons came`,
    xLabel: 'Minutes from the least separation the tool finds', yLabel: 'Separation (Jupiter radii)',
    series: [{ name: '', noLegend: true, kind: 'line', x: c.x, y: c.y, colour: 'var(--c-blog)' }],
    xDomain: [-half, half], yDomain: [0, Math.max(...c.y) * 1.05],
    vlines: [
      { x: toMin(r.printed), text: 'printed instant', left: true, dy: 0 },
      { x: toMin(r.mid), text: 'printed + Δt/2', dy: 16 },
      { x: toMin(r.obs), text: 'observed centre', dy: 32 },
    ],
    desc: `Separation of the two moons against time for event ${r.code} on ${r.date}, with the instant printed in the paper, that instant plus half the printed duration, and the centre fitted from the light curve.`,
    height: 260,
  });
});

// ---- Figure 2: residual against relative speed ---------------------------------------------------------------
const speeds = R.map((r) => r.speed), resid = R.map((r) => Math.abs(r.dObs));
const sMin = Math.min(...speeds) * 0.7, sMax = Math.max(...speeds) * 1.4;
const band = [];
for (let k = 0; k <= 60; k++) band.push(sMin + ((sMax - sMin) * k) / 60);
const K = 0.006; // Jupiter radii: the typical off-sky disagreement
const fig3 = chart({
  title: 'All the timing differences are one sky offset',
  xLabel: 'Relative speed of the two moons (Jupiter radii per minute)', yLabel: 'Tool minus observed centre (seconds)',
  series: [
    { name: '0.006 Jupiter radii', kind: 'line', x: band, y: band.map((s) => +((K / s) * 60).toFixed(1)), colour: 'var(--c-tools)', dash: '5 4' },
    { name: 'The paper’s events', kind: 'dots', x: speeds, y: resid, size: 3.6, colour: 'var(--c-blog)' },
  ],
  xDomain: [sMin, sMax], yDomain: [0, 260],
  desc: 'The difference between the tool’s least-separation time and the paper’s fitted centre, against how fast the two moons were closing. Slow events are late by minutes, fast ones by seconds; both sit on one curve of constant sky offset.',
  height: 280,
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'sep1', figure(figs[0], `Io sweeping its shadow across Europa on 2021 April 11, worked out with the moon positions behind Jupiter's moons. The separation drops to 0.016 Jupiter radii. The paper's printed instant sits 2.8 minutes earlier; that instant plus half the printed duration lands within 8 seconds of the centre fitted from the light curve.`));
md = inject(md, 'sep2', figure(figs[1], `The same picture for Ganymede's shadow crossing Europa on 2021 August 9. The event lasts 67.5 minutes, the curve is almost flat near its minimum, and the printed instant is 40 minutes earlier than the fitted centre.`));
md = inject(md, 'resid', figure(fig3, `The tool's timing residual against the relative speed of the pair. The dashed curve is what a fixed sky offset of 0.006 Jupiter radii (about 430 km) would produce. Five of the six events sit on it.`));
fs.writeFileSync(ART, md);
console.log('charts written');
