// Figures for src/blog/discoveries/borehole-image-log-vertical-well-true-thicknesses-and-fracture-strike-audit.md,
// made with the maths of the Cross-section profile tool (src/lib/sci/xsection.ts: apparent, parsePairs,
// contactLine, unitBands) and the Apparent dip tool's library it shares (src/lib/sci/apparentdip.ts: normalUp,
// planeFromNormal, borehole).
// Run: node scripts/blog-figures/borehole-image-log-vertical-well-true-thicknesses-and-fracture-strike-audit.mjs
import fs from 'node:fs';
import { apparent, parsePairs, contactLine, unitBands } from '../../src/lib/sci/xsection.ts';
import { normalUp, planeFromNormal, borehole } from '../../src/lib/sci/apparentdip.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/borehole-image-log-vertical-well-true-thicknesses-and-fracture-strike-audit.md', import.meta.url);
const D = Math.PI / 180;

// --- Everything from Niculescu and Andrei (2019), E3S Web of Conferences 133, 01001 (CC BY 4.0) ---
// Formation tops, measured depth and true vertical depth below sea level (m).
const TOPS = [
  { name: 'Quaternary', md: 93.5, tvdss: 68.5 },
  { name: 'Romanian', md: 565, tvdss: 540 },
  { name: 'Dacian', md: 773, tvdss: 748 },
  { name: 'Pontian', md: 1244, tvdss: 1219 },
  { name: 'well bottom', md: 1275, tvdss: 1250 },
];
const RESERVOIR_TOP = { md: 1139, tvdss: 1114 };
// Fracture attitudes: dip azimuth(s), dip angle, and the strike range as printed.
const FRACTURES = [
  { name: 'Open fractures', dipaz: [28], dip: 31, printedStrike: [120, 300] },
  { name: 'Closed fractures', dipaz: [14, 296], dip: 38, printedStrike: [104, 284] },
];
const DIP_LO = 10, DIP_HI = 19;  // bedding dip class limit and the steepest sedimentary dip the paper reports
const HOLE_IN = 8.5, HOLE_MM = 8.5 * 25.4;
const RES_INTRINSIC = 5, RES_STEP = 2.5; // mm

// --- 1. The depth columns ---
const offsets = [...TOPS, RESERVOIR_TOP].map((t) => +(t.md - t.tvdss).toFixed(6));
const DATUM = offsets[0];
// A deviation of average inclination theta adds (1 - cos theta) per metre to measured minus vertical depth.
const logged = TOPS[TOPS.length - 1].md - TOPS[0].md;
const maxTheta = Math.acos(1 - 0.05 / logged) / D; // 0.05 m is half a unit in the last printed place

// --- 2. Strike against dip azimuth: a plane's strike is its dip azimuth minus 90 ---
const norm360 = (a) => ((a % 360) + 360) % 360;
const strikeOf = (dipaz) => [norm360(dipaz - 90), norm360(dipaz + 90)].sort((a, b) => a - b);
const strikeRows = FRACTURES.flatMap((f) => f.dipaz.map((az) => {
  const s = strikeOf(az);
  const gap = Math.min(...f.printedStrike.map((p) => Math.min(...s.map((x) => Math.abs(((x - p + 540) % 360) - 180)))));
  return { set: f.name, az, dip: f.dip, strike: s, printed: f.printedStrike, gap };
}));
// Which dip azimuth would make the printed strike exact?
const azForPrinted = FRACTURES.map((f) => ({ set: f.name, az: [norm360(f.printedStrike[0] - 90), norm360(f.printedStrike[0] + 90)] }));

// --- 3. What an image log of this size can resolve ---
// A plane of dip d crossing a hole of diameter Dm traces a sinusoid of peak-to-trough Dm tan d.
const p2p = (dip) => HOLE_MM * Math.tan(dip * D);
const minDip = (res) => Math.atan(res / HOLE_MM) / D;
// Shifting the sinusoid's phase by da degrees moves it by at most Dm tan d sin(da/2); invert for the azimuth
// a given resolution can separate.
const azRes = (dip, res) => 2 * Math.asin(Math.min(1, res / p2p(dip))) / D;
const phaseShift = (dip, da) => p2p(dip) * Math.sin((da / 2) * D);

// --- 4. True stratigraphic thickness of each formation, from the tool's borehole geometry ---
// For a vertical hole the factor is |n . u| = cos(dip), which borehole() returns through `through`.
const coreFactor = (dip) => {
  const b = borehole({ plane: { strike: 0, dip }, dist: 1000, trend: 0, rise: 0, holeTrend: 0, holePlunge: 90, T: 1 });
  return b.through; // = 1 / cos(dip): measured length per unit true thickness
};
const FORMATIONS = TOPS.slice(0, -1).map((t, i) => ({ name: t.name, md: TOPS[i + 1].md - t.md }));
const dips = Array.from({ length: 51 }, (_, i) => (i * 25) / 50);
const fig3 = chart({
  title: 'True thickness of each formation against the dip assumed',
  xLabel: 'Bedding dip (degrees)', yLabel: 'True stratigraphic thickness (m)',
  xDomain: [0, 25],
  vlines: [{ x: DIP_LO, text: 'bedding class limit 10°' }, { x: DIP_HI, text: 'steepest 19°', left: true, dy: 16 }],
  series: FORMATIONS.filter((f) => f.md > 100).map((f, i) => ({
    name: `${f.name} (${f.md} m logged)`, x: dips, y: dips.map((d) => f.md / coreFactor(d)),
    dash: ['', '5 4', '2 3'][i % 3],
  })),
  desc: 'The true stratigraphic thickness of the three thick formations falls as the assumed bedding dip rises, by 1.5 per cent at 10 degrees and 5.4 per cent at 19 degrees.',
});

// --- 5. Apparent dip against section azimuth, for the fracture sets and for bedding ---
const az = Array.from({ length: 91 }, (_, i) => i * 4);
const setLine = (dipaz, dip) => az.map((a) => Math.abs(apparent(norm360(dipaz - 90), dip, a)));
const fig2 = chart({
  title: 'What each set shows in a vertical section, by the section’s direction',
  xLabel: 'Section azimuth (degrees from north)', yLabel: 'Apparent dip (degrees)',
  xDomain: [0, 360], xTicks: [0, 60, 120, 180, 240, 300, 360], yDomain: [0, 40],
  series: [
    { name: 'Open fractures, 31° to 028°', x: az, y: setLine(28, 31) },
    { name: 'Closed, 38° to 014°', x: az, y: setLine(14, 38), dash: '5 4' },
    { name: 'Closed, 38° to 296°', x: az, y: setLine(296, 38), dash: '2 3' },
    { name: 'Bedding at 10° to 160°', x: az, y: setLine(160, 10), colour: 'var(--muted)' },
  ],
  desc: 'The apparent dip of each fracture set in a vertical section, as the section direction turns through the compass. Each set shows its full dip in a section along its own dip azimuth and nothing at all in a section along its strike.',
});

// --- 6. The well turned into a cross-section with the tool's own section maths ---
const SEC_LEN = 9000, SEC_AZ = 160; // section runs S-SSE, the paper's overall dip direction
const prof = parsePairs([['0', '0'], [String(SEC_LEN), '0']], Number); // flat sea bed at 0 m, our simplification
if (typeof prof === 'string') throw new Error(prof);
prof.segAz = prof.segAz.map(() => SEC_AZ);
const SECT_DIP = DIP_LO, SECT_STRIKE = norm360(SEC_AZ - 90);
const alpha = apparent(SECT_STRIKE, SECT_DIP, SEC_AZ);
const wellAt = SEC_LEN; // the well sits at the far end of the section
const contacts = TOPS.slice(0, -1).map((t) => ({ name: t.name, d: wellAt - t.tvdss / Math.tan(alpha * D), strike: SECT_STRIKE, dip: SECT_DIP }));
const lines = contacts.map((c) => contactLine(prof, c).at);
const dgrid = Array.from({ length: 73 }, (_, i) => (i * SEC_LEN) / 72);
const prof2 = { ...prof, d: dgrid, z: dgrid.map(() => 0), x: dgrid, y: dgrid, segD: [0, SEC_LEN], segAz: [SEC_AZ, SEC_AZ] };
const bands = unitBands(prof2, lines, -1400);
const fig1 = chart({
  title: 'The well’s formation tops drawn as a section, dipping 10° to 160°',
  xLabel: 'Distance along the section towards 160° (m)', yLabel: 'Elevation (m relative to sea level)',
  xDomain: [0, SEC_LEN], yDomain: [-1400, 60],
  vlines: [{ x: wellAt, text: 'the well', left: true }],
  series: [
    { name: 'sea bed (flat, our simplification)', x: dgrid, y: dgrid.map(() => 0), colour: 'var(--muted)' },
    ...contacts.map((c, i) => ({ name: `base of ${c.name}`, x: dgrid, y: dgrid.map((d) => Math.max(-1400, lines[i](d))), dash: ['', '5 4', '2 3', '6 2 2 2'][i] })),
  ],
  desc: 'The four formation tops recorded in the well, carried along a vertical section running towards 160 degrees at a 10 degree dip. Each contact reaches the sea bed a few kilometres up-dip of the well.',
});

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'section', figure(fig1, `Figure 1. The well's own formation tops turned into a cross-section by the tool's section maths, for a bedding dip of 10° towards 160° and a flat sea bed (our simplification). The apparent dip in this section is the full ${alpha.toFixed(2)}° because the section runs down the dip direction, and the deepest contact reaches the sea bed ${((wellAt - contacts[3].d) / 1000).toFixed(2)} km up-dip of the well.`));
md = inject(md, 'apparent', figure(fig2, 'Figure 2. The apparent dip of each fracture set and of a 10° bedding plane, in a vertical section of any direction. The two closed-fracture modes, 282° apart in azimuth, peak in almost opposite sections, which is why one printed strike range cannot describe both.'));
md = inject(md, 'thickness', figure(fig3, `Figure 3. True stratigraphic thickness against the dip assumed, for the three thick formations. The factor is cos(dip), taken from the tool's own borehole geometry: ${(100 * (1 - 1 / coreFactor(DIP_LO))).toFixed(2)} % off at 10° and ${(100 * (1 - 1 / coreFactor(DIP_HI))).toFixed(2)} % at 19°.`));
fs.writeFileSync(ART, md);

console.log('offsets MD - TVDSS:', offsets.join(', '), '| datum', DATUM, '| logged', logged, 'm | max average inclination', maxTheta.toFixed(3), 'deg');
console.log('strike audit:');
for (const r of strikeRows) console.log(`  ${r.set}: dip azimuth ${r.az} -> strike ${r.strike.join('/')} ; printed ${r.printed.join('/')} ; nearest gap ${r.gap.toFixed(1)} deg`);
console.log('dip azimuths that make the printed strike exact:', azForPrinted.map((a) => `${a.set} ${a.az.join(' or ')}`).join(' ; '));
console.log('image log, 8.5 in =', HOLE_MM.toFixed(1), 'mm: peak-to-trough', [DIP_LO, DIP_HI, 31, 38].map((d) => `${d}deg ${p2p(d).toFixed(1)}mm`).join(' '));
console.log('  smallest dip resolvable:', minDip(RES_INTRINSIC).toFixed(3), 'deg at 5 mm;', minDip(RES_STEP).toFixed(3), 'deg at 2.5 mm');
console.log('  azimuth a 5 mm resolution can separate:', [31, 38, DIP_LO].map((d) => `${d}deg ${azRes(d, RES_INTRINSIC).toFixed(2)}deg`).join(' '));
console.log('  a 2 deg azimuth error moves a 31 deg sinusoid by', phaseShift(31, 2).toFixed(2), 'mm, and a 38 deg one by', phaseShift(38, 2).toFixed(2), 'mm');
console.log('formations (logged m, true at 10 deg, true at 19 deg):');
for (const f of FORMATIONS) console.log(`  ${f.name}: ${f.md} -> ${(f.md / coreFactor(DIP_LO)).toFixed(1)} -> ${(f.md / coreFactor(DIP_HI)).toFixed(1)}`);
for (const [nm, t] of [['parasequence 778.3-792.2', 13.9], ['Sand facies', 27], ['Silt facies', 39], ['reservoir 1139-1272', 133]]) console.log(`  ${nm}: ${t} -> ${(t / coreFactor(DIP_LO)).toFixed(2)} -> ${(t / coreFactor(DIP_HI)).toFixed(2)}`);
console.log('cos factors:', coreFactor(DIP_LO).toFixed(6), coreFactor(DIP_HI).toFixed(6), '=> 1/cos');
// The line where the two closed-fracture modes meet.
const n1 = normalUp({ strike: norm360(14 - 90), dip: 38 }), n2 = normalUp({ strike: norm360(296 - 90), dip: 38 });
const cr = [n1[1] * n2[2] - n1[2] * n2[1], n1[2] * n2[0] - n1[0] * n2[2], n1[0] * n2[1] - n1[1] * n2[0]];
const pl = planeFromNormal(cr);
const L = Math.hypot(...cr), tr = norm360(Math.atan2(cr[1] / L, cr[0] / L) / D), plg = Math.asin(Math.abs(cr[2]) / L) / D;
console.log('closed-fracture modes meet along a line trending', (cr[2] < 0 ? norm360(tr + 180) : tr).toFixed(2), 'and plunging', plg.toFixed(2), '(plane of the pair:', pl.strike.toFixed(2), '/', pl.dip.toFixed(2), ')');
console.log('angle between the two closed-fracture planes:', (Math.acos(Math.abs(n1[0] * n2[0] + n1[1] * n2[1] + n1[2] * n2[2])) / D).toFixed(2), 'deg; azimuths differ by', Math.abs(((296 - 14 + 540) % 360) - 180), 'deg');
console.log('Dacian here', TOPS[3].md - TOPS[2].md, 'm against a regional maximum of 1150 m =', (100 * (TOPS[3].md - TOPS[2].md) / 1150).toFixed(1), '%');
console.log('apparent dip in this section', alpha.toFixed(4), '; contact outcrop distances up-dip of the well:', contacts.map((c) => (wellAt - c.d).toFixed(0)).join(', '), 'm');
