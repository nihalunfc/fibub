// Figures for src/blog/discoveries/quadrantids-parent-2003-eh1-passed-0-1-au-from-sun-1500-years-ago-orbit-heat-and-2027-peak-checked.md,
// made with the maths of the Meteor shower planner (src/lib/astro/meteors.ts, src/lib/astro/sky.ts), Orbit elements
// (src/lib/sci/orbitel.ts) and the integrator of the Three-body tool (Dopri and propagate in src/lib/sci/three-body.ts).
// The backward run is our own: the Sun, Venus, Earth with the Moon, Jupiter and Saturn, and a massless asteroid.
// Run: node scripts/blog-figures/quadrantids-parent-2003-eh1-passed-0-1-au-from-sun-1500-years-ago-orbit-heat-and-2027-peak-checked.mjs   (about 30 s)
import fs from 'node:fs';
import { register } from 'node:module';
import * as A from 'astronomy-engine';
import { toState, fromState, aOf, info, pFromA, meanToAnomaly, anomalyToNu } from '../../src/lib/sci/orbitel.ts';
import { Dopri, propagate } from '../../src/lib/sci/three-body.ts';
import { AU, BODIES } from '../../src/lib/sci/orbit.ts';
import { chart, figure, inject } from './svg.mjs';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const { SHOWERS, showerPeak } = await import('../../src/lib/astro/sky.ts');
const { meteorNight, peakNight } = await import('../../src/lib/astro/meteors.ts');

const ART = new URL('../../src/blog/discoveries/quadrantids-parent-2003-eh1-passed-0-1-au-from-sun-1500-years-ago-orbit-heat-and-2027-peak-checked.md', import.meta.url);
const MU = BODIES.find((b) => b.id === 'sun').mu, rad = Math.PI / 180;

// 1. Numbers printed in Kareta et al. (2021), PSJ 2, 31, Table 1, and what follows from them.
const P = { a: 3.123, e: 0.619, i: 70.84 };
const now = info({ p: pFromA(P.a * AU, P.e), e: P.e, i: P.i, raan: 283, argp: 171.3, nu: 0 }, MU);
const TJ = (a, e, i, aj = 5.2044) => aj / a + 2 * Math.cos(i * rad) * Math.sqrt((a / aj) * (1 - e * e)); // 5.2044 au: Jupiter, our input
const heat = (q) => 373 / Math.sqrt(q); // the paper's rule
const own = (1361 * (1 - 0.02) / (1.1 * 0.9 * 5.670374419e-8)) ** 0.25; // the same inputs put through the formula
const km = (pv, H = 16.1) => (1329 / Math.sqrt(pv)) * 10 ** (-H / 5);
// Speed of meteors on this orbit when they meet the Earth (0.9833 au from the Sun in early January).
const r = 0.9833, vh = Math.sqrt((MU / AU) * (2 / r - 1 / P.a)), ve = Math.sqrt((MU / AU) * (2 / r - 1));
const vt = (Math.sqrt((MU / AU) * P.a * (1 - P.e ** 2)) / r) * Math.cos(P.i * rad);
const vg = Math.sqrt(vh * vh + ve * ve - 2 * ve * vt), vInf = Math.sqrt(vg * vg + 11.18 ** 2);

// 2. Our own backward run. Elements: JPL Small-Body Database, epoch JD 2461200.5; planets: astronomy-engine.
const GM = (2 * Math.PI) ** 2, eps = 23.4392911 * rad, D = 365.25, JD0 = 2461200.5;
const ecl = ([x, y, z]) => [x, Math.cos(eps) * y + Math.sin(eps) * z, -Math.sin(eps) * y + Math.cos(eps) * z];
const J = { a: 3.122961104823, e: 0.61865853750, i: 70.874654839, om: 283.001217885, w: 171.338853949, tp: 2460759.76518960 };
const date = new Date((JD0 - 2440587.5) * 864e5);
const planets = [['Venus', 1 / 408523.7], ['EMB', 1 / 328900.56], ['Jupiter', 1 / 1047.3486], ['Saturn', 1 / 3497.898]].map(([b, m]) => { const s = A.HelioState(b, date); return { m, r: ecl([s.x, s.y, s.z]), v: ecl([s.vx * D, s.vy * D, s.vz * D]) }; });
function back(da, years = 2000, step = 20) {
  const a = J.a + da, M = ((2 * Math.PI) / a ** 1.5) * ((JD0 - J.tp) / D), nu = anomalyToNu(meanToAnomaly(M, J.e), J.e) / rad;
  const st = toState({ p: a * (1 - J.e ** 2), e: J.e, i: J.i, raan: J.om, argp: J.w, nu }, GM);
  const K = planets.length, n = 6 * (K + 1), y0 = new Float64Array(n);
  [st, ...planets].forEach((b, j) => { for (let k = 0; k < 3; k++) { y0[6 * j + k] = b.r[k]; y0[6 * j + 3 + k] = -b.v[k]; } }); // reversed speeds: time runs backwards
  const f = (_t, y, d) => {
    let sx = 0, sy = 0, sz = 0;
    for (let j = 1; j <= K; j++) { const o = 6 * j, g = (GM * planets[j - 1].m) / (y[o] ** 2 + y[o + 1] ** 2 + y[o + 2] ** 2) ** 1.5; sx += g * y[o]; sy += g * y[o + 1]; sz += g * y[o + 2]; }
    for (let j = 0; j <= K; j++) {
      const o = 6 * j, g0 = GM / (y[o] ** 2 + y[o + 1] ** 2 + y[o + 2] ** 2) ** 1.5; let ax = -g0 * y[o] - sx, ay = -g0 * y[o + 1] - sy, az = -g0 * y[o + 2] - sz;
      for (let l = 1; l <= K; l++) if (l !== j) { const p = 6 * l, dx = y[p] - y[o], dy = y[p + 1] - y[o + 1], dz = y[p + 2] - y[o + 2], g = (GM * planets[l - 1].m) / (dx * dx + dy * dy + dz * dz) ** 1.5; ax += g * dx; ay += g * dy; az += g * dz; }
      d[o] = y[o + 3]; d[o + 1] = y[o + 4]; d[o + 2] = y[o + 5]; d[o + 3] = ax; d[o + 4] = ay; d[o + 5] = az;
    }
  };
  const solver = new Dopri(f, n); let y = y0; const out = [];
  for (let t = 0; t <= years; t += step) {
    const g = fromState([y[0], y[1], y[2]], [y[3], y[4], y[5]], GM), ax = aOf(g.p, g.e); out.push({ t, q: ax * (1 - g.e), e: g.e, i: 180 - g.i, a: ax }); // reversed speeds flip the orbit's axis
    y = propagate(solver, y, step, { rtol: 1e-9, atol: 1e-12, h0: 1e-3 }).y;
  }
  return out;
}
const runs = [0, -0.002, -0.001, 0.001, 0.002].map((da) => ({ da, o: back(da) }));
const low = runs.map(({ da, o }) => ({ da, ...o.reduce((m, p) => (p.q < m.q ? p : m)) }));

// 3. The 2027 peak and rates.
const Q = SHOWERS.find((s) => s.name === 'Quadrantids'), peak = showerPeak(Q, 2027);
const PL = { London: [51.51, -0.13, 11], Toronto: [43.65, -79.38, 76], Delhi: [28.61, 77.21, 216], Vancouver: [49.28, -123.12, 70] };
const FWHM = 4; // hours, IMO: the usual maximum lasts about 4 hours; the bell shape is our assumption
const profile = (t) => Math.exp(-4 * Math.LN2 * ((t - peak) / 3600e3 / FWHM) ** 2);
const nights = Object.fromEntries(Object.entries(PL).map(([name, [lat, lon, elev]]) => [name, meteorNight({ name, lat, lon, elev, tz: 'UTC' }, peakNight(peak, lon), Q, 6)]));
const summary = Object.fromEntries(Object.entries(nights).map(([k, n]) => { const w = n.hours.map((h) => ({ t: h.time.toISOString().slice(5, 16), r: h.rate * profile(h.time), alt: h.radiantAlt })); const b = w.reduce((m, h) => (h.r > m.r ? h : m)); return [k, { tool: [n.best.time.toISOString().slice(5, 16), +n.best.rate.toFixed(1), +n.best.radiantAlt.toFixed(0)], bell: [b.t, +b.r.toFixed(1), +b.alt.toFixed(0)], moon: +n.night.moonIllum.toFixed(2), moonUp: +n.best.moonAlt.toFixed(0) }]; }));
console.log(JSON.stringify({
  now: { q: now.rp / AU, Q: now.ra / AU, years: now.period / 86400 / 365.25, qkm: now.rp, akm: P.a * AU, vp: now.vp }, TJ: TJ(P.a, P.e, P.i), vh, ve, vg, vInf,
  heat: { now: heat(now.rp / AU), then: heat(0.0981), lo: heat(0.109), hi: heat(0.082), own, ownThen: own / Math.sqrt(0.0981), p249: heat(2.776 * (1 - 0.816)), p364: heat(2.877 * (1 - 0.723)) }, sunlight: (1.19 / 0.0981) ** 2,
  km: [0.03, 0.06].map((p) => km(p)), pvFor4: (1329 * 10 ** (-16.1 / 5) / 4) ** 2, then: { vp: Math.sqrt((MU / AU) * (2 / 0.0981 - 1 / P.a)) }, low, peak: [2025, 2026, 2027, 2028].map((y) => showerPeak(Q, y).toISOString()), summary,
}, null, 1));

const fig1 = chart({
  title: 'Closest distance to the Sun, run backwards', xLabel: 'Years before now', yLabel: 'Perihelion distance (au)',
  series: [
    ...[1, 4].map((k, n) => ({ name: n ? '' : 'orbit size shifted by 0.002 au', noLegend: !!n, colour: 'var(--muted)', dash: n ? '2 3' : '5 4', x: runs[k].o.map((p) => p.t), y: runs[k].o.map((p) => +p.q.toFixed(3)) })),
    { name: 'today’s orbit', colour: 'var(--c-blog)', x: runs[0].o.map((p) => p.t), y: runs[0].o.map((p) => +p.q.toFixed(3)) },
  ],
  xDomain: [0, 2000], yDomain: [0, 1.4], xTicks: [0, 500, 1000, 1500], hlines: [{ y: 0.098, text: '' }], xFmt: (t) => t.toLocaleString('en-US'),
  desc: `The perihelion distance falls from 1.19 au today to about ${low[0].q.toFixed(2)} au some ${low[0].t} years ago, then rises again.`, height: 310,
});
const qs = Array.from({ length: 66 }, (_, k) => +(0.07 + k * 0.02).toFixed(3));
const fig2 = chart({
  title: 'Temperature at closest approach to the Sun', xLabel: 'Closest distance to the Sun (au)', yLabel: 'Temperature (K)',
  series: [
    { name: 'the paper’s rule, 373 K ÷ √q', x: qs, y: qs.map((q) => Math.round(heat(q))) },
    { name: '2003 EH1 then and now', kind: 'dots', size: 5, colour: 'var(--ink)', x: [0.0981, 1.19], y: [Math.round(heat(0.0981)), Math.round(heat(1.19))] },
  ],
  xDomain: [0, 1.4], yDomain: [0, 1500], yFmt: (t) => t.toLocaleString('en-US'),
  desc: 'Temperature rises steeply close to the Sun. The rule gives 342 kelvin at 1.19 au, where the asteroid turns today, and 1,191 kelvin at 0.098 au.', height: 290,
});
const hrs = (n) => n.hours.map((h) => +((h.time - Date.UTC(2027, 0, 4)) / 3600e3).toFixed(2));
const fig3 = chart({
  title: 'Quadrantids, night of 3 to 4 January 2027', xLabel: 'Hour, UTC, on 4 January (negative: 3 January)', yLabel: 'Meteors an hour, one observer',
  series: [
    { name: 'London', x: hrs(nights.London), y: nights.London.hours.map((h) => +(h.rate * profile(h.time)).toFixed(1)) },
    { name: 'Toronto', dash: '6 4', x: hrs(nights.Toronto), y: nights.Toronto.hours.map((h) => +(h.rate * profile(h.time)).toFixed(1)) },
  ],
  xDomain: [-4, 12], yDomain: [0, 50], vlines: [{ x: (peak - Date.UTC(2027, 0, 4)) / 3600e3, text: 'peak' }],
  desc: 'Expected meteors an hour under a rural sky, with the peak lasting about 4 hours. London reaches about 41 an hour near 04:00 UTC. Toronto stays under 10 because the radiant is low when the peak comes.', height: 300,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'past', figure(fig1, 'Figure 1. Our own backward run with the Sun, Venus, Earth, Jupiter and Saturn. The dashed line across the chart is the paper’s middle value, 0.098 au. The broken curves start from an orbit 0.002 au smaller or larger.'));
  md = inject(md, 'heat', figure(fig2, 'Figure 2. The paper’s temperature rule, with the two points it gives for 2003 EH1.'));
  md = inject(md, 'rates', figure(fig3, 'Figure 3. The planner’s rates for a rural sky (stars to magnitude 6.0), multiplied by a 4-hour bell curve around the peak. The bell shape is our assumption.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2, fig3].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
