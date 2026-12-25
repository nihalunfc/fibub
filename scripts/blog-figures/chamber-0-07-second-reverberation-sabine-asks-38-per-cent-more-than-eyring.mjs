// Figures for src/blog/discoveries/chamber-0-07-second-reverberation-sabine-asks-38-per-cent-more-than-eyring.md,
// made with the maths of the Room acoustics calculator (src/lib/sci/phroom.ts: reverb() for the Sabine and Eyring
// reverberation times band by band, with air absorption, the Schroeder frequency and the mean free path).
// Run: node scripts/blog-figures/chamber-0-07-second-reverberation-sabine-asks-38-per-cent-more-than-eyring.mjs
import fs from 'node:fs';
import { reverb, modeCount } from '../../src/lib/sci/phroom.ts';
import { soundSpeed } from '../../src/lib/sci/phair.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/chamber-0-07-second-reverberation-sabine-asks-38-per-cent-more-than-eyring.md', import.meta.url);

// --- From the paper (Zhang, Tenpierik and Bluyssen 2019, E3S Web of Conferences 111: 02046, CC BY 4.0) ---
const BOX = { L: 2.6, W: 2.4, H: 2.1 };  // the SenseLab acoustical chamber, in metres
const RT_A = 0.33;                        // chamber A, untreated, average over 250 to 2000 Hz
const RT_B = 0.07;                        // chamber B, treated with absorption panels
const BANDS4 = [1, 2, 3, 4];              // 250, 500, 1000, 2000 Hz in phroom's RT_BANDS

// Two readings of "chamber A" and "chamber B": the whole box, and one half of it with the curtain across the 2.6 m side.
const GEO = {
  whole: { L: BOX.L, W: BOX.W, H: BOX.H, label: 'whole chamber' },
  half: { L: BOX.L / 2, W: BOX.W, H: BOX.H, label: 'one half' },
};
const surfaceArea = (g) => 2 * (g.L * g.W + g.L * g.H + g.W * g.H);
const floorArea = (g) => g.L * g.W;

// The 250 to 2000 Hz average the paper quotes, from the tool's per-band output.
const avg4 = (bands, key) => BANDS4.reduce((s, i) => s + bands[i][key], 0) / BANDS4.length;
const uniform = (g, alpha) => reverb(g.L, g.W, g.H, [{ name: 'envelope', area: surfaceArea(g), alpha: Array(6).fill(alpha) }], [0, 0, 0, 0, 0, 0]);
const rtAt = (g, alpha, key) => avg4(uniform(g, alpha).bands, key);

/** The uniform absorption coefficient that makes the tool's Sabine (or Eyring) time equal a target. */
function alphaFor(g, target, key) {
  let lo = 1e-5, hi = 0.99995;
  for (let i = 0; i < 200; i++) { const m = (lo + hi) / 2; if (rtAt(g, m, key) > target) lo = m; else hi = m; }
  return (lo + hi) / 2;
}

const cases = [];
for (const g of [GEO.whole, GEO.half]) for (const rt of [RT_A, RT_B]) {
  const S = surfaceArea(g);
  const aS = alphaFor(g, rt, 'sabine'), aE = alphaFor(g, rt, 'eyring');
  const r = uniform(g, aE);
  cases.push({
    geo: g.label, rt, S, V: g.L * g.W * g.H,
    aS, aE, AS: aS * S, AE: aE * S,
    ratio: aS / aE, closed: aS / (1 - Math.exp(-aS)),
    schroeder: r.schroeder, mfp: r.mfp, bounces: (rt * r.c) / r.mfp,
    ceiling005: (floorArea(g) * 0.05 + (S - floorArea(g))) / S,
  });
}

// --- Figure 1: the absorption each formula demands ---------------------------------------------------
const RTS = [];
for (let i = 0; i <= 150; i++) RTS.push(0.04 + (0.8 - 0.04) * (i / 150));
const halfS = RTS.map((t) => alphaFor(GEO.half, t, 'sabine'));
const halfE = RTS.map((t) => alphaFor(GEO.half, t, 'eyring'));
const ceil = cases.find((c) => c.geo === 'one half').ceiling005;
const fig1 = figure(
  chart({
    title: 'Absorption the two formulas ask for, in one half of the chamber',
    xLabel: 'Reverberation time, 250 to 2000 Hz (s)',
    yLabel: 'Mean absorption coefficient',
    xDomain: [0.04, 0.8],
    yDomain: [0, 1],
    hlines: [{ y: 1, text: 'nothing can absorb more than 1' }, { y: ceil, text: 'ceiling with a hard floor' }],
    vlines: [{ x: RT_B, text: '0.07 s: treated' }, { x: RT_A, text: '0.33 s: untreated' }],
    series: [
      { name: 'Sabine', x: RTS, y: halfS },
      { name: 'Eyring', x: RTS, y: halfE, colour: 'var(--c-tools)' },
    ],
    desc: 'Mean absorption coefficient against reverberation time for a 6.55 cubic metre room, by the Sabine and Eyring formulas. At 0.33 seconds the two agree closely; at 0.07 seconds Sabine demands 0.69 and Eyring 0.50.',
  }),
  'Both curves come from the Room acoustics calculator, by raising one uniform absorption coefficient on the whole envelope until the tool reports the target time. At the long end the formulas agree. At 0.07 s they are 0.19 apart in absorption coefficient — the difference between a good porous panel and an impossible one.',
);

// --- Figure 2: the ratio, against its closed form -----------------------------------------------------
const AB = [];
for (let i = 1; i <= 190; i++) AB.push(i / 200);
const fig2 = figure(
  chart({
    title: 'How much more absorption Sabine asks for',
    xLabel: 'Sabine mean absorption coefficient',
    yLabel: 'Absorption area, Sabine ÷ Eyring',
    xDomain: [0, 0.95],
    yDomain: [1, 1.8],
    vlines: [{ x: 0.2, text: 'usual limit of Sabine' }],
    series: [
      { name: 'ᾱ / (1 − e^−ᾱ)', x: AB, y: AB.map((a) => a / (1 - Math.exp(-a))), colour: 'var(--muted)' },
      { name: 'the tool, four cases', x: cases.map((c) => c.aS), y: cases.map((c) => c.ratio), kind: 'dots', size: 3.4 },
    ],
    desc: 'The ratio of the absorption area Sabine demands to the area Eyring demands, against the Sabine mean absorption coefficient. The four cases computed with the tool lie exactly on the closed-form curve alpha over one minus e to the minus alpha.',
  }),
  'Setting the two formulas equal gives ᾱ_Sabine = −ln(1 − ᾱ_Eyring), so the absorption areas differ by exactly ᾱ/(1 − e^−ᾱ). The four dots are the tool\'s own answers for the two room readings at 0.33 s and 0.07 s; they sit on the curve to four decimal places, which is the check that the tool and the algebra agree.',
);

// --- Figure 3: where the diffuse-field assumption stops ------------------------------------------------
const schroeder = (g) => RTS.map((t) => uniform(g, alphaFor(g, t, 'eyring')).schroeder);
const fig3 = figure(
  chart({
    title: 'Schroeder frequency of the chamber',
    xLabel: 'Reverberation time, 250 to 2000 Hz (s)',
    yLabel: 'Schroeder frequency (Hz)',
    xDomain: [0.04, 0.8],
    yDomain: [100, 750],
    hlines: [{ y: 250, text: '250 Hz band' }, { y: 500, text: '500 Hz band' }],
    vlines: [{ x: RT_B, text: '0.07 s' }, { x: RT_A, text: '0.33 s' }],
    series: [
      { name: 'one half (6.55 m³)', x: RTS, y: schroeder(GEO.half) },
      { name: 'whole chamber (13.1 m³)', x: RTS, y: schroeder(GEO.whole), colour: 'var(--c-tools)' },
    ],
    desc: 'Schroeder frequency against reverberation time for the half chamber and the whole chamber. At 0.33 seconds the half chamber is at 449 hertz, above the 250 and 500 hertz bands that the paper averages.',
  }),
  'Below its Schroeder frequency a room is a set of separate modes rather than a diffuse field, and a single reverberation time stops being a well-defined quantity. The paper averages the 250, 500, 1000 and 2000 Hz bands; at 0.33 s in one half of the chamber the lowest two of those four sit at or below the line.',
);

let md = fs.readFileSync(ART, 'utf8');
md = inject(md, 'alpha', fig1);
md = inject(md, 'ratio', fig2);
md = inject(md, 'schroeder', fig3);
fs.writeFileSync(ART, md);

// --- Report ---------------------------------------------------------------------------------------------
const f = (v, n = 4) => (+v).toFixed(n);
console.log('sound speed at 20 C', f(soundSpeed(20), 2), 'm/s');
for (const c of cases) {
  console.log(`\n${c.geo}, RT ${c.rt} s   V ${f(c.V, 4)} m3  S ${f(c.S, 3)} m2  mfp ${f(c.mfp)} m`);
  console.log(`  Sabine  abar ${f(c.aS)}  A ${f(c.AS, 3)} m2 sabins`);
  console.log(`  Eyring  abar ${f(c.aE)}  A ${f(c.AE, 3)} m2 sabins   ratio ${f(c.ratio)}  closed form ${f(c.closed)}  (+${f(100 * (c.ratio - 1), 2)} %)`);
  console.log(`  Schroeder ${f(c.schroeder, 1)} Hz   wall reflections inside one RT ${f(c.bounces, 1)}   abar ceiling with a 0.05 floor ${f(c.ceiling005)}`);
}
// The other direction: a plausible construction, forward-modelled. Panel and floor coefficients are the tool's own
// illustrative presets ("Thick absorbent panels" and "Hard, smooth floor"), labelled made-up on the page.
{
  const g = GEO.half, PAN = [0.3, 0.7, 0.95, 0.95, 0.95, 0.9], HARD = [0.02, 0.03, 0.04, 0.05, 0.05, 0.05];
  const surfs = [
    { name: 'floor', area: g.L * g.W, alpha: HARD },
    { name: 'ceiling', area: g.L * g.W, alpha: PAN },
    { name: 'end walls', area: 2 * g.W * g.H, alpha: PAN },
    { name: 'side walls', area: 2 * g.L * g.H, alpha: PAN },
  ];
  const r = reverb(g.L, g.W, g.H, surfs, [0, 0, 0, 0, 0, 0]);
  console.log('\nforward model, panels everywhere but the floor, one half:');
  console.log('  250 to 2000 Hz average: Sabine', f(avg4(r.bands, 'sabine')), 's   Eyring', f(avg4(r.bands, 'eyring')), 's   against the measured', RT_B, 's');
  console.log('  500 Hz to 1 kHz (the tool headline): Sabine', f(r.mid), 's   Eyring', f(r.midE), 's   Schroeder', f(r.schroeder, 1), 'Hz');
  console.log('  mean absorption at 500 Hz to 1 kHz', f((r.bands[2].abar + r.bands[3].abar) / 2));
}
console.log('\nmodes below 250 Hz: half', f(modeCount(GEO.half.L, GEO.half.W, GEO.half.H, soundSpeed(20), 250), 1), ' whole', f(modeCount(GEO.whole.L, GEO.whole.W, GEO.whole.H, soundSpeed(20), 250), 1));
console.log('modes below 500 Hz: half', f(modeCount(GEO.half.L, GEO.half.W, GEO.half.H, soundSpeed(20), 500), 1), ' whole', f(modeCount(GEO.whole.L, GEO.whole.W, GEO.whole.H, soundSpeed(20), 500), 1));
