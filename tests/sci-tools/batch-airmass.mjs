// #833 Batch airmass: target list parsing, airmass formulas, altitudes from astronomy-engine (with annual
// aberration) against astropy 8.0 AltAz (IERS data bundled, no download), transit, hours below a limit, Moon.
import * as M from '../../src/lib/sci/airmass.ts';
import * as A from 'astronomy-engine';

export default async (check, h) => {
  const site = { lat: 43.65, lon: -79.38, elev: 100 }, obs = new A.Observer(site.lat, site.lon, site.elev);
  const { targets, bad } = M.parseTargets('name, ra, dec\nOrion-ish, 05 35 17.3, -05 23 28\nPleiades-ish, 03:47:24, +24:07:00\nPole-ish 02h31m49s +89d15m51s\nCustom 280.0 -20.5\nSpaced 18 36 56.3 +38 47 01\nBad, 25 00 00, 10');
  check('airmass: target list: comma, colon, h m s, decimal-degree and space-separated forms; a bad RA is reported', targets.length === 5 && bad.length === 1 && bad[0].line === 7 && Math.abs(targets[0].ra - 83.82208333333332) < 1e-12 && Math.abs(targets[0].dec + 5.391111111111112) < 1e-12 && Math.abs(targets[2].dec - 89.26416666666667) < 1e-12 && targets[3].ra === 280 && targets[4].name === 'Spaced' && Math.abs(targets[4].ra - (18 + 36 / 60 + 56.3 / 3600) * 15) < 1e-9);
  check('airmass: decimal RA read as hours when asked', M.parseTargets('X 18.5 10', true).targets[0].ra === 277.5 && M.parseTargets('X 18.5 10').targets[0].ra === 18.5);
  const ref = { 0: { alt: [24.03689466552583, 40.86869560695063, 9.599841444481953], az: [124.55609366968453, 184.71132423017323, 252.98381931656627], ref: [24.07276720910043, 40.88728162371043, 9.690589619186488] }, 1: { alt: [63.401896662909124, 58.39757693799238, 10.904761075347702], az: [129.7829462229693, 242.00365892911557, 293.1498724782947], ref: [63.40996147268584, 58.4074848178105, 10.985315968166548] }, 2: { alt: [44.25835058331263, 44.11630007661201, 43.44694034280193], az: [0.17306782951448013, 359.4312096662819, 359.1906645729169], ref: [44.27486087586765, 44.132892228120696, 43.46392389323597] } };
  const times = ['2026-01-15T00:00:00Z', '2026-01-15T03:30:00Z', '2026-01-15T08:00:00Z'].map((s) => new Date(s));
  let worst = 0, worstAz = 0, worstR = 0;
  for (const [k, r] of Object.entries(ref)) times.forEach((t, j) => { const tg = targets[+k], g = M.altAz(tg.ra, tg.dec, t, obs, false), a = M.altAz(tg.ra, tg.dec, t, obs, true); worst = Math.max(worst, Math.abs(g.alt - r.alt[j]) * 3600); worstAz = Math.max(worstAz, Math.abs(((g.az - r.az[j] + 540) % 360) - 180) * 3600 * Math.cos(r.alt[j] * Math.PI / 180)); worstR = Math.max(worstR, Math.abs(a.alt - r.ref[j]) * 3600); });
  check(`airmass: altitude and azimuth match astropy AltAz within 2″ (worst ${worst.toFixed(2)}″ alt, ${worstAz.toFixed(2)}″ az) for 3 targets at 3 times`, worst < 2 && worstAz < 2);
  check(`airmass: refracted altitude matches astropy (1010 hPa, 10 °C) within 15″ above 9° (worst ${worstR.toFixed(1)}″)`, worstR < 15);
  check('airmass: formulas at 10°, 30°, 60° altitude match NumPy (sec z, Hardie, Kasten-Young, Pickering)', (() => { const r = { secz: [5.758770483143631, 1.9999999999999996, 1.1547005383792515], hardie: [5.597910510253263, 1.9944999999999995, 1.1543476960777799], ky: [5.5860358798512, 1.9942928525292494, 1.1539922333636758], pickering: [5.5807371486818935, 1.9931538464145713, 1.1540579205733472] }; return Object.entries(r).every(([f, v]) => [10, 30, 60].every((h, i) => Math.abs(M.airmass(h, f) - v[i]) < 1e-12)); })());
  check('airmass: all formulas give 1 at the zenith; Kasten-Young 37.92 and Pickering 38.75 at the horizon; nothing below it', ['secz', 'hardie', 'ky', 'pickering'].every((f) => Math.abs(M.airmass(90, f) - 1) < 1e-3) && Math.abs(M.airmass(1e-9, 'ky') - 37.92) < 0.05 && Math.abs(M.airmass(1e-9, 'pickering') - 38.75) < 0.01 && M.airmass(-1, 'secz') === Infinity);
  check('airmass: altitude for X = 2: 30° (sec z), 29.90497° (Kasten-Young, brentq)', Math.abs(M.altitudeFor(2, 'secz') - 30) < 1e-9 && Math.abs(M.altitudeFor(2, 'ky') - 29.90497042648956) < 1e-9 && Math.abs(M.airmass(M.altitudeFor(1.5, 'hardie'), 'hardie') - 1.5) < 1e-9);
  const p = M.plan(targets[0], site, new Date('2026-01-14T23:00:00Z'), new Date('2026-01-15T11:00:00Z'), { formula: 'ky', refraction: false, limit: 2, stepMin: 60 });
  check(`airmass: transit 03:15:44 UTC at 40.9751° (astropy, 0.5 s grid) within 3 s (${p.transit.toISOString()})`, Math.abs(p.transit.getTime() - Date.parse('2026-01-15T03:15:44Z')) < 3000 && Math.abs(p.transitAlt - 40.97510113219403) < 1e-3 && Math.abs(p.best - p.transit) < 3000);
  check(`airmass: hours with Kasten-Young X ≤ 2: 5.1289 h (astropy, 2 s grid) within 0.002 h (${p.hoursBelow.toFixed(4)})`, Math.abs(p.hoursBelow - 5.128888888888889) < 0.002 && p.samples.length === 13 && p.firstBelow && p.lastBelow);
  check(`airmass: Moon 144.776° from the target at its best time (astropy get_body, within 0.01°: ${p.moonAtBest.toFixed(4)})`, Math.abs(p.moonAtBest - 144.7763546309229) < 0.01 && p.moonMin <= p.moonAtBest + 1);
  { const q = M.plan(targets[3], site, new Date('2026-01-15T00:00:00Z'), new Date('2026-01-15T08:00:00Z'), { formula: 'secz', refraction: true, limit: 2, stepMin: 30 }); check('airmass: a target that stays down all night: never up, 0 hours', q.neverUp && q.hoursBelow === 0 && q.firstBelow === null && q.samples.every((s) => s.X === Infinity)); }
  // NGC 1566 from Paranal on the night of 23 August 2025, the VLT/FORS2 campaign of Marin et al. (2026),
  // A&A 709: A188 (CC BY 4.0), as used in /blog/discoveries/ngc-1566-spectropolarimetry-airmass-track-paranal-campaign/.
  check('airmass: NGC 1566 from Paranal transits at 10:50:19 UT, 59.7676° up (airmass 1.1567), but reaches only 1.1866 before dawn', (() => {
    const t = M.parseTargets('NGC 1566, 04 20 00.394, -54 56 16.60').targets[0];
    const paranal = { lat: -24.6275, lon: -70.4044, elev: 2635 };
    const p = M.plan(t, paranal, new Date('2025-08-23T23:43:00Z'), new Date('2025-08-24T09:44:00Z'), { formula: 'ky', refraction: true, limit: 1.3, stepMin: 60 });
    return Math.abs(t.ra - 65.00164166666666) < 1e-9 && Math.abs(t.dec + 54.93794444444444) < 1e-9
      && Math.abs(p.transit.getTime() - Date.parse('2025-08-24T10:50:19Z')) < 2000
      && Math.abs(p.transitAlt - 59.7675669) < 1e-5 && Math.abs(M.airmass(p.transitAlt, 'ky') - 1.1567051) < 1e-6
      && Math.abs(p.bestX - 1.1866487) < 1e-6 && Math.abs(p.hoursBelow - 1.2333750) < 1e-5
      && Math.abs(p.moonAtBest - 102.1986027) < 1e-5;
  })());
  check('airmass: separation: 90° between the pole and the equator, 1° steps along the equator', Math.abs(M.separation(0, 90, 123, 0) - 90) < 1e-12 && Math.abs(M.separation(10, 0, 11, 0) - 1) < 1e-12);

  // ---- Added with the article on nighttime aerosol depth from all-sky cameras (AMT 18: 2847, 2025) ----
  // Every formula is 1 at the zenith and rises towards the horizon, and sec z is the largest of the four.
  for (const f of ['secz', 'hardie', 'ky', 'pickering']) {
    // sec z and Hardie are exactly 1 at the zenith; Kasten-Young's fit gives 0.99971 there and Pickering 1.0000002.
    h.near(`airmass: ${f} is 1 at the zenith to within 0.0003`, M.airmass(90, f), 1, 3e-4);
    check(`airmass: ${f} rises monotonically from the zenith to 15 degrees up`,
      [90, 70, 50, 30, 20, 15].every((a, i, arr) => i === 0 || M.airmass(a, f) > M.airmass(arr[i - 1], f)));
    check(`airmass: ${f} is Infinity at and below the horizon`, M.airmass(0, f) === Infinity && M.airmass(-5, f) === Infinity);
    // altitudeFor is the exact inverse of airmass for each formula.
    for (const X of [1.5, 2, 3, 5]) h.rel(`airmass: ${f} inverts at X = ${X}`, M.airmass(M.altitudeFor(X, f), f), X, 1e-6);
  }
  check('airmass: sec z is the largest of the four at 20, 30 and 60 degrees altitude, because a flat atmosphere overstates the path',
    [20, 30, 60].every((a) => M.airmass(a, 'secz') > Math.max(M.airmass(a, 'hardie'), M.airmass(a, 'ky'), M.airmass(a, 'pickering'))));
  h.near('airmass: sec z at 30 degrees altitude is exactly 2', M.airmass(30, 'secz'), 2, 1e-12);

  // The paper's cuts. Kasten-Young at its 80 degree star cut, and its 2-to-5 calibration window as altitudes.
  h.near('airmass: Kasten-Young gives 5.5860 at a zenith angle of 80 degrees', M.airmass(10, 'ky'), 5.58603588, 1e-6);
  h.near('airmass: Kasten-Young air mass 2 is an altitude of 29.9050 degrees', M.altitudeFor(2, 'ky'), 29.904970, 1e-5);
  h.near('airmass: Kasten-Young air mass 5 is an altitude of 11.260 degrees', M.altitudeFor(5, 'ky'), 11.25955, 1e-4);
  check('airmass: so the 80 degree per-star cut is looser than the air mass 5 calibration limit', M.airmass(10, 'ky') > 5);
  h.near('airmass: sec z would put air mass 5 a quarter of a degree higher, at 11.5370 degrees', M.altitudeFor(5, 'secz'), 11.536959, 1e-5);
  h.near('airmass: and sec z at that altitude is exactly 5, since 1/cos is its own inverse', M.airmass(M.altitudeFor(5, 'secz'), 'secz'), 5, 1e-9);
  h.near("airmass: Kasten-Young's zenith value is 0.99971, not 1, which is a known property of the fit", M.airmass(90, 'ky'), 0.99971199, 1e-7);

  // An equidistant 180-degree fisheye across a 2000-pixel crop is exactly 5.4 arcmin per pixel.
  h.near('airmass: a 180 degree equidistant fisheye on 2000 pixels is 5.4 arcmin per pixel', (180 / 2000) * 60, 27 / 5, 1e-12);

  // A Langley fit over the paper's window: substituting sec z for Kasten-Young returns 0.0964 for a true 0.1000.
  {
    const TAU = 0.1, N = 200;
    const altFor = (m) => { let lo = 0.01, hi = 90; for (let i = 0; i < 90; i++) { const mid = (lo + hi) / 2; M.airmass(mid, 'ky') > m ? (lo = mid) : (hi = mid); } return (lo + hi) / 2; };
    const pts = Array.from({ length: N }, (_, i) => { const m = 2 + (3 * i) / (N - 1); return { alt: altFor(m), ln: 10 - m * TAU }; });
    const slope = (f) => { const xs = pts.map((p) => M.airmass(p.alt, f)), ys = pts.map((p) => p.ln), n = xs.length;
      const sx = xs.reduce((a, b) => a + b, 0), sy = ys.reduce((a, b) => a + b, 0);
      const sxx = xs.reduce((a, b) => a + b * b, 0), sxy = xs.reduce((a, b, i) => a + b * ys[i], 0);
      return (n * sxy - sx * sy) / (n * sxx - sx * sx); };
    h.near('airmass: a Langley fit read back with its own Kasten-Young air mass returns the true 0.1000', -slope('ky'), TAU, 1e-12);
    h.near('airmass: read with sec z instead, the same stars return 0.09637', -slope('secz'), 0.0963724, 1e-6);
    check('airmass: so the formula error is negative, the opposite sign to the +0.02 bias the paper reports', -slope('secz') < TAU);
    h.near('airmass: Hardie and Pickering are both within 0.0003 of the truth over that window', -slope('hardie'), TAU, 3e-4);
    h.near('airmass: Pickering too', -slope('pickering'), TAU, 3e-4);
  }
};
