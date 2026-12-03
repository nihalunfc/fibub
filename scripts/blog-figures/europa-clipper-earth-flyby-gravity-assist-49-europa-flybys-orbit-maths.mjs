// Figures for src/blog/discoveries/europa-clipper-earth-flyby-gravity-assist-49-europa-flybys-orbit-maths.md, made with
// the maths of the Orbit transfer calculator (src/lib/sci/orbit.ts) and Jupiter's moons (src/lib/astro/jupiter.ts,
// which runs on astronomy-engine).
// Run: node scripts/blog-figures/europa-clipper-earth-flyby-gravity-assist-49-europa-flybys-orbit-maths.mjs
import { register } from 'node:module';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);
const fs = await import('node:fs');
const { hohmann, BODIES, AU } = await import('../../src/lib/sci/orbit.ts');
const { moonsAt, events } = await import('../../src/lib/astro/jupiter.ts');
const A = await import('astronomy-engine');
const { chart, figure, inject } = await import('./svg.mjs');

const ART = new URL('../../src/blog/discoveries/europa-clipper-earth-flyby-gravity-assist-49-europa-flybys-orbit-maths.md', import.meta.url);
const B = Object.fromEntries(BODIES.map((b) => [b.id, b]));
const DAY = 86400, YR = 365.25 * DAY;

// From the paper (Pappalardo et al. 2024, Space Sci Rev 220, 40, doi:10.1007/s11214-024-01070-5, CC BY 4.0): Jupiter
// orbit entry in 2030, then 49 Europa flybys at typical closest approach of 25-100 km.
// From NASA (the news): launch 14 Oct 2024, Mars flyby March 2025 at 884 km, Earth flyby 3 Dec 2026 at 3,140-3,450 km,
// Jupiter orbit in April 2030.
// Our assumption: circular, coplanar orbits for Earth (1 AU) and Jupiter (5.2034 AU) in the Hohmann comparison.
const hj = hohmann(B.sun.mu, AU, 5.2034 * AU), hm = hohmann(B.sun.mu, AU, 1.5237 * AU);
const flyby = (body, alt, vinf) => { const rp = B[body].radius + alt, s = 1 / (1 + (rp * vinf * vinf) / B[body].mu); return { turn: (2 * Math.asin(s) * 180) / Math.PI, dv: 2 * vinf * s }; };
const vesc = (body, alt) => { const r = B[body].radius + alt; return hohmann(B[body].mu, r, r).v1 * Math.SQRT2; };
const vinfs = Array.from({ length: 111 }, (_, i) => 1 + i * 0.1);
const best = (body, alt) => vinfs.reduce((m, v) => (flyby(body, alt, v).dv > m.dv ? { v, ...flyby(body, alt, v) } : m), { dv: 0 });
const t0 = Date.UTC(2026, 11, 3);
const rs = Array.from({ length: 720 }, (_, i) => { const m = A.JupiterMoons(new Date(t0 + i * 3600e3)).europa; return Math.hypot(m.x, m.y, m.z) * AU; });
const rE = rs.reduce((a, b) => a + b) / rs.length, he = hohmann(B.jupiter.mu, rE, rE);
const ecl = events(t0, t0 + 30 * 864e5).filter((e) => e.moon === 'Europa' && e.kind === 'Eclipse' && e.start);
const gaps = ecl.slice(1).map((e, i) => (e.start - ecl[i].start) / 864e5);
const res = {
  jupiter: { dv1: hj.dv1.toFixed(2), c3: (hj.dv1 ** 2).toFixed(1), dv2: hj.dv2.toFixed(2), years: (hj.tof / YR).toFixed(2), synodicYr: (hj.synodic / YR).toFixed(2), leadDeg: ((hj.lead * 180) / Math.PI).toFixed(1) },
  mars: { dv1: hm.dv1.toFixed(2), days: (hm.tof / DAY).toFixed(0) },
  cruiseYr: ((Date.UTC(2030, 3, 11) - Date.UTC(2024, 9, 14)) / 864e5 / 365.25).toFixed(2),
  vescEarth: [vesc('earth', 3140).toFixed(2), vesc('earth', 3450).toFixed(2)], vescMars: vesc('mars', 884).toFixed(2),
  earth3140: [3, 5, 7, 10].map((v) => ({ v, ...flyby('earth', 3140, v) })).map((o) => ({ v: o.v, turn: o.turn.toFixed(1), dv: o.dv.toFixed(2) })),
  mars884: [3, 5, 7, 10].map((v) => ({ v, ...flyby('mars', 884, v) })).map((o) => ({ v: o.v, turn: o.turn.toFixed(1), dv: o.dv.toFixed(2) })),
  bestEarth: { v: best('earth', 3140).v.toFixed(1), dv: best('earth', 3140).dv.toFixed(2) }, bestMars: { v: best('mars', 884).v.toFixed(1), dv: best('mars', 884).dv.toFixed(2) },
  europa: { r: rE.toFixed(0), rRJ: (rE / B.jupiter.radius).toFixed(2), v: he.v1.toFixed(2), Tdays: (he.T1 / DAY).toFixed(3), eclipseGapDays: gaps.map((g) => g.toFixed(4)), firstEclipses: ecl.slice(0, 3).map((e) => e.start.toISOString().slice(0, 16)) },
};
console.log(JSON.stringify(res, null, 1));

// Figure 1: the most a single flyby can change a spacecraft's speed around the Sun, against its approach speed.
const fig1 = chart({
  title: 'What one flyby can do: the bend in the path, as a speed change', xLabel: 'Approach speed relative to the planet, v∞ (km/s)', yLabel: 'Largest speed change (km/s)',
  series: [
    { name: 'Earth at 3,140 km', kind: 'line', x: vinfs, y: vinfs.map((v) => flyby('earth', 3140, v).dv) },
    { name: 'Mars at 884 km', kind: 'line', x: vinfs, y: vinfs.map((v) => flyby('mars', 884, v).dv), colour: 'var(--c-tools)' },
  ],
  xDomain: [0, 12], yDomain: [0, 8], yTicks: [0, 2, 4, 6, 8],
  desc: `Largest change of heliocentric speed from one flyby, 2 v-infinity sine of half the turn angle. Earth at 3,140 km peaks at ${res.bestEarth.dv} km/s near v-infinity ${res.bestEarth.v} km/s; Mars at 884 km peaks at ${res.bestMars.dv} km/s near ${res.bestMars.v} km/s.`,
  height: 270,
});
// Figure 2: Europa's east-west offset from Jupiter over 8 days, as the Jupiter's moons tool computes it.
const hrs = Array.from({ length: 8 * 24 + 1 }, (_, i) => i);
const fig2 = chart({
  title: 'Europa swings round Jupiter every 3.55 days', xLabel: 'Days from 3 December 2026, 00:00 UTC', yLabel: 'East of Jupiter (Jupiter radii)',
  series: [{ name: 'Europa', kind: 'line', x: hrs.map((h) => h / 24), y: hrs.map((h) => moonsAt(new Date(t0 + h * 3600e3)).moons[1].east), noLegend: true }],
  xDomain: [0, 8], yDomain: [-10, 10], yTicks: [-10, -5, 0, 5, 10], hlines: [{ y: 0, text: 'Jupiter' }],
  desc: `Europa's position east (positive) or west of Jupiter as seen from Earth, in Jupiter radii, from 3 to 11 December 2026. It swings out to about 9.4 Jupiter radii either side and back every 3.55 days.`,
  height: 260,
});
if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'flyby', figure(fig1, 'Figure 1. The most one flyby can change a spacecraft\'s speed around the Sun, 2 v∞ sin(δ/2), for the closest-approach distances of Europa Clipper\'s Earth flyby (3,140 km) and Mars flyby (884 km). Planet masses and radii come from the Orbit transfer calculator; the approach speeds are a range, not the spacecraft\'s actual values.'));
  md = inject(md, 'europa', figure(fig2, 'Figure 2. Europa\'s east-west offset from Jupiter as seen from Earth, from the same code as the Jupiter\'s moons tool (astronomy-engine). Its orbit takes 3.55 days.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
