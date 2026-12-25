// Figures for src/blog/discoveries/video-tachometer-1500-rpm-ceiling-ninth-harmonic-alias.md, made with the maths of
// the Aliasing explorer (src/lib/sci/eng-alias.ts: alias, fold).
// Run: node scripts/blog-figures/video-tachometer-1500-rpm-ceiling-ninth-harmonic-alias.mjs
import fs from 'node:fs';
import { alias, fold } from '../../src/lib/sci/eng-alias.ts';
import { chart, figure, inject } from './svg.mjs';

const ART = new URL('../../src/blog/discoveries/video-tachometer-1500-rpm-ceiling-ninth-harmonic-alias.md', import.meta.url);

// From the paper: Natili, Castellani, Astolfi and Becchetti (2020), Sensors 20(24): 7314, doi:10.3390/s20247314 (CC BY 4.0).
// Frame rate 250 frames per second in the wind tunnel; a three-bladed rotor, so the blade-passing frequency is
// three times the rotational frequency; 256-sample segments; stated resolution 0.977 Hz; speeds up to about 1500 RPM
// in steady running and a ramp to 1900 RPM; the spectrogram maximum moves to the first lower harmonic above ~1500 RPM.
const FS = 250, BLADES = 3, SEG = 256, PAD = 9744, PAD_MIN = 744;
const NYQ = FS / 2;
const f1 = (rpm) => rpm / 60;                 // rotational frequency, Hz
const ORDERS = [3, 6, 9, 12];                 // harmonics of the blade-passing pulse train (3/rev and its multiples)

// Figure 1: where each harmonic of the blade-passing pulse train really lands, against rotor speed.
// The folded curves are piecewise linear, so a coarse grid plus the exact kinks (where k f1 crosses a multiple of
// fs/2) draws them exactly and keeps each SVG small.
const grid = (k) => {
  const xs = new Set(Array.from({ length: 21 }, (_, i) => i * 100));
  for (let j = 1; (60 * NYQ * j) / k <= 2000; j++) xs.add(+((60 * NYQ * j) / k).toFixed(4));
  return [...xs].sort((a, b) => a - b);
};
const series = [
  { name: '1/rev (imbalance)', kind: 'line', x: [0, 2000], y: [0, +f1(2000).toFixed(4)], colour: 'var(--muted)', dash: '5 4' },
  ...ORDERS.map((k) => { const x = grid(k); return { name: `${k}/rev as sampled`, kind: 'line', x, y: x.map((r) => +fold(k * f1(r), FS).toFixed(3)), colour: k === 3 ? 'var(--c-blog)' : k === 9 ? 'var(--c-tools)' : 'var(--ink)', dash: k === 6 || k === 12 ? '3 3' : undefined }; }),
];
const fig1 = chart({
  title: 'Three-bladed rotor filmed at 250 frames a second', xLabel: 'Rotor speed (RPM)', yLabel: 'Frequency in the spectrum (Hz)',
  series, xDomain: [0, 2000], yDomain: [0, 130],
  hlines: [{ y: NYQ, text: 'Nyquist, 125 Hz' }],
  vlines: [{ x: 1500, text: '1500 RPM' }],
  desc: 'Apparent frequency of the 3, 6, 9 and 12 per revolution components of a three-bladed rotor against rotor speed, when the video runs at 250 frames a second. Above 833 RPM the 9 per revolution component folds back below Nyquist, and at 1500 RPM it lands exactly on the 1 per revolution line.',
  height: 310,
});

// Figure 2: the gap between a folded harmonic and the real peak it is about to sit on.
const R2 = [...new Set([...Array.from({ length: 15 }, (_, i) => 1200 + i * 50), 1250, 1500, 1666.6667, 1875])].sort((a, b) => a - b);
const gap = (k, m) => R2.map((r) => +(fold(k * f1(r), FS) - m * f1(r)).toFixed(4));
const fig2 = chart({
  title: 'How close a folded harmonic comes to a real peak', xLabel: 'Rotor speed (RPM)', yLabel: 'Folded harmonic minus real peak (Hz)',
  series: [
    { name: '9/rev folded, minus 1/rev', kind: 'line', x: R2, y: gap(9, 1) },
    { name: '6/rev folded, minus 3/rev', kind: 'line', x: R2, y: gap(6, 3) },
  ],
  xDomain: [1200, 1900], yDomain: [-30, 45],
  hlines: [{ y: 0, text: 'exactly on top' }],
  vlines: [{ x: 1500, text: '1500 RPM', left: true }, { x: 1666.7, text: '1667 RPM' }],
  desc: 'The difference in hertz between a folded harmonic and the real peak nearest it, against rotor speed. The 9 per revolution fold crosses zero on the 1 per revolution peak at 1500 RPM, and the 6 per revolution fold crosses zero on the blade-passing peak at 1667 RPM.',
  height: 300,
});

// Numbers quoted in the article.
const out = {
  nyquistRpm: NYQ / (BLADES / 60),
  resolution: { hz: FS / SEG, rpm: FS / SEG / (BLADES / 60), padded: FS / PAD, paddedRpm: FS / PAD / (BLADES / 60), padMin: FS / PAD_MIN, padMinRpm: FS / PAD_MIN / (BLADES / 60), nFor14rpm: Math.ceil(FS / (1.4 * BLADES / 60)) },
  onset: ORDERS.map((k) => ({ k, rpm: +(60 * NYQ / k).toFixed(1) })),
  collisions: [6, 9, 12, 15].flatMap((k) => [1, 3].map((m) => ({ k, m, rpm: +(60 * FS / (k + m)).toFixed(1) }))).filter((c) => c.rpm <= 2000).sort((a, b) => a.rpm - b.rpm),
  at1500: ORDERS.concat([15]).map((k) => { const a = alias(k * f1(1500), FS); return { k, true: +(k * f1(1500)).toFixed(3), apparent: +a.apparent.toFixed(3), zone: a.zone, reversed: a.inverted }; }),
  field: [16, 27].map((rpm) => ({ rpm, bp: +(BLADES * f1(rpm)).toFixed(4), bins: +(BLADES * f1(rpm) / (FS / SEG)).toFixed(3) })),
  example: { rpm: 745.7, bp: +(BLADES * f1(745.7)).toFixed(4) },
  reversal: [NYQ / (BLADES / 60), FS / (BLADES / 60)],
};
console.log(JSON.stringify(out, null, 1));

if (fs.existsSync(ART)) {
  let md = fs.readFileSync(ART, 'utf8');
  md = inject(md, 'fold', figure(fig1, 'Figure 1. Where each harmonic of a three-bladed rotor turns up in a 250-frames-a-second video, worked out with the Aliasing explorer. The blade-passing frequency itself (3/rev) stays below Nyquist until 2500 RPM, but the 9/rev component folds back from 833 RPM on, and at 1500 RPM it lands on exactly the frequency of the 1/rev imbalance peak. The 1/rev line is shown dashed.'));
  md = inject(md, 'gap', figure(fig2, 'Figure 2. The same thing read as a miss distance. Each line is a folded harmonic minus the real peak it is approaching; a crossing of zero means the two are indistinguishable in the spectrum. The 9/rev fold crosses the 1/rev peak at exactly 1500 RPM.'));
  fs.writeFileSync(ART, md);
  console.log('Charts written:', [fig1, fig2].map((s) => (s.length / 1024).toFixed(1) + ' KB').join(', '));
}
