// #T1634 Mechanism linkages (src/lib/sci/mechanism-linkages.ts). Pinned to closed forms, not decimals.
// For a crank-rocker a-b-c-d (crank, coupler, rocker, ground):
//   the extreme transmission angles happen when the crank lies along the ground line, so the diagonal is
//   exactly d - a or d + a and mu = arccos((b^2 + c^2 - e^2)/(2 b c));
//   the rocker limits happen when crank and coupler are collinear, so the reach from the crank pivot is
//   exactly a + b or |b - a| and the swing is a difference of two arc-cosines.
// Lengths used: the eight printed dimensions of Gazo-Hanna, Saber and Amine (2024), ETASR 14(5) 16302-16310,
// doi:10.48084/etasr.8139 (CC BY 4.0), Table I; the four-bar loop read as a = crank 62.6, b = coupler 84.8,
// c = rocker 132, d = ground 130 mm. Grashof: 62.6 + 132 = 194.6 against 84.8 + 130 = 214.8.
// Added with /blog/discoveries/stephenson-six-bar-grashof-transmission-angle/.
import { grashof, fourBarPose, fourBarRange, sweepPoses, transmission, rockerSwing, minTransmissionCrankRocker } from '../../src/lib/sci/mechanism-linkages.ts';

export default async (check, hh) => {
  const DEG = 180 / Math.PI;
  const a = 62.6, b = 84.8, c = 132, d = 130;
  const ac = (v) => Math.acos(Math.max(-1, Math.min(1, v)));

  // 1. Grashof: a crank-rocker with the shortest link next to the ground, and 20.2 mm of slack.
  const g = grashof(a, b, c, d);
  check('mechanism: ETASR 8139 four-bar loop is a Grashof crank-rocker', g.grashof === true && g.short === 'crank-rocker' && g.shortest === 'crank');
  hh.near('mechanism: shortest + longest is 194.6 mm', g.sl, a + c, 1e-12);
  hh.near('mechanism: the other two are 214.8 mm', g.pq, b + d, 1e-12);
  check('mechanism: the crank assembles at every angle', fourBarRange({ a, b, c, d }).full === true);

  // 2. Minimum transmission angle: closed form at the crank-along-ground positions.
  const muOf = (e) => { const t = ac((b * b + c * c - e * e) / (2 * b * c)); return Math.min(t, Math.PI - t); };
  const muMin = Math.min(muOf(d - a), muOf(d + a));
  hh.rel('mechanism: minimum transmission angle is the closed form', minTransmissionCrankRocker(a, b, c, d), muMin, 1e-14);
  // it is reached at crank angle 0 exactly, where the diagonal is d - a
  hh.rel('mechanism: the worst transmission angle sits at crank angle 0', fourBarPose({ a, b, c, d }, 0).mu, ac((b * b + c * c - (d - a) ** 2) / (2 * b * c)), 1e-14);
  // and crank angle 180 gives the other extreme, with the diagonal d + a
  hh.rel('mechanism: crank angle 180 gives the d + a diagonal', fourBarPose({ a, b, c, d }, Math.PI).mu, ac((b * b + c * c - (d + a) ** 2) / (2 * b * c)), 1e-12);
  // the sweep must find the same worst value (transmission() reports the acute form)
  const sw = sweepPoses((t) => fourBarPose({ a, b, c, d }, t), 0, 2 * Math.PI, 36000);
  hh.rel('mechanism: the swept worst transmission angle matches the closed form', transmission(sw.poses).min, muMin, 1e-6);

  // 3. Rocker swing: a difference of two arc-cosines, and a quick return, not a symmetric stroke.
  const ang = (r) => ac((c * c + d * d - r * r) / (2 * c * d));
  hh.rel('mechanism: rocker swing is the two-arc-cosine closed form', rockerSwing(a, b, c, d), Math.abs(ang(a + b) - ang(Math.abs(b - a))), 1e-14);
  const psis = sw.poses.map((p) => p.psi);
  const iLo = psis.indexOf(Math.min(...psis)), iHi = psis.indexOf(Math.max(...psis));
  hh.rel('mechanism: the swept swing equals the closed form', (Math.max(...psis) - Math.min(...psis)) * DEG, rockerSwing(a, b, c, d) * DEG, 1e-5);
  const fwd = (((sw.th[iHi] - sw.th[iLo]) * DEG) % 360 + 360) % 360;
  hh.near('mechanism: one stroke takes 213.9 degrees of crank', fwd, 213.9, 0.05);
  hh.near('mechanism: quick-return time ratio 1.464', fwd / (360 - fwd), 1.4641, 1e-3);
};
