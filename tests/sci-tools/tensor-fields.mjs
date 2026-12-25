// #T1285 Tensor fields. Reference values: closed forms for the Mollweide projection's Tissot ellipse
// (meridian scale pi/(2 sqrt 2) and parallel scale 2 sqrt 2/pi at the map centre, product exactly 1 because
// the projection is equal-area, standard circles at 40.7368 degrees north and south, a published constant),
// the Kirsch stress concentration factor of 3, and pure shear, for which the von Mises stress is s sqrt 3.
// Added with /blog/discoveries/mollweide-angular-distortion-from-the-tissot-tensor/.
import { TENSOR_EXAMPLES, eigSym, vonMises, anisotropy, hessianOf, strainOf, windingIndex } from '../../src/lib/sci/tensor-fields.ts';
import { readFormulas } from '../../src/lib/sci/vector-field-plotter.ts';

export default async (check, h) => {
  const hh = (name, got, want, tol) => h.near(name, got, want, tol);
  const DEG = 180 / Math.PI;
  const field = (id) => {
    const e = TENSOR_EXAMPLES[id], o = new Float64Array(3);
    const f = readFormulas(e.f, ['a', 'b', 'c'], e.helpers || []).make({ ...(e.params || {}) });
    return (x, y) => { f(x, y, o); return [o[0], o[1], o[2]]; };
  };

  // ---- Mollweide: the stored tensor is exactly equal-area, so det = 1 everywhere inside the oval.
  const M = field('mollweide');
  const theta = (phi) => { let u = phi; for (let i = 0; i < 200; i++) { const f = 2 * u + Math.sin(2 * u) - Math.PI * Math.sin(phi), d = 2 + 2 * Math.cos(2 * u); if (Math.abs(d) < 1e-13) break; u -= f / d; } return u; };
  const moll = (lam, phi) => { const u = theta(phi); return [(2 * Math.SQRT2 / Math.PI) * lam * Math.cos(u), Math.SQRT2 * Math.sin(u)]; };
  const pts = [[0, 0], [30, 0], [90, 0], [150, 0], [0, 20], [0, 45], [0, 70], [0, 84], [60, 45], [120, 60], [150, 80]];
  let worstDet = 0, worstProd = 0;
  for (const [la, ph] of pts) {
    const [x, y] = moll(la / DEG, ph / DEG), T = M(x, y), e = eigSym(T[0], T[1], T[2]);
    worstDet = Math.max(worstDet, Math.abs(T[0] * T[2] - T[1] * T[1] - 1));
    worstProd = Math.max(worstProd, Math.abs((1 / Math.sqrt(e.l1)) * (1 / Math.sqrt(e.l2)) - 1));
  }
  check(`tensor-fields: the stored Mollweide tensor has determinant 1 at all ${pts.length} test points (worst ${worstDet.toExponential(1)}), so its Tissot semi-axes multiply to 1 (worst ${worstProd.toExponential(1)})`, worstDet < 1e-9 && worstProd < 1e-9);

  // At the map centre the semi-axes are the closed forms pi/(2 sqrt 2) and 2 sqrt 2/pi.
  {
    const T = M(0, 0), e = eigSym(T[0], T[1], T[2]);
    const a = 1 / Math.sqrt(e.l2), b = 1 / Math.sqrt(e.l1);
    hh('tensor-fields: Mollweide at the map centre, longer Tissot semi-axis = pi/(2 sqrt 2)', a, Math.PI / (2 * Math.SQRT2), 1e-9);
    hh('tensor-fields: Mollweide at the map centre, shorter Tissot semi-axis = 2 sqrt 2/pi', b, (2 * Math.SQRT2) / Math.PI, 1e-9);
    hh('tensor-fields: Mollweide at the map centre, maximum angular deformation 2 asin((a-b)/(a+b)) = 12.0111 degrees', 2 * Math.asin((a - b) / (a + b)) * DEG, 12.0111, 1e-4);
    hh('tensor-fields: Mollweide at the map centre, anisotropy (a^2-b^2)/(a^2+b^2) of the tensor', anisotropy(e), (e.l1 - e.l2) / (e.l1 + e.l2), 1e-12);
  }

  // The standard circles: on the central meridian the ellipse is a circle only at +-40.7368 degrees.
  {
    const f = (phi) => { const [x, y] = moll(0, phi), T = M(x, y), e = eigSym(T[0], T[1], T[2]); return e.l1 - e.l2; };
    let best = 0, bestV = Infinity;
    for (let i = 0; i <= 90000; i++) { const p = (i / 1000) / DEG, v = f(p); if (v < bestV) { bestV = v; best = i / 1000; } }
    hh('tensor-fields: Mollweide standard circle (equal Tissot semi-axes) at latitude 40.7368 degrees', best, 40.7368, 2e-3);
    check('tensor-fields: Mollweide: the two Tissot semi-axes are equal only at the standard circle (difference below 1e-5 there, above 0.05 at the equator and at 70 degrees)', bestV < 1e-5 && f(0) > 0.05 && f(70 / DEG) > 0.05);
  }

  // Plate carree is not equal-area, so the same overlay is not flat: a control for the check above.
  {
    const E = field('equirect'), T0 = E(0, 0), T1 = E(0, 1);
    const d0 = T0[0] * T0[2] - T0[1] * T0[1], d1 = T1[0] * T1[2] - T1[1] * T1[1];
    hh('tensor-fields: plate carree tensor determinant is 1 on the equator', d0, 1, 1e-12);
    hh('tensor-fields: plate carree tensor determinant is 1/cos^2(1 rad) = 3.4255 at latitude 1 radian', d1, 1 / Math.cos(1) ** 2, 1e-9);
  }

  // ---- Stress: the two closed forms the tool's notes quote.
  {
    const K = field('kirsch');
    hh('tensor-fields: Kirsch stress concentration factor 3 at the top of the hole', K(0, 1 + 1e-7)[0], 3, 1e-4);
    hh('tensor-fields: pure shear of size s has von Mises stress s sqrt 3', vonMises(0, 1, 0), Math.sqrt(3), 1e-12);
    const sh = eigSym(0, 1, 0);
    check('tensor-fields: pure shear has principal values +1 and -1 at 45 degrees, so its anisotropy is 1', Math.abs(sh.l1 - 1) < 1e-12 && Math.abs(sh.l2 + 1) < 1e-12 && Math.abs(anisotropy(sh) - 1) < 1e-12);
  }

  // ---- Degenerate points: the winding index of the stored wedge and trisector, from first principles.
  {
    const W = readFormulas(TENSOR_EXAMPLES.wedge.f, ['a', 'b', 'c']).make({});
    const TR = readFormulas(TENSOR_EXAMPLES.trisector.f, ['a', 'b', 'c']).make({});
    hh('tensor-fields: wedge winding index +1/2 on a circle of radius 0.4 about the origin', windingIndex(W, 0, 0, 0.4), 0.5, 1e-9);
    hh('tensor-fields: trisector winding index -1/2 on the same circle', windingIndex(TR, 0, 0, 0.4), -0.5, 1e-9);
  }

  // ---- Hessian and strain helpers against exact derivatives.
  {
    const H = hessianOf((x, y) => x ** 3 - 3 * x * y ** 2), o = new Float64Array(3);
    H(0.7, -0.3, o);
    hh('tensor-fields: Hessian of the monkey saddle x^3 - 3xy^2 at (0.7, -0.3): a = 6x', o[0], 6 * 0.7, 1e-6);
    hh('tensor-fields: Hessian of the monkey saddle: b = -6y', o[1], 1.8, 1e-6);
    check('tensor-fields: the monkey saddle Hessian is trace-free everywhere', Math.abs(o[0] + o[2]) < 1e-6);
    const S = strainOf((x, y, out) => { out[0] = 2 * x + y; out[1] = 3 * y; });
    S(0.2, 0.9, o);
    check('tensor-fields: strain of the linear field (2x + y, 3y) is [[2, 1/2], [1/2, 3]] everywhere', Math.abs(o[0] - 2) < 1e-6 && Math.abs(o[1] - 0.5) < 1e-6 && Math.abs(o[2] - 3) < 1e-6);
  }
};
