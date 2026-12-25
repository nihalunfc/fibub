// #T1905 geodesic-domes: class I subdivision pinned to the published chord-factor tables and to Euler's formula,
// plus the equatorial-cut counts used in src/blog/discoveries/geodesic-dome-node-and-bar-counts-fail-euler.md.
import { build, cut, cutZ, expected, strutTypes, panelTypes, heron, MAX_V } from '../../src/lib/sci/geodesic-domes.ts';

export default async (check, h) => {
  // Standard published chord factors for the icosahedron, as fractions of the radius.
  const f2 = strutTypes(build('icosa', 2, 'vertex'), build('icosa', 2, 'vertex').edges.map((_, i) => i)).map((t) => t.factor);
  h.near('geodesic-domes: 2V icosahedron short chord factor 0.54653', f2[0], 0.54653, 5e-6);
  h.near('geodesic-domes: 2V icosahedron long chord factor is exactly 1/phi', f2[1], 2 / (1 + Math.sqrt(5)), 1e-12);
  const s3 = build('icosa', 3, 'vertex');
  const f3 = strutTypes(s3, s3.edges.map((_, i) => i)).map((t) => t.factor);
  check('geodesic-domes: 3V icosahedron has exactly three strut lengths', f3.length === 3);
  h.near('geodesic-domes: 3V chord factor A 0.34862', f3[0], 0.34862, 5e-6);
  h.near('geodesic-domes: 3V chord factor B 0.40355', f3[1], 0.40355, 5e-6);
  h.near('geodesic-domes: 3V chord factor C 0.41241', f3[2], 0.41241, 5e-6);

  // Every whole sphere: the counted elements match the closed form and Euler's formula gives 2.
  let allSpheres = true, allEuler = true;
  for (const shape of ['icosa', 'octa']) for (let v = 1; v <= MAX_V; v++) {
    const s = build(shape, v, 'vertex'), e = expected(shape, v);
    if (s.verts.length !== e.V || s.edges.length !== e.E || s.faces.length !== e.F) allSpheres = false;
    if (s.verts.length - s.edges.length + s.faces.length !== 2) allEuler = false;
  }
  check('geodesic-domes: counted V, E, F match expected() for both solids at every frequency to 8', allSpheres);
  check('geodesic-domes: every whole sphere has V - E + F = 2', allEuler);

  // Every equatorial cut is a disc: V - E + F = 1, a flat rim, no strut crossing the plane.
  let allDiscs = true, allFlat = true;
  for (const shape of ['icosa', 'octa']) for (const or of ['vertex', 'edge', 'face']) for (const v of [2, 4, 6, 8]) {
    const s = build(shape, v, or), d = cut(s, cutZ(0.5));
    if (d.vertIds.length - d.edgeIds.length + d.faceIds.length !== 1) allDiscs = false;
    if (or === 'vertex' && (!d.flat || d.cutEdges !== 0)) allFlat = false;
  }
  check('geodesic-domes: every half-sphere cut gives V - E + F = 1 (a disc)', allDiscs);
  check('geodesic-domes: a corner-up half sphere has a flat rim and no cut struts', allFlat);

  // The octahedral hemisphere's closed form, used to give the published dome its right counts.
  let closedOk = true;
  for (let v = 1; v <= MAX_V; v++) {
    const d = cut(build('octa', v, 'vertex'), cutZ(0.5));
    if (d.vertIds.length !== 2 * v * v + 2 * v + 1 || d.edgeIds.length !== 6 * v * v + 2 * v || d.faceIds.length !== 4 * v * v || d.baseHubs !== 4 * v) closedOk = false;
  }
  check('geodesic-domes: octahedral hemispheres are V = 2v²+2v+1, E = 6v²+2v, F = 4v², rim 4v', closedOk);
  const d8 = cut(build('octa', 8, 'vertex'), cutZ(0.5));
  check('geodesic-domes: the frequency-8 octahedral hemisphere has 145 hubs, 400 struts, 256 panels and 20 strut types', d8.vertIds.length === 145 && d8.edgeIds.length === 400 && d8.faceIds.length === 256 && d8.types.length === 20);
  check('geodesic-domes: struts per panel stays above 3/2 for every dome we build', [1, 2, 3, 4, 5, 6, 7, 8].every((v) => { const d = cut(build('octa', v, 'vertex'), cutZ(0.5)); return d.edgeIds.length / d.faceIds.length > 1.5; }));

  // Flat triangles inside a curved surface: the panel areas must fall short of the hemisphere's 2 pi.
  const s8 = build('octa', 8, 'vertex');
  const area = panelTypes(s8, d8.faceIds).reduce((a, p) => a + p.count * p.area, 0);
  check(`geodesic-domes: flat panel areas (${area.toFixed(4)}) are under the hemisphere's curved area 2pi`, area > 0.97 * 2 * Math.PI && area < 2 * Math.PI);
  h.rel('geodesic-domes: heron() on a 3-4-5 triangle is 6', heron(3, 4, 5), 6, 1e-14);
};
