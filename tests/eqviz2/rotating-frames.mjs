// Checks for src/lib/sci/rotating-frames.ts (node tests/eqviz2/rotating-frames.mjs)
import assert from 'node:assert/strict';
import * as F from '../../src/lib/sci/rotating-frames.ts';
let n = 0; const ok = (c, m) => { assert.ok(c, m); n++; };
const near = (a, b, tol, m) => ok(Math.abs(a - b) <= tol, `${m}: got ${a}, want ${b}`);

// 1. Foucault: 360 sin(latitude) degrees per sidereal day. Pole 360, 30 degrees 180, equator 0, south negative; Paris (48.8566) about 11.3 degrees an hour and 31.8 hours
near(F.foucaultDegPerDay(90), 360, 1e-9, 'pole'); near(F.foucaultDegPerDay(30), 180, 1e-9, '30 degrees'); near(F.foucaultDegPerDay(0), 0, 1e-12, 'equator'); near(F.foucaultDegPerDay(-30), -180, 1e-9, 'southern hemisphere');
near(F.foucaultDegPerDay(48.8566), 271.10, 0.02, 'Paris degrees per day'); near(F.foucaultDegPerHour(48.8566), 11.33, 0.02, 'Paris degrees per hour'); near(F.foucaultPeriodHours(48.8566), 31.78, 0.03, 'Paris: 31 h 46 min to turn once');
// 2. The day is one sidereal day: 23 h 56 min 4.09 s = 23.9345 h, and Earth's rate times it is 2 pi
near(F.SIDEREAL_HOURS, 23.93447, 1e-4, 'sidereal day in hours'); near(F.OMEGA_EARTH * F.SIDEREAL_DAY, 2 * Math.PI, 1e-5, 'omega times the sidereal day is one turn');
ok(F.foucaultPeriodHours(0) === Infinity, 'at the equator the plane never turns'); near(F.foucaultPeriodHours(90), F.SIDEREAL_HOURS, 1e-9, 'pole: one sidereal day'); near(F.foucaultPeriodHours(30), 2 * F.SIDEREAL_HOURS, 1e-9, '30 degrees: two sidereal days');
// 3. Pendulum period: the Pantheon pendulum, L = 67 m, T = 16.4 s
near(F.swingPeriod(67), 16.42, 0.02, 'Pantheon pendulum period');
// 4. Integrating the floor-frame equations (Coriolis and centrifugal included) gives the swing plane turning at -Omega sin(lat): turning-point angle after 3 swings
{ const k = 100, lat = 45, T = 10, A = 1, tt = 3 * T / 2 * 2; const s = F.foucaultODE(A, T, lat, k, tt); const ang = Math.atan2(s.y, s.x); // after 3 whole swings the bob is back at the same end
  near(ang, F.planeRate(lat, k) * tt, 0.01, 'swing plane angle from the equations of motion'); const p = F.bobOnFloor(A, T, lat, k, tt); near(Math.hypot(s.x - p[0], s.y - p[1]), 0, 0.02, 'closed formula matches the integration'); }
// 5. Direction: clockwise from above in the north (negative rate), anticlockwise in the south, none at the equator
ok(F.planeRate(50, 1) < 0 && F.planeRate(-50, 1) > 0 && F.planeRate(0, 1) === 0, 'sense of the turning');
{ const s = F.foucaultODE(1, 10, 0, 500, 40); near(Math.hypot(s.x - 1, s.y), 0, 1e-4, 'equator: the bob returns along the same line after whole swings'); }
// 6. Turntable: no forces in the fixed frame; on the turntable the acceleration equals Coriolis + centrifugal exactly
{ const th = { omega: 1.3, R: 1, speed: 0.8, aimDeg: 10 }; const h = 1e-5; const t = 0.35;
  const p0 = F.ballTurntable(th, t - h), p2 = F.ballTurntable(th, t + h), v = [(p2[0] - p0[0]) / (2 * h), (p2[1] - p0[1]) / (2 * h)], r = F.ballTurntable(th, t);
  const fic = F.fictitious(th.omega, r, v), a = F.turntableAcceleration(th, t);
  near(a[0], fic.coriolis[0] + fic.centrifugal[0], 2e-4, 'x acceleration = Coriolis + centrifugal'); near(a[1], fic.coriolis[1] + fic.centrifugal[1], 2e-4, 'y acceleration = Coriolis + centrifugal'); }
// 7. The fixed-frame path is straight at constant speed; the speed seen from the fixed room includes the turntable's own motion (omega R)
{ const th = { omega: 2, R: 1, speed: 1, aimDeg: 0 }; const a = F.ballFixed(th, 0.2), b = F.ballFixed(th, 0.4), c = F.ballFixed(th, 0.6); near(c[0] - 2 * b[0] + a[0], 0, 1e-12, 'straight line (x)'); near(c[1] - 2 * b[1] + a[1], 0, 1e-12, 'straight line (y)'); near(Math.hypot(...F.launch(th).vIn), Math.sqrt(1 + 4), 1e-12, 'fixed-frame speed sqrt(v^2 + (omega R)^2)'); }
// 8. A ball that seems aimed at the far edge passes the centre on the wrong side: it leaves the disc at the angle that the turntable has turned to
{ const th = { omega: 1, R: 1, speed: 1, aimDeg: 0 }; const T = F.timeOffEdge(th); near(T, 1, 1e-12, 'time off the edge'); const e = F.ballFixed(th, T); near(Math.hypot(...e), 1, 1e-12, 'it leaves exactly at the rim'); const rimOnTable = F.ballTurntable(th, T); near(Math.atan2(rimOnTable[1], rimOnTable[0]), Math.atan2(e[1], e[0]) - 1, 1e-12, 'seen from the turntable the exit point has swung back by omega t'); }
// 9. Short throws: sideways drift is omega v t^2 (to the right for a counter-clockwise turntable)
{ const th = { omega: 0.5, R: 1, speed: 2, aimDeg: 0 }; const t = 0.2; const p = F.ballTurntable(th, t); const lateral = p[1]; near(lateral, F.shortDeflection(0.5, 2, t), 0.002, 'drift of about omega v t^2'); ok(lateral > 0, 'thrown towards -x, it drifts towards +y: to the right of its motion for a counter-clockwise turntable'); }
// 10. Inertial circles: f = 2 Omega sin(lat); at 30 degrees the period is one sidereal day; 45 degrees 16.9 h; radius v / f
near(F.coriolisParam(45), 1.0313e-4, 2e-8, 'f at 45 degrees'); near(F.inertialPeriodHours(30), F.SIDEREAL_HOURS, 1e-9, '30 degrees: inertial period is a sidereal day'); near(F.inertialPeriodHours(45), 16.92, 0.02, '45 degrees: 16.9 h'); near(F.inertialRadius(0.5, 45), 4848, 5, 'radius of a 0.5 m/s circle at 45 degrees (about 4.8 km)');
ok(F.inertialRadius(0.5, 0) === Infinity && F.inertialPeriodHours(0) === Infinity, 'equator: infinite circle');
{ const p = F.inertialCircle(1, 40, F.inertialPeriodHours(40), 400); near(Math.hypot(...p.at(-1)), 0, 1e-6, 'one period closes the circle'); const R = F.inertialRadius(1, 40); near(Math.hypot(p[100][0], p[100][1] + R), R, 1e-6, 'points lie on a circle of radius v/f'); ok(p[50][1] < 0 && F.inertialCircle(1, -40, 3, 50)[10][1] > 0, 'turns right (clockwise) in the north, left in the south'); }
// 11. Cyclones turn anticlockwise in the north, clockwise in the south, and not at all at the equator
ok(F.cycloneParcels(40).spin === 1 && F.cycloneParcels(-40).spin === -1 && F.cycloneParcels(0).spin === 0, 'cyclone spin: +1 north, -1 south, 0 at the equator');
// 12. Hemispheres mirror each other
{ const a = F.cycloneParcels(35).paths[0].at(-1), b = F.cycloneParcels(-35).paths[0].at(-1); near(a[0], b[0], 1e-6, 'mirror x'); near(a[1], -b[1], 1e-6, 'mirror y'); }
console.log(`rotating-frames: ${n} checks passed`);
