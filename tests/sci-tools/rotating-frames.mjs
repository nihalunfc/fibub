// #T1687 Rotating frames (src/lib/sci/rotating-frames.ts). Pinned to closed forms, not decimals:
//   plane rate      = 2 pi sin(lat) / 86164.0905 s          (one sidereal day per 360 sin(lat) degrees)
//   full turn       = one sidereal day / sin(lat), so exactly a sidereal day at the pole and infinite at 0
//   swing period    = 2 pi sqrt(l/g)
// Last group: the closed-form rotating-plane solution and the direct Coriolis integration are the same pendulum,
// so they must agree to under a millimetre when the Earth turns at its real rate (precession rate / swing rate
// about 1.6e-4), and must visibly part company when the Earth is sped up 411.4 times, as in the simulation of
// Gong, Guo and Li (2023), MATEC Web Conf. 380, 01021, doi:10.1051/matecconf/202338001021 (CC BY 4.0), whose
// stated omega = 0.03 rad/s is 411.4 x the real rate.
// Added with /blog/discoveries/foucault-pendulum-simulation-earth-rotation-rate/.
import { OMEGA_EARTH, SIDEREAL_DAY, SIDEREAL_HOURS, G0, planeRate, foucaultDegPerDay, foucaultPeriodHours, swingPeriod, bobOnFloor, foucaultODE } from '../../src/lib/sci/rotating-frames.ts';

export default async (check, hh) => {
  const rad = (d) => (d * Math.PI) / 180;

  // 1. Closed forms for the rate, the daily turn and the full turn.
  hh.rel('rotating: Earth rate is 2 pi / one sidereal day', OMEGA_EARTH, (2 * Math.PI) / SIDEREAL_DAY, 1e-15);
  for (const lat of [10, 30, 48.85, 60, 90]) {
    hh.rel(`rotating: plane rate is 2 pi sin(lat)/day at ${lat} deg`, Math.abs(planeRate(lat, 1)), ((2 * Math.PI) / SIDEREAL_DAY) * Math.sin(rad(lat)), 1e-14);
    hh.rel(`rotating: turn per day is 360 sin(lat) at ${lat} deg`, foucaultDegPerDay(lat), 360 * Math.sin(rad(lat)), 1e-13);
    hh.rel(`rotating: full turn is a sidereal day / sin(lat) at ${lat} deg`, foucaultPeriodHours(lat), SIDEREAL_HOURS / Math.sin(rad(lat)), 1e-13);
  }
  hh.rel('rotating: full turn at the pole is exactly one sidereal day', foucaultPeriodHours(90), SIDEREAL_DAY / 3600, 1e-14);
  check('rotating: no precession at the equator', foucaultPeriodHours(0) === Infinity && planeRate(0, 1) === 0);
  // 30 degrees is the exact half-rate latitude, since sin 30 = 1/2.
  hh.rel('rotating: 30 degrees turns exactly 180 degrees a day', foucaultDegPerDay(30), 180, 1e-12);

  // 2. Swing period is 2 pi sqrt(l/g), with the module's own g.
  for (const l of [1, 40, 67]) hh.rel(`rotating: swing period 2 pi sqrt(l/g) for l = ${l} m`, swingPeriod(l), 2 * Math.PI * Math.sqrt(l / G0), 1e-14);
  hh.rel('rotating: 67 m with g = 9.8 exactly', swingPeriod(67, 9.8), 2 * Math.PI * Math.sqrt(67 / 9.8), 1e-14);

  // 3. The two routes to the same pendulum: agreement at the real rate, departure when the Earth is sped up.
  const L = 67, LAT = 60, T0 = swingPeriod(L, 9.8), A = 4, T = 100, dt = T0 / 4000;
  const gap = (k) => { const a = bobOnFloor(A, T0, LAT, k, T), o = foucaultODE(A, T0, LAT, k, T, dt); return Math.hypot(a[0] - o.x, a[1] - o.y); };
  const slow = gap(1), fast = gap(0.03 / OMEGA_EARTH);
  check(`rotating: closed form and integration agree for the real Earth (gap ${slow.toExponential(2)} m)`, slow < 1e-3);
  check(`rotating: they part company with the Earth sped up 411x (gap ${fast.toFixed(3)} m)`, fast > 0.1 && fast > 100 * slow);
  // The slow-precession ratio that explains it, both ways round.
  const w0 = (2 * Math.PI) / T0;
  hh.rel('rotating: precession over swing rate, real Earth', (Math.abs(planeRate(LAT, 1)) / w0) * 1e4, 1.651, 2e-3);
  hh.rel('rotating: precession over swing rate, sped up 411.4x', Math.abs(planeRate(LAT, 0.03 / OMEGA_EARTH)) / w0, 0.03 * Math.sin(rad(LAT)) / w0, 1e-12);
};
