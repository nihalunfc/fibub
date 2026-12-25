// #T1531 Corona onset. Maths: src/lib/sci/corona.ts.
// Anchors are closed forms plus one published worked example.
import {
  REFS, airDensity, absHumidity, humidityFactor, peekField, sphereField, bundleRadius,
  spherePlaneK, fieldPerVolt, onset, vsRadius, radiusSweep, PRESSURE, pressureAtKPa,
} from '../../src/lib/sci/corona.ts';

export default async (check, h) => {
  const air = { m: 1, t: 25, p: 101.325 };

  // ---- Relative air density. Peek's reference is 25 °C and 760 mmHg = 101.325 kPa, so δ is
  // exactly 1 there; the familiar δ = 3.92 b / (273 + t) with b in cm Hg is the same thing rounded.
  h.near('corona: δ = 1 at Peek reference (25 °C, 101.325 kPa)', airDensity(25, 101.325), 1, 1e-12);
  h.near('corona: δ = 1 at Peek reference given in mmHg', airDensity(25, 760 * PRESSURE.mmhg), 1, 1e-12);
  h.near('corona: δ = 1 at the IEC reference (20 °C, 101.3 kPa)', airDensity(20, 101.3, REFS[1]), 1, 1e-12);
  h.near('corona: δ halves when the pressure halves', airDensity(25, 101.325 / 2), 0.5, 1e-12);
  h.near('corona: δ = (p/p0)(T0/T) at 40 °C and 90 kPa', airDensity(40, 90), (90 / 101.325) * (298.15 / 313.15), 1e-12);
  check('corona: δ falls as the air gets hotter', airDensity(45, 101.325) < airDensity(5, 101.325));
  // The 3.92 shorthand agrees with the exact form to better than 0.1 %.
  h.rel('corona: 3.92 b / (273 + t) shorthand agrees', (3.92 * 76) / (273 + 25), airDensity(25, 101.325), 1e-3);

  // ---- Peek's cylinder fit, E0 = 31 m δ (1 + 0.308 / sqrt(δ r)) kV/cm peak, r in cm.
  h.near('corona: E0 for a 1 mm wire at m = δ = 1', peekField(0.1, 1, 1), 31 * (1 + 0.308 / Math.sqrt(0.1)), 1e-12);
  h.near('corona: E0 = 61.193 kV/cm for a 1 mm wire', peekField(0.1, 1, 1), 61.1933, 1e-3);
  h.near('corona: m scales E0 linearly', peekField(0.1, 0.75, 1), 0.75 * peekField(0.1, 1, 1), 1e-12);
  h.near('corona: the 0.301 variant of the constant', peekField(0.1, 1, 1, 31, 0.301), 31 * (1 + 0.301 / Math.sqrt(0.1)), 1e-12);
  check('corona: the surface gradient at onset falls as the wire gets fatter',
    peekField(0.05, 1, 1) > peekField(0.1, 1, 1) && peekField(0.1, 1, 1) > peekField(1, 1, 1));
  h.near('corona: E0 tends to 31 m δ for a very fat conductor', peekField(1e8, 1, 1), 31, 1e-3);
  h.near('corona: sphere fit 27.2 δ (1 + 0.54 / sqrt(δ r))', sphereField(1, 1, 1), 27.2 * (1 + 0.54), 1e-12);

  // ---- Coaxial geometry: V0 = E0 r ln(R/r).
  // Published anchor: a 1 mm diameter wire (r = 0.05 cm)... no: a 1 mm RADIUS wire in a 15 cm
  // radius cylinder at m = 1, δ = 1 gives 31 (1 + 0.308/sqrt(0.1)) × 0.1 × ln(150) = 30.66 kV,
  // the value quoted for wire-cylinder electrostatic-precipitator geometry.
  const coax = onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air });
  h.near('corona: 1 mm wire in a 15 cm cylinder starts corona at 30.66 kV peak', coax.V0peak, 30.66, 0.01);
  h.near('corona: the same onset equals the closed form 31(1+0.308/√0.1)·0.1·ln(150)',
    coax.V0peak, 31 * (1 + 0.308 / Math.sqrt(0.1)) * 0.1 * Math.log(150), 1e-9);
  h.near('corona: δ is 1 for that case', coax.delta, 1, 1e-12);
  h.near('corona: the RMS onset is the peak over √2', coax.V0rms, coax.V0peak / Math.SQRT2, 1e-12);
  h.near('corona: E0 = k V0 for the coax, by construction', coax.k * coax.V0peak, coax.E0, 1e-9);
  h.near('corona: the coaxial field per volt is 1/(r ln(R/r))', coax.k, 1 / (0.1 * Math.log(150)), 1e-12);

  // Onset rises with radius while the surface field at onset falls (the heart of the design rule).
  const rs = [0.02, 0.05, 0.1, 0.2, 0.5, 1, 2];
  const sweep = vsRadius({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air }, rs);
  check('corona: onset voltage rises with every step up in radius',
    sweep.every((p, j) => j === 0 || p.V0peak > sweep[j - 1].V0peak));
  check('corona: the onset surface field falls with every step up in radius',
    sweep.every((p, j) => j === 0 || p.E0 < sweep[j - 1].E0));
  check('corona: the radius sweep is log-spaced around the given radius and all positive',
    radiusSweep(0.1, 5, 100).length === 5 && Math.abs(radiusSweep(0.1, 5, 100)[0] - 0.01) < 1e-12 && Math.abs(radiusSweep(0.1, 5, 100)[4] - 1) < 1e-12);

  // Pressure: half the pressure, lower onset (δ falls, and E0 falls with it).
  const thin = onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, m: 1, t: 25, p: 101.325 / 2 });
  check('corona: halving the pressure lowers the onset voltage', thin.V0peak < coax.V0peak);
  h.near('corona: half pressure gives δ = 0.5', thin.delta, 0.5, 1e-12);
  h.near('corona: at δ = 0.5 the onset follows Peek with δ = 0.5',
    thin.V0peak, 31 * 0.5 * (1 + 0.308 / Math.sqrt(0.05)) * 0.1 * Math.log(150), 1e-9);
  check('corona: 3000 m of altitude lowers the onset too',
    onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, m: 1, t: 25, p: 70 }).V0peak < coax.V0peak);

  // ---- Parallel wires. One conductor: V0 (to neutral) = E0 r ln(D/r); line-to-line is twice that.
  const line = onset({ geom: { kind: 'line', r: 0.5, D: 100 }, ...air });
  h.near('corona: two-wire onset to neutral = E0 r ln(D/r)',
    line.V0peak, peekField(0.5, 1, 1) * 0.5 * Math.log(200), 1e-9);
  h.near('corona: two-wire onset line-to-line is twice the to-neutral value', line.lineToLinePeak, 2 * line.V0peak, 1e-12);
  const line3 = onset({ geom: { kind: 'line', r: 0.5, D: 100, phases: 3 }, ...air });
  h.near('corona: three-phase line-to-line is √3 times the to-neutral value', line3.lineToLinePeak, Math.sqrt(3) * line3.V0peak, 1e-12);
  h.near('corona: a three-phase line has the same to-neutral onset as a two-wire one', line3.V0peak, line.V0peak, 1e-12);

  // Bundles: Req = (n r A^(n−1))^(1/n) with A = s / (2 sin(π/n)).
  h.near('corona: a bundle of one is just the conductor', bundleRadius(1, 0.5, 40), 0.5, 1e-12);
  h.near('corona: a twin bundle has Req = √(r s)', bundleRadius(2, 0.5, 40), Math.sqrt(0.5 * 40), 1e-12);
  h.near('corona: a triple bundle has Req = (r s²)^(1/3)', bundleRadius(3, 0.5, 40), (0.5 * 40 ** 2) ** (1 / 3), 1e-12);
  h.near('corona: a quad bundle has Req = (√2 r s³)^(1/4)', bundleRadius(4, 0.5, 40), (Math.SQRT2 * 0.5 * 40 ** 3) ** (1 / 4), 1e-12);
  const quad = onset({ geom: { kind: 'line', r: 0.5, D: 1000, n: 4, s: 40 }, ...air });
  h.near('corona: the quad bundle onset is E0 n r ln(D/Req)',
    quad.V0peak, peekField(0.5, 1, 1) * 4 * 0.5 * Math.log(1000 / bundleRadius(4, 0.5, 40)), 1e-9);
  check('corona: bundling raises the onset over a single conductor of the same size',
    quad.V0peak > onset({ geom: { kind: 'line', r: 0.5, D: 1000 }, ...air }).V0peak);
  h.near('corona: Req is reported for a bundle', quad.req ?? 0, bundleRadius(4, 0.5, 40), 1e-12);

  // ---- Concentric spheres: E(r) = V R / (r (R − r)), so V0 = E0 r (1 − r/R).
  const sph = onset({ geom: { kind: 'spheres', r: 1, R: 5 }, ...air });
  h.near('corona: concentric spheres V0 = E0 r (1 − r/R)', sph.V0peak, sphereField(1, 1, 1) * 1 * (1 - 1 / 5), 1e-9);
  h.near('corona: the spheres field per volt is R/(r(R−r))', sph.k, 5 / (1 * (5 - 1)), 1e-12);
  h.near('corona: E0 = k V0 for the spheres too', sph.k * sph.V0peak, sph.E0, 1e-9);
  check('corona: the sphere fit is used for spherical geometry', sph.fit === 'sphere' && coax.fit === 'cylinder');
  check('corona: a far-away outer shell approaches the isolated-sphere limit E0 r',
    Math.abs(onset({ geom: { kind: 'spheres', r: 1, R: 1e7 }, ...air }).V0peak - sphereField(1, 1, 1)) < 1e-4);

  // ---- Sphere above a plane, from the bispherical image series.
  // Independent anchor: the same series gives C / (4πε₀ r), which is 1.3412 at h/r = 2 and
  // tends to 1 for a sphere far from the plane (the classical sphere-plane capacitance series).
  h.near('corona: sphere-plane C/(4πε₀r) = 1.3412 at h/r = 2', spherePlaneK(1, 1).cRatio, 1.3412, 5e-4);
  h.near('corona: sphere-plane C/(4πε₀r) → 1 far from the plane', spherePlaneK(1, 1e7).cRatio, 1, 1e-6);
  h.near('corona: the surface field far from the plane is the isolated-sphere V/r', spherePlaneK(1, 1e7).k, 1, 1e-6);
  h.near('corona: the series is scale free, so k scales as 1/r', spherePlaneK(2, 2).k, spherePlaneK(1, 1).k / 2, 1e-9);
  check('corona: the series converged for both', spherePlaneK(1, 1).converged && spherePlaneK(1, 0.05).converged);
  check('corona: the field at the sphere tip grows as the plane comes closer',
    spherePlaneK(1, 0.2).k > spherePlaneK(1, 1).k && spherePlaneK(1, 1).k > spherePlaneK(1, 5).k);
  const spl = onset({ geom: { kind: 'sphere-plane', r: 1, d: 1 }, ...air });
  h.near('corona: sphere-plane onset is E0 / k', spl.V0peak, sphereField(1, 1, 1) / spherePlaneK(1, 1).k, 1e-9);
  check('corona: a nearer plane lowers the onset voltage',
    onset({ geom: { kind: 'sphere-plane', r: 1, d: 0.3 }, ...air }).V0peak < spl.V0peak);

  // ---- Operating-voltage margin, humidity and the validity warnings.
  const marg = onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air, opV: 20, opIsRms: false });
  h.rel('corona: a 20 kV peak duty leaves a 1.533 ratio', marg.margin.ratio, coax.V0peak / 20, 1e-12);
  h.near('corona: the margin in percent matches the ratio', marg.margin.percent, (marg.margin.ratio - 1) * 100, 1e-12);
  check('corona: 20 kV peak is below onset', marg.margin.corona === false);
  h.near('corona: the operating surface field is k × V', marg.margin.surfaceField, coax.k * 20, 1e-12);
  const rms = onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air, opV: 20, opIsRms: true });
  h.near('corona: an RMS duty is compared at its peak', rms.margin.opPeak, 20 * Math.SQRT2, 1e-12);
  check('corona: 40 kV peak is above onset and flagged',
    onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air, opV: 40 }).margin.corona === true);

  h.near('corona: the humidity factor is 1 at h/δ = 11 g/m³', humidityFactor(11, 1).k2, 1, 1e-12);
  h.near('corona: k2 = 1 + 0.012 (h/δ − 11)', humidityFactor(15, 1).k2, 1 + 0.012 * 4, 1e-12);
  check('corona: damp air raises the onset a little, dry air lowers it',
    humidityFactor(15, 1).k2 > 1 && humidityFactor(5, 1).k2 < 1);
  check('corona: the humidity band is flagged outside 1 to 15 g/m³',
    humidityFactor(11, 1).valid && !humidityFactor(0.5, 1).valid && !humidityFactor(20, 1).valid);
  h.near('corona: saturated 25 °C air holds about 23 g/m³ of water', absHumidity(25, 100), 23.0, 0.5);
  h.near('corona: dry air holds none', absHumidity(25, 0), 0, 1e-12);
  const damp = onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, ...air, hAbs: 15 });
  h.near('corona: the humidity-corrected onset is V0 × k2', damp.humidity.V0peak, coax.V0peak * humidityFactor(15, 1).k2, 1e-12);

  check('corona: a 0.1 mm wire is flagged as below the fitted range',
    onset({ geom: { kind: 'coax', r: 0.01, R: 15 }, ...air }).warnings.some((w) => w.includes('0.25 mm')));
  check('corona: a thin atmosphere is flagged',
    onset({ geom: { kind: 'coax', r: 0.1, R: 15 }, m: 1, t: 25, p: 50 }).warnings.some((w) => w.includes('δ is below 0.6')));
  check('corona: a nearly uniform coax gap is flagged',
    onset({ geom: { kind: 'coax', r: 1, R: 2 }, ...air }).warnings.some((w) => w.includes('R/r')));
  check('corona: a clean 1 mm wire in a wide cylinder raises no warning', coax.warnings.length === 0);

  // The far electrode only enters through the logarithm: at a fixed surface field the near-wire
  // profile cannot care about it, so doubling R must raise the onset by exactly E0 r ln 2.
  const wide = onset({ geom: { kind: 'coax', r: 0.1, R: 30 }, ...air });
  h.near('corona: doubling the outer radius adds exactly E0 r ln 2', wide.V0peak - coax.V0peak, coax.E0 * 0.1 * Math.log(2), 1e-9);
  h.near('corona: and leaves the onset surface field untouched', wide.E0, coax.E0, 1e-12);

  check('corona: unit conversions are exact where they should be',
    PRESSURE.kpa === 1 && Math.abs(PRESSURE.atm - 101.325) < 1e-12 && Math.abs(760 * PRESSURE.mmhg - 101.325) < 1e-12);
  check('corona: fieldPerVolt names the published form for every geometry',
    [{ kind: 'coax', r: 0.1, R: 15 }, { kind: 'line', r: 0.5, D: 100 }, { kind: 'spheres', r: 1, R: 5 }, { kind: 'sphere-plane', r: 1, d: 1 }]
      .every((g) => fieldPerVolt(g).note.length > 20 && fieldPerVolt(g).k > 0));
  // ---- New with the blog article on the 750 kV substation bundle table (E3S Web of Conf. 441: 02002).
  // Peek's gradient is exactly linear in m at a fixed radius and δ, and the field per volt does not
  // depend on m at all, so the onset voltage is too. That is what makes a RATIO of two required
  // conductor diameters independent of the surface factor, which is the article's parameter-free test.
  {
    const g = { kind: 'line', r: 1.2, D: 1100, n: 4, s: 40, phases: 3 };
    const a = onset({ geom: g, m: 0.31, t: 20, p: 79.495 }), b = onset({ geom: g, m: 0.62, t: 20, p: 79.495 });
    h.rel('corona: onset voltage is exactly proportional to the surface factor m', b.lineToLineRms, 2 * a.lineToLineRms, 1e-14);
    h.rel('corona: and the field per volt does not depend on m', b.k, a.k, 1e-14);

    // The diameter a bundle of n needs for a given onset voltage, by bisection on the shipped onset().
    const needD = (n, target, m, p) => {
      let lo = 0.05, hi = 60;
      for (let i = 0; i < 160; i++) {
        const mid = (lo + hi) / 2;
        if (onset({ geom: { kind: 'line', r: mid, D: 1100, n, s: 40, phases: 3 }, m, t: 20, p }).lineToLineRms < target) lo = mid; else hi = mid;
      }
      return (lo + hi) / 2;
    };
    const ratios = [];
    for (const m of [0.7, 0.8, 0.9, 1.0]) for (const V of [700, 850, 1000, 1100]) ratios.push(needD(3, V, m, 79.495) / needD(4, V, m, 79.495));
    const lo = Math.min(...ratios), hi = Math.max(...ratios);
    check(`corona: the 3-to-4 bundle diameter ratio is m- and voltage-free to better than 1 % (${lo.toFixed(4)}..${hi.toFixed(4)})`, hi - lo < 1e-2 * hi);
    check('corona: and it sits near 1.28, nowhere near the 1.70 a six-bundle figure would give', lo > 1.25 && hi < 1.31);

    // Altitude: the ISA troposphere formula must be exactly 101.325 kPa at sea level, and δ at any
    // height must be exactly (p/p0)(T0/T), so an altitude de-rating can never use the wrong baseline.
    h.near('corona: the standard atmosphere is exactly 101.325 kPa at sea level', pressureAtKPa(0), 101.325, 1e-12);
    h.near('corona: δ from a height is exactly (p/p0)(T0/T)', airDensity(20, pressureAtKPa(2000)), (pressureAtKPa(2000) / 101.325) * (298.15 / 293.15), 1e-14);
    check('corona: pressure falls monotonically with height', [0, 500, 1000, 2000, 3000, 4000].every((z, i, A) => i === 0 || pressureAtKPa(z) < pressureAtKPa(A[i - 1])));
  }
};
