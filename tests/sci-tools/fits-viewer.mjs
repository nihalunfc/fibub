// FITS viewer: the header reader and the tangent-plane (gnomonic) world-coordinate solution.
// The checks pin closed forms -- the CD-matrix determinant, theta = atan(rho), exact round trips -- rather
// than decimals printed by the page. Geometry from Danescu and Turcu (2026), Sensors 26(5): 1628, is used
// where a published case is wanted; see the article on orbital-object astrometry.
import { parseHeader, wcs } from '../../src/lib/astro/fits.ts';

const ARCSEC_PER_RAD = 206264.80624709636;
const card = (k, v, c = '') => {
  let s = k.padEnd(8) + '= ' + String(v).padStart(20);
  if (c) s += ' / ' + c;
  return s.padEnd(80).slice(0, 80);
};
/** A header-only FITS scaffold: n1 x n2 pixels, reference pixel at the centre, CD matrix in arcsec/px. */
function scaffold(n1, n2, ra0, dec0, sx, sy, { ctype1 = "'RA---TAN'", ctype2 = "'DEC--TAN'" } = {}) {
  const cards = [
    card('SIMPLE', 'T'), card('BITPIX', 16), card('NAXIS', 2), card('NAXIS1', n1), card('NAXIS2', n2),
    card('CTYPE1', ctype1), card('CTYPE2', ctype2),
    card('CRPIX1', (n1 + 1) / 2), card('CRPIX2', (n2 + 1) / 2), card('CRVAL1', ra0), card('CRVAL2', dec0),
    card('CD1_1', (-sx / 3600).toExponential(10)), card('CD1_2', 0),
    card('CD2_1', 0), card('CD2_2', (sy / 3600).toExponential(10)),
  ].join('') + 'END'.padEnd(80);
  const n = Math.ceil(cards.length / 2880) * 2880;
  return new TextEncoder().encode(cards.padEnd(n, ' '));
}

export default async (check, h) => {
  const D2R = Math.PI / 180;
  const sep = (p, q) => {
    const a = p.ra * D2R, b = p.dec * D2R, x = q.ra * D2R, y = q.dec * D2R;
    return Math.acos(Math.min(1, Math.sin(b) * Math.sin(y) + Math.cos(b) * Math.cos(y) * Math.cos(a - x))) / D2R;
  };

  // ---- The header reader ----
  const W = 1536, H = 1024, RA0 = 270, DEC0 = -7;
  const hdr = parseHeader(scaffold(W, H, RA0, DEC0, 1, 1));
  check('fits: a 2880-byte header block ending in END parses', hdr !== null);
  check('fits: NAXIS1 and NAXIS2 come back as numbers', hdr.num('NAXIS1') === W && hdr.num('NAXIS2') === H);
  check('fits: a quoted string value loses its quotes', hdr.get('CTYPE1') === 'RA---TAN');
  check('fits: a header with no SIMPLE card at offset 0 is refused', parseHeader(new TextEncoder().encode('FOO'.padEnd(2880))) === null);
  check('fits: a block with no END is refused', parseHeader(new TextEncoder().encode(card('SIMPLE', 'T').padEnd(2880))) === null);
  check('fits: the header reports a whole number of 2880-byte blocks', hdr.bytes % 2880 === 0);

  // ---- The WCS gate: only RA---TAN / DEC--TAN is read ----
  check('fits: a non-tangent projection returns no WCS rather than being read as a tangent one',
    wcs(parseHeader(scaffold(W, H, RA0, DEC0, 1, 1, { ctype1: "'RA---SIN'", ctype2: "'DEC--SIN'" }))) === null);
  check('fits: a header with no CTYPE at all returns no WCS',
    wcs(parseHeader(new TextEncoder().encode((card('SIMPLE', 'T') + 'END'.padEnd(80)).padEnd(2880)))) === null);

  // ---- Scale is the square root of the CD determinant, in arcseconds ----
  const w11 = wcs(parseHeader(scaffold(W, H, RA0, DEC0, 0.8, 1.25)));
  h.rel('fits: the plate scale is sqrt(|det CD|), so 0.8 x 1.25 arcsec/px gives exactly 1', w11.scale, 1, 1e-9);
  h.rel('fits: and it is the geometric mean of the two axis scales', w11.scale, Math.sqrt(0.8 * 1.25), 1e-9);

  // ---- The reference pixel returns the reference coordinates exactly ----
  const w = wcs(parseHeader(scaffold(W, H, RA0, DEC0, 0.93266015625, 0.93331640625)));
  const c = w.toSky((W + 1) / 2, (H + 1) / 2);
  h.near('fits: the reference pixel returns CRVAL1 exactly', c.ra, RA0, 1e-9);
  h.near('fits: the reference pixel returns CRVAL2 exactly', c.dec, DEC0, 1e-9);

  // ---- theta = atan(rho): the tangent-plane identity, not pixels times scale ----
  const sx = 0.93266015625, nHalf = W / 2;
  const measured = sep(c, w.toSky((W + 1) / 2 + nHalf, (H + 1) / 2)); // degrees
  h.rel('fits: a half-span is atan(n x scale), not n x scale', measured, Math.atan((nHalf * sx) / ARCSEC_PER_RAD) / D2R, 1e-9);
  check('fits: so the measured span is always a shade shorter than pixels times scale',
    measured < (nHalf * sx) / 3600);

  // ---- The published case: Sensors 26(5), 1628 (2026) ----
  // Each printed field divided by its own pixel count gives that axis's scale.
  h.rel('fits: the paper 23.8761 arcmin long field over 1536 px is 0.9326602 arcsec/px', (23.8761 * 60) / W, 0.93266015625, 1e-12);
  h.rel('fits: the paper 15.9286 arcmin short field over 1024 px is 0.9333164 arcsec/px', (15.9286 * 60) / H, 0.93331640625, 1e-12);
  h.rel('fits: the two implied scales differ by 1 part in 1421 (0.0704 per cent)',
    (15.9286 * 60) / H / ((23.8761 * 60) / W), (15.9286 * W) / (23.8761 * H), 1e-12);
  // A square-pixel tangent-plane frame of this size has an aspect ratio of 1.5 to 2.3 ppm, so the printed
  // 1.498945 cannot come from the projection.
  const sq = wcs(parseHeader(scaffold(W, H, RA0, DEC0, sx, sx)));
  const aspect = sep(sq.toSky(0.5, (H + 1) / 2), sq.toSky(W + 0.5, (H + 1) / 2)) / sep(sq.toSky((W + 1) / 2, 0.5), sq.toSky((W + 1) / 2, H + 0.5));
  h.rel('fits: a square-pixel 1536 x 1024 tangent frame has an aspect ratio of 1.5 within 3 ppm', aspect, 1.5, 3e-6);
  check('fits: the projection shortens the long axis more, so the aspect ratio is just under 1.5', aspect < 1.5);
  check('fits: and the printed 1.498945 is more than 100x further from 1.5 than the projection allows',
    Math.abs(23.8761 / 15.9286 - 1.5) > 100 * Math.abs(aspect - 1.5));
  // A scale and a pixel pitch give a focal length: 206264.8 x 0.018 mm / 0.9326602 arcsec = 3980.84 mm.
  h.rel('fits: 18 um pixels at 0.9326602 arcsec/px need a 3980.84 mm focal length',
    (ARCSEC_PER_RAD * 0.018) / 0.93266015625, 3980.838, 1e-6);
  h.rel('fits: and the paper stated 3968 mm with 18 um pixels, which would be 0.935677 arcsec/px',
    (ARCSEC_PER_RAD * 0.018) / 3968, 0.9356775, 1e-6);
};
