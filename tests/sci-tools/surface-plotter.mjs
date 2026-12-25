// #T1279 3D surfaces. Reference values: closed forms for shapes with known area and volume (sphere 4 pi and
// 4 pi/3, torus 4 pi^2 R r and 2 pi^2 R r^2), the Euler characteristic as an exact integer (2 for a sphere,
// 0 for a torus), and for the gyroid the published area per cubic unit cell, A = 3.0915 a^2, with the exact
// bounds of its level-set function: maximum 3/2 and saddle value sqrt 2.
// Added with /blog/discoveries/gyroid-level-set-breaks-apart-at-root-two/.
import { readSpec, meshArea, meshVolume, topology, bounds, EXAMPLES, gaussImplicit } from '../../src/lib/sci/surface-plotter.ts';

export default async (check, h) => {
  const build = (spec, res) => { const b = readSpec({ ...spec, res }).build({}); return { mesh: b.mesh, area: meshArea(b.mesh), t: b.mesh.tri.length ? topology(b.mesh) : null }; };
  const implicit = (eq, box, res) => build({ mode: 'implicit', f: [eq], r: box.map(String) }, res);
  const cube = ['-1.5', '1.5', '-1.5', '1.5', '-1.5', '1.5'];

  // ---- shapes whose area and volume are known exactly
  {
    const s = implicit('x^2 + y^2 + z^2 = 1', [-1.5, 1.5, -1.5, 1.5, -1.5, 1.5], 64);
    h.rel('surface-plotter: unit sphere area is 4 pi', s.area, 4 * Math.PI, 3e-3);
    h.rel('surface-plotter: unit sphere volume is 4 pi/3', Math.abs(meshVolume(s.mesh)), (4 * Math.PI) / 3, 5e-3);
    check('surface-plotter: the unit sphere meshes closed, two-sided, with Euler characteristic exactly 2', s.t.closed && s.t.orientable && s.t.euler === 2);
  }
  {
    const R = 1, r = 0.4;
    const T = implicit(`(sqrt(x^2 + y^2) - ${R})^2 + z^2 = ${r * r}`, [-1.6, 1.6, -1.6, 1.6, -0.6, 0.6], 80);
    h.rel('surface-plotter: torus area is 4 pi^2 R r', T.area, 4 * Math.PI ** 2 * R * r, 6e-3);
    h.rel('surface-plotter: torus volume is 2 pi^2 R r^2', Math.abs(meshVolume(T.mesh)), 2 * Math.PI ** 2 * R * r * r, 1e-2);
    check('surface-plotter: the torus meshes closed with Euler characteristic exactly 0', T.t.closed && T.t.orientable && T.t.euler === 0);
  }

  // ---- the gyroid: the tool's own stored example, and the level sweep
  const GY = EXAMPLES.find((e) => e.id === 'gyroid');
  check('surface-plotter: the stored Gyroid example is the implicit level set on a 2 pi cube', !!GY && GY.spec.mode === 'implicit' && /sin\(x\) cos\(y\)/.test(GY.spec.f[0]) && Math.abs(Number(GY.spec.r[1]) - Math.PI) < 1e-4);
  const gyro = (f, res) => build({ ...GY.spec, f: [`sin(x) cos(y) + sin(y) cos(z) + sin(z) cos(x) = ${f}`] }, res);
  const A2 = (2 * Math.PI) ** 2;
  {
    const g0 = gyro(0, 64);
    h.rel('surface-plotter: gyroid minimal surface area per cubic cell is the published 3.0915 a^2', g0.area / A2, 3.0915, 3e-3);
    check('surface-plotter: the gyroid at f = 0 is not a closed surface in one cell (it leaves through the walls)', !g0.t.closed && g0.t.boundaryEdges > 0);
  }
  {
    const below = gyro(1.3, 72), above = gyro(1.45, 72);
    check('surface-plotter: below sqrt 2 (f = 1.3) the gyroid level set still leaves the cell', !below.t.closed && below.t.boundaryEdges > 0);
    check('surface-plotter: above sqrt 2 (f = 1.45) it is closed, two-sided, Euler characteristic exactly 16 (eight spheres)', above.t.closed && above.t.orientable && above.t.boundaryEdges === 0 && above.t.euler === 16);
    check('surface-plotter: the area falls with the level (f = 1.3 above f = 1.45, both below the f = 0 area)', below.area > above.area && below.area < gyro(0, 72).area);
  }
  {
    // the transition brackets sqrt 2: open at 1.4142, closed at 1.4143
    const a = gyro(1.4142, 72), b = gyro(1.4143, 72);
    check('surface-plotter: the gyroid closes between f = 1.4142 and f = 1.4143, so the threshold is sqrt 2 = 1.4142136', !a.t.closed && b.t.closed && 1.4142 < Math.SQRT2 && Math.SQRT2 < 1.4143);
  }
  {
    // the exact bounds of the gyroid function, as closed forms
    const g = (x, y, z) => Math.sin(x) * Math.cos(y) + Math.sin(y) * Math.cos(z) + Math.sin(z) * Math.cos(x);
    h.near('surface-plotter: the gyroid function reaches 3/2 at (-3pi/4, -3pi/4, -3pi/4)', g(-3 * Math.PI / 4, -3 * Math.PI / 4, -3 * Math.PI / 4), 1.5, 1e-12);
    let mx = -9;
    const n = 90;
    for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (let k = 0; k < n; k++) mx = Math.max(mx, g(-Math.PI + (2 * Math.PI * i) / n, -Math.PI + (2 * Math.PI * j) / n, -Math.PI + (2 * Math.PI * k) / n));
    check('surface-plotter: a scan of the cell never exceeds 3/2, so the level constant is confined to (-3/2, 3/2)', mx <= 1.5 + 1e-12);
    // the saddle at (pi, pi/2, -pi/4) has value sqrt 2 and zero gradient
    const p = [Math.PI, Math.PI / 2, -Math.PI / 4];
    const grad = [Math.cos(p[0]) * Math.cos(p[1]) - Math.sin(p[2]) * Math.sin(p[0]), -Math.sin(p[0]) * Math.sin(p[1]) + Math.cos(p[1]) * Math.cos(p[2]), -Math.sin(p[1]) * Math.sin(p[2]) + Math.cos(p[2]) * Math.cos(p[0])];
    h.near('surface-plotter: the gyroid saddle value at (pi, pi/2, -pi/4) is sqrt 2', g(...p), Math.SQRT2, 1e-12);
    check('surface-plotter: that point really is critical (gradient below 1e-15)', Math.hypot(...grad) < 1e-15);
  }

  // ---- Gaussian curvature of an implicit surface against closed forms
  {
    h.rel('surface-plotter: Gaussian curvature of the unit sphere is 1', gaussImplicit((x, y, z) => x * x + y * y + z * z - 1, 0, 0, 1, 1e-3), 1, 1e-4);
    h.rel('surface-plotter: Gaussian curvature of a sphere of radius 2 is 1/4', gaussImplicit((x, y, z) => x * x + y * y + z * z - 4, 0, 0, 2, 1e-3), 0.25, 1e-4);
  }
  // ---- the bounding box of the stored gyroid mesh fills its own cell
  {
    const m = gyro(0, 48).mesh, b = bounds(m.pos);
    check('surface-plotter: the gyroid mesh fills the 2 pi cell it was asked for', b.max.every((v, i) => Math.abs(v - Math.abs(b.min[i])) < 0.2) && Math.abs(b.max[0] - Math.PI) < 0.2);
  }
  void cube;
};
