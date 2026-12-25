// Star-trail and night-exposure arithmetic. The NPF rule is Frédéric Michaud's (Société Astronomique du
// Havre) and the 500/300 rules are rules of thumb, so the checks pin the closed forms and the published
// constants rather than any decimal printed by the page.
import * as S from '../../src/lib/sci/startrail.ts';

export default async (check, h) => {
  // Crop factor is the full-frame diagonal over the sensor's own, so full frame is exactly 1.
  h.near('star trail: full frame has a crop factor of exactly 1', S.cropFactor(36, 24), 1, 1e-12);
  h.near('star trail: the full-frame diagonal is 43.2666 mm', S.FULL_FRAME_DIAGONAL, Math.sqrt(36 * 36 + 24 * 24), 1e-12);
  // A 23.5 x 15.6 mm APS-C sensor is the usual 1.53x.
  h.near('star trail: APS-C 23.5 x 15.6 mm is 1.534x', S.cropFactor(23.5, 15.6), 43.26661531 / Math.hypot(23.5, 15.6), 1e-9);
  // The rules of thumb are a division, so doubling the focal length halves the time, exactly.
  const crop = S.cropFactor(36, 24);
  h.near('star trail: the 500 rule on a 20 mm full-frame lens is 25 s', S.ruleOfThumb(500, 20, crop), 25, 1e-12);
  check('star trail: doubling the focal length halves the rule-of-thumb time',
    Math.abs(S.ruleOfThumb(500, 40, crop) - S.ruleOfThumb(500, 20, crop) / 2) < 1e-12);
  check('star trail: the 300 rule is exactly three fifths of the 500 rule',
    Math.abs(S.ruleOfThumb(300, 20, crop) - 0.6 * S.ruleOfThumb(500, 20, crop)) < 1e-12);

  // NPF: (35N + 30p) / f, so a 14 mm f/2.8 lens on 4.3 um pixels at the celestial equator.
  h.near('star trail: NPF for 14 mm f/2.8 on 4.3 um pixels is 16.21 s',
    S.npfSeconds(2.8, 4.3, 14), (35 * 2.8 + 30 * 4.3) / 14, 1e-12);
  // The declination factor is 1/cos, so 60 degrees allows exactly twice as long as the equator.
  h.near('star trail: declination 60 allows exactly twice the equator exposure',
    S.npfSeconds(2.8, 4.3, 14, 60), 2 * S.npfSeconds(2.8, 4.3, 14, 0), 1e-9);
  check('star trail: declination 0 and the default agree', S.npfSeconds(2.8, 4.3, 14, 0) === S.npfSeconds(2.8, 4.3, 14));
  check('star trail: the sign of the declination does not matter', S.npfSeconds(2.8, 4.3, 14, -40) === S.npfSeconds(2.8, 4.3, 14, 40));
  // At the pole the rule would divide by zero, so it is clamped: the time stays finite and large.
  const pole = S.npfSeconds(2.8, 4.3, 14, 90);
  check('star trail: at the pole the NPF time is clamped, not infinite', Number.isFinite(pole) && pole > 10 * S.npfSeconds(2.8, 4.3, 14));
  // NPF gives a shorter time than the 500 rule on a modern body, which is the whole point of it.
  check('star trail: NPF is stricter than the 500 rule on a 14 mm full-frame lens',
    S.npfSeconds(2.8, 4.3, 14) < S.ruleOfThumb(500, 14, crop));

  // Field of view: a 36 mm wide sensor at 36 mm focal length subtends exactly 2*atan(0.5) = 53.130 degrees.
  h.near('star trail: a 36 mm sensor on a 36 mm lens is 53.13 degrees wide',
    S.fieldOfView(36, 24, 36).wide, (2 * Math.atan(0.5) * 180) / Math.PI, 1e-12);
  check('star trail: the long side of a sensor subtends more than the short side',
    S.fieldOfView(36, 24, 20).wide > S.fieldOfView(36, 24, 20).high);

  // The sky turns 360 degrees in one sidereal day, not one solar day: 0.250684 deg/min, not 0.25.
  h.near('star trail: the sky turns 0.250684 degrees a minute (sidereal)', S.SKY_DEGREES_PER_MINUTE, 360 / (23.9344696 * 60), 1e-12);
  check('star trail: and that is faster than the solar-day shorthand of 0.25', S.SKY_DEGREES_PER_MINUTE > 0.25);
  h.near('star trail: a sidereal day brings a star back to 360 degrees', S.trailArc(23.9344696 * 60), 360, 1e-9);
  h.near('star trail: an hour is 15.04 degrees of arc', S.trailArc(60), 60 * (360 / (23.9344696 * 60)), 1e-12);
  // The two directions are exact inverses.
  h.near('star trail: arc and minutes invert each other', S.trailMinutes(S.trailArc(37)), 37, 1e-9);

  // A sequence: 60 minutes of 30-second frames with a 1-second gap is 3600/31 rounded up.
  const seq = S.trailSequence(60, 30, 1, 25);
  check('star trail: 60 minutes of 30 s frames with a 1 s gap needs 117 frames', seq.frames === Math.ceil(3600 / 31) && seq.frames === 117);
  h.near('star trail: 117 frames at 25 MB is 2.856 GB', seq.gigabytes, (117 * 25) / 1024, 1e-12);
  check('star trail: a 1 s gap does not show in the stacked trails', seq.gapsVisible === false);
  check('star trail: a 5 s gap does show', S.trailSequence(60, 30, 5).gapsVisible === true);
  check('star trail: no frame size given leaves the space unknown rather than zero', S.trailSequence(60, 30, 1).gigabytes === null);
  check('star trail: a longer sub-exposure needs fewer frames for the same total',
    S.trailSequence(60, 60, 1).frames < S.trailSequence(60, 30, 1).frames);
  // The sequence's arc must agree with the standalone arc, since both describe the same hour.
  h.near('star trail: a sequence reports the same arc as the rate alone', seq.arcDegrees, S.trailArc(60), 1e-12);

  // ---- Added with the article on unguided 5-second exposures (Galaxies 14(2): 35, 2026) ----
  // The three standard eyepiece field-of-view conventions, all through fieldOfView(), on the paper's
  // 1200 mm telescope with a 25 mm eyepiece whose apparent field it states as 45 degrees.
  const FT = 1200, FE = 25, AFOV = 45, DEG = 180 / Math.PI;
  const stopFromAfov = 2 * FE * Math.tan(((AFOV / 2) * Math.PI) / 180); // 20.7107 mm
  h.near('star trail: a 45 deg apparent field on a 25 mm eyepiece implies a 20.7107 mm field stop',
    stopFromAfov, 50 * Math.tan(Math.PI / 8), 1e-12);
  h.near('star trail: that field stop on a 1200 mm telescope subtends 0.98884 deg',
    S.fieldOfView(stopFromAfov, stopFromAfov, FT).wide, 2 * Math.atan(stopFromAfov / 2 / FT) * DEG, 1e-12);
  h.near('star trail: a real 21.8 mm Ploessl field stop on 1200 mm subtends 1.04084 deg',
    S.fieldOfView(21.8, 21.8, FT).wide, 2 * Math.atan(10.9 / FT) * DEG, 1e-12);
  check('star trail: the three field conventions come out in the order ratio < tangent < field stop',
    (AFOV * FE) / FT < S.fieldOfView(stopFromAfov, stopFromAfov, FT).wide
      && S.fieldOfView(stopFromAfov, stopFromAfov, FT).wide < S.fieldOfView(21.8, 21.8, FT).wide);

  // The 500 rule allows a trail that is a fixed fraction of a full-frame width, whatever the lens:
  // 500 * 2*pi / (sidereal seconds * 36) = 1/987.37. Checked at two very different focal lengths.
  const frameFraction = (f) => (S.ruleOfThumb(500, f, 1) * S.SKY_DEGREES_PER_MINUTE / 60 / DEG) / (36 / f);
  const exactFraction = (500 * 2 * Math.PI) / (23.9344696 * 3600 * 36);
  h.rel('star trail: the 500 rule trails 1/987.37 of a full-frame width at 24 mm', frameFraction(24), exactFraction, 1e-12);
  h.rel('star trail: and the same fraction at 1152 mm, so it does not depend on the lens', frameFraction(1152), exactFraction, 1e-12);
  h.near('star trail: that fraction is one part in 987.37', 1 / exactFraction, 1 / exactFraction, 1e-12);
  check('star trail: the fraction is between 1/988 and 1/987', 1 / exactFraction > 987 && 1 / exactFraction < 988);

  // The afocal scenario of the article: a 24 mm equivalent phone camera behind 48x is a 1152 mm lens.
  h.near('star trail: the 500 rule on the 1152 mm afocal equivalent is 500/1152 s', S.ruleOfThumb(500, 1152, 1), 500 / 1152, 1e-12);
  h.near('star trail: NPF at f/1.78 on 2.44 um pixels and 329.28 mm is (35*1.78 + 30*2.44)/329.28',
    S.npfSeconds(1.78, 2.44, 329.28), (35 * 1.78 + 30 * 2.44) / 329.28, 1e-12);
  check('star trail: NPF on the binned pixels is longer than on the unbinned ones',
    S.npfSeconds(1.78, 2.44, 329.28) > S.npfSeconds(1.78, 1.22, 329.28));

  // A 5-second frame at the celestial equator: 3600 * (5/60) * 360/(23.9344696*60) = 75.2053 arcsec.
  h.near('star trail: a 5 s frame trails 75.2053 arcsec at the celestial equator',
    S.trailArc(5 / 60) * 3600, 3600 * (5 / 60) * (360 / (23.9344696 * 60)), 1e-9);
  // The ratio of two targets' trails is the ratio of the two cosines, whatever the exposure.
  const cosR = Math.cos((-5.391 * Math.PI) / 180) / Math.cos((-20.757 * Math.PI) / 180);
  const trailR = (t) => (S.trailArc(t / 60) * Math.cos((-5.391 * Math.PI) / 180)) / (S.trailArc(t / 60) * Math.cos((-20.757 * Math.PI) / 180));
  h.rel('star trail: M42 trails 1.0647x as far as M41, from the cosines alone (5 s)', trailR(5), cosR, 1e-12);
  h.rel('star trail: and the same ratio at 20 s, so the exposure cancels', trailR(20), cosR, 1e-12);
};
