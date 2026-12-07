// #T62 Jupiter's moons: the four Galilean moons projected onto the sky (east and north of Jupiter's centre in
// Jupiter radii, light-time corrected) and the transits, shadow transits, occultations and eclipses by Jupiter.
// General checks: the order and size of the four orbits, Io's period, Jupiter's apparent diameter, and that the
// event scanner finds all four kinds with sane starts and ends.
// New with the article on the 2021 mutual phenomena (Catani et al. 2023, MNRAS, doi:10.1093/mnras/stad3006,
// CC BY 4.0): the least-separation times of two of that paper's events, and the rule that each event's least
// separation sits nearer the printed instant plus half the printed duration than the printed instant alone.
// src/lib/astro/sky.ts and jupiter.ts need the loader hook below (extensionless relative imports, a JSON import).
import { register } from 'node:module';
const hooks = `export async function resolve(s,c,n){ if(s.endsWith('.json')) return n(s,{...c,importAttributes:{type:'json'}}); try{return await n(s,c);}catch(e){ if(s.startsWith('.')&&!/\\.\\w+$/.test(s)) return n(s+'.ts',c); throw e;} }
export async function load(u,c,n){ if(u.endsWith('.json')) return n(u,{...c,importAttributes:{type:'json'}}); return n(u,c);}`;
register('data:text/javascript,' + encodeURIComponent(hooks), import.meta.url);

export default async (check) => {
  const { moonsAt, events, MOONS } = await import('../../src/lib/astro/jupiter.ts');
  const A = await import('astronomy-engine');
  const abs = (a, b, tol) => Math.abs(a - b) <= tol; // absolute difference, not the relative near() some files use

  check('jupiter: four moons, named in order of distance', MOONS.join(',') === 'Io,Europa,Ganymede,Callisto');

  // Sky separation of a pair, from the tool's own east/north offsets (Jupiter radii).
  const sep = (t, i, j) => { const m = moonsAt(t).moons; return Math.hypot(m[i - 1].east - m[j - 1].east, m[i - 1].north - m[j - 1].north); };
  // Separation across the sunbeam: moon j inside moon i's shadow. Same projection jupiter.ts uses for Jupiter's
  // own shadow, with a moon as the caster.
  const RJ_AU = 71492 / 149597870.7, C_AU_DAY = 173.1446326846693, KEYS = ['io', 'europa', 'ganymede', 'callisto'];
  const dot = (a, b) => a.x * b.x + a.y * b.y + a.z * b.z, len = (a) => Math.sqrt(dot(a, a));
  const sunSep = (t, i, j) => {
    const g = A.GeoVector(A.Body.Jupiter, t, true), tj = new Date(t.getTime() - (len(g) / C_AU_DAY) * 864e5);
    const jm = A.JupiterMoons(tj), h = A.HelioVector(A.Body.Jupiter, tj), u = { x: h.x / len(h), y: h.y / len(h), z: h.z / len(h) };
    const a = jm[KEYS[i - 1]], b = jm[KEYS[j - 1]], d = { x: b.x - a.x, y: b.y - a.y, z: b.z - a.z };
    const al = dot(d, u);
    return len({ x: d.x - u.x * al, y: d.y - u.y * al, z: d.z - u.z * al }) / RJ_AU;
  };
  const least = (f, tMid, halfMin) => {
    let lo = tMid - halfMin * 60e3, hi = tMid + halfMin * 60e3, best = lo, bv = Infinity;
    const st = (hi - lo) / 600;
    for (let t = lo; t <= hi; t += st) { const v = f(new Date(t)); if (v < bv) { bv = v; best = t; } }
    lo = best - st; hi = best + st;
    for (let k = 0; k < 50; k++) { const m1 = lo + (hi - lo) * 0.382, m2 = lo + (hi - lo) * 0.618; if (f(new Date(m1)) < f(new Date(m2))) hi = m2; else lo = m1; }
    const t = new Date((lo + hi) / 2);
    return { t, sep: f(t) };
  };

  // --- General physics -------------------------------------------------------------------------------------
  const t0 = Date.UTC(2024, 10, 7);
  const mx = [0, 0, 0, 0];
  for (let k = 0; k <= 340; k++) { const m = moonsAt(new Date(t0 + (k * 864e5) / 20)).moons; m.forEach((s, i) => { mx[i] = Math.max(mx[i], Math.hypot(s.east, s.north)); }); }
  check('jupiter: greatest sky separations grow Io < Europa < Ganymede < Callisto', mx[0] < mx[1] && mx[1] < mx[2] && mx[2] < mx[3]);
  check('jupiter: greatest separations match the orbit radii in Jupiter radii (5.9, 9.4, 15.0, 26.4)',
    abs(mx[0], 5.9, 0.3) && abs(mx[1], 9.4, 0.4) && abs(mx[2], 15.0, 0.5) && abs(mx[3], 26.4, 0.8));

  let prev = moonsAt(new Date(t0)).moons[0].east;
  const cross = [];
  for (let k = 1; k <= 1920; k++) { const t = t0 + k * 9e5, e = moonsAt(new Date(t)).moons[0].east; if (prev < 0 && e >= 0) cross.push(t); prev = e; }
  const ioDays = (cross[cross.length - 1] - cross[0]) / (cross.length - 1) / 864e5;
  check("jupiter: Io's east-west swing repeats in its 1.769-day period", cross.length >= 10 && abs(ioDays, 1.7691, 0.01));

  let dLo = 1e9, dHi = 0;
  for (let k = 0; k < 365; k++) { const m = moonsAt(new Date(Date.UTC(2024, 0, 1) + k * 864e5)); dLo = Math.min(dLo, 2 * m.radiusArcsec); dHi = Math.max(dHi, 2 * m.radiusArcsec); }
  check("jupiter: apparent diameter runs over about 31 to 49 arcseconds in a year", dLo > 30 && dLo < 34 && dHi > 46 && dHi < 51);

  const ev = events(Date.UTC(2024, 0, 15), Date.UTC(2024, 0, 18), 4);
  const kinds = new Set(ev.map((e) => e.kind));
  check('jupiter: three days of events include all four kinds', ev.length > 8 && kinds.has('Transit') && kinds.has('Shadow transit') && kinds.has('Occultation') && kinds.has('Eclipse'));
  check('jupiter: every finished event starts before it ends', ev.every((e) => !e.start || !e.end || e.start < e.end));
  const ecl = ev.find((e) => e.kind === 'Eclipse' && e.start && e.end);
  const em = moonsAt(new Date((ecl.start.getTime() + ecl.end.getTime()) / 2)).moons[MOONS.indexOf(ecl.moon)];
  check("jupiter: mid-eclipse the moon is flagged eclipsed and is clear of the disc on the sky", em.eclipsed && Math.hypot(em.east, em.north) > 1);
  const occ = ev.find((e) => e.kind === 'Occultation' && e.start && e.end);
  const om = moonsAt(new Date((occ.start.getTime() + occ.end.getTime()) / 2)).moons[MOONS.indexOf(occ.moon)];
  check('jupiter: mid-occultation the moon is behind the planet and inside the disc', om.occulted && om.behind && Math.hypot(om.east, om.north) < 1);

  // --- The paper's events ----------------------------------------------------------------------------------
  const g1 = sep(new Date('2021-08-09T06:35:31Z'), 3, 2);
  check('jupiter: Ganymede and Europa within 0.04 Jupiter radii at 2021-08-09 06:35:31 UT (3occ2)', g1 < 0.04);
  const l1 = least((t) => sep(t, 3, 2), Date.UTC(2021, 7, 9, 6, 31, 33), 60);
  check('jupiter: least sky separation of that pair within 30 s of 06:35:31 UT', abs(l1.t.getTime(), Date.parse('2021-08-09T06:35:31Z'), 30e3) && abs(l1.sep, 0.0379, 0.002));
  const l2 = least((t) => sunSep(t, 1, 2), Date.UTC(2021, 3, 11, 7, 41, 30), 30);
  check('jupiter: Io-Europa shadow eclipse least separation within 30 s of 2021-04-11 07:41:50 UT',
    abs(l2.t.getTime(), Date.parse('2021-04-11T07:41:50Z'), 30e3) && l2.sep < 0.02);

  // Each printed instant is a beginning: the least separation is nearer to instant + Δt/2 than to the instant.
  const PRINTED = [
    { kind: 'ecl', i: 3, j: 4, start: '2021-04-10T07:20:00Z', dt: 17.9 },
    { kind: 'ecl', i: 1, j: 2, start: '2021-04-11T07:39:00Z', dt: 5.0 },
    { kind: 'ecl', i: 1, j: 2, start: '2021-05-20T07:56:00Z', dt: 5.4 },
    { kind: 'ecl', i: 1, j: 2, start: '2021-06-21T06:12:00Z', dt: 4.1 },
    { kind: 'ecl', i: 3, j: 2, start: '2021-08-09T03:37:00Z', dt: 67.5 },
    { kind: 'occ', i: 3, j: 2, start: '2021-08-09T06:17:00Z', dt: 29.1 },
  ];
  const nearer = PRINTED.every((e) => {
    const f = e.kind === 'occ' ? (t) => sep(t, e.i, e.j) : (t) => sunSep(t, e.i, e.j);
    const p = Date.parse(e.start), mid = p + e.dt * 30e3;
    const t = least(f, mid, 100).t.getTime();
    return Math.abs(t - mid) < Math.abs(t - p);
  });
  check("jupiter: all six 2021 events peak nearer the printed instant plus half the duration than the instant itself", nearer);
};
